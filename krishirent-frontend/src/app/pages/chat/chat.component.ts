import { Component, OnInit, OnDestroy, signal, computed, inject, ElementRef, ViewChild, AfterViewChecked, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { Equipment } from '../../models/equipment.model';

interface ChatMessage {
  id: number;
  text: string;
  sender: 'user' | 'ai' | 'system';
  timestamp: Date;
  status: 'sending' | 'sent' | 'read';
  isVoice?: boolean;
  isSpeaking?: boolean;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.css'
})
export class ChatComponent implements OnInit, OnDestroy, AfterViewChecked {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(ApiService);
  auth = inject(AuthService);
  private toast = inject(ToastService);
  private zone = inject(NgZone);

  @ViewChild('messagesArea') messagesArea!: ElementRef;
  @ViewChild('waveCanvas') waveCanvas!: ElementRef<HTMLCanvasElement>;

  equipment = signal<Equipment | null>(null);
  messages = signal<ChatMessage[]>([]);
  isTyping = signal(false);
  messageText = '';
  isInputFocused = false;
  aiEnabled = signal(true);

  // Voice state
  isListening = signal(false);
  isSpeaking = signal(false);
  voiceLevel = signal(0);
  voiceTranscript = signal('');
  speechSupported = signal(false);
  ttsSupported = signal(false);
  autoSpeak = signal(true);

  private msgId = 0;
  private shouldScroll = false;
  private recognition: any = null;
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private animFrame: number | null = null;
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private micStream: MediaStream | null = null;

  ownerName = computed(() => this.equipment()?.ownerName || 'Equipment Owner');
  ownerInitial = computed(() => this.ownerName().charAt(0).toUpperCase());
  subtitle = computed(() => {
    const eq = this.equipment();
    if (this.aiEnabled()) return 'Krishi AI Voice Assistant';
    return eq ? 'Owner of ' + eq.name : 'Loading...';
  });

  showSuggestions = computed(() => this.messages().filter(m => m.sender === 'user').length < 3);

  suggestions = computed(() => {
    if (this.aiEnabled()) {
      return [
        'What are the full specs of this equipment?',
        'Break down the total rental cost for 8 hours',
        'What is the cancellation and refund policy?',
        'Is an operator included with this rental?',
        'How fuel-efficient is this machine?',
        'Tell me about the maintenance history'
      ];
    }
    return [
      'Is this equipment available today?',
      'Can you offer a discount for multi-day?',
      'Do you deliver to my farm location?',
      'What happens if it breaks down on-site?'
    ];
  });

  ngOnInit() {
    // Check browser support
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    this.speechSupported.set(!!SR);
    this.ttsSupported.set('speechSynthesis' in window);
    if (this.ttsSupported()) this.synth = window.speechSynthesis;

    // Setup speech recognition
    if (SR) {
      this.recognition = new SR();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-IN';

      this.recognition.onresult = (event: any) => {
        this.zone.run(() => {
          let interim = '';
          let final = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const t = event.results[i][0].transcript;
            if (event.results[i].isFinal) final += t;
            else interim += t;
          }
          if (final) {
            this.voiceTranscript.set(final);
            this.messageText = final;
          } else {
            this.voiceTranscript.set(interim);
          }
        });
      };

      this.recognition.onend = () => {
        this.zone.run(() => {
          if (this.isListening()) {
            this.stopListening();
            const text = this.voiceTranscript().trim() || this.messageText.trim();
            if (text) {
              this.messageText = text;
              this.sendMessage(true);
            }
          }
        });
      };

      this.recognition.onerror = () => {
        this.zone.run(() => this.stopListening());
      };
    }

    this.route.queryParams.subscribe(params => {
      const eqId = params['equipmentId'];
      if (eqId) this.loadEquipment(+eqId);
    });

    setTimeout(() => {
      if (this.aiEnabled() && this.messages().length === 0) {
        const welcome = 'Welcome to Krishi AI Voice Assistant. I have access to complete equipment data, pricing analytics, and platform policies. You can type or tap the microphone to speak. How can I help you today?';
        this.addMessage(welcome, 'ai');
        if (this.autoSpeak() && this.ttsSupported()) this.speak(welcome);
      }
    }, 800);
  }

  ngOnDestroy() {
    this.stopListening();
    this.stopSpeaking();
    if (this.animFrame) cancelAnimationFrame(this.animFrame);
    if (this.micStream) this.micStream.getTracks().forEach(t => t.stop());
  }

  ngAfterViewChecked() {
    if (this.shouldScroll) {
      this.scrollToBottom();
      this.shouldScroll = false;
    }
  }

  goBack() {
    const eq = this.equipment();
    if (eq) this.router.navigate(['/equipment', eq.id]);
    else this.router.navigate(['/']);
  }

  toggleAi() {
    this.aiEnabled.set(!this.aiEnabled());
    const msg = this.aiEnabled()
      ? 'AI Voice Assistant activated. I can answer questions about this equipment using voice or text.'
      : 'Switched to direct owner messaging mode.';
    this.addMessage(msg, 'system');
  }

  toggleAutoSpeak() {
    this.autoSpeak.set(!this.autoSpeak());
  }

  // ─── VOICE INPUT ─────────────────────
  startListening() {
    if (!this.speechSupported() || this.isListening()) return;
    this.stopSpeaking();
    this.voiceTranscript.set('');
    this.isListening.set(true);

    // Mic waveform visualization
    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
      this.micStream = stream;
      this.audioCtx = new AudioContext();
      const source = this.audioCtx.createMediaStreamSource(stream);
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 256;
      source.connect(this.analyser);
      this.drawWave();
    }).catch(() => { });

    try { this.recognition.start(); } catch (e) { }
  }

  stopListening() {
    this.isListening.set(false);
    this.voiceLevel.set(0);
    try { this.recognition?.stop(); } catch (e) { }
    if (this.micStream) {
      this.micStream.getTracks().forEach(t => t.stop());
      this.micStream = null;
    }
    if (this.audioCtx) {
      this.audioCtx.close();
      this.audioCtx = null;
    }
    if (this.animFrame) {
      cancelAnimationFrame(this.animFrame);
      this.animFrame = null;
    }
  }

  private drawWave() {
    if (!this.analyser || !this.isListening()) return;
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    const avg = data.reduce((a, b) => a + b, 0) / data.length;
    this.zone.run(() => this.voiceLevel.set(Math.min(avg / 128, 1)));

    const canvas = this.waveCanvas?.nativeElement;
    if (canvas) {
      const ctx = canvas.getContext('2d')!;
      const W = canvas.width = canvas.offsetWidth * 2;
      const H = canvas.height = canvas.offsetHeight * 2;
      ctx.clearRect(0, 0, W, H);

      const barW = (W / data.length) * 2.5;
      const grad = ctx.createLinearGradient(0, 0, W, 0);
      grad.addColorStop(0, '#8b5cf6');
      grad.addColorStop(0.5, '#06b6d4');
      grad.addColorStop(1, '#10b981');
      ctx.fillStyle = grad;

      for (let i = 0; i < data.length; i++) {
        const barH = (data[i] / 255) * H * 0.8;
        const x = i * barW;
        ctx.fillRect(x, H / 2 - barH / 2, barW - 2, barH);
      }
    }
    this.animFrame = requestAnimationFrame(() => this.drawWave());
  }

  // ─── VOICE OUTPUT (TTS) ──────────────
  speak(text: string) {
    if (!this.synth || !this.ttsSupported()) return;
    this.stopSpeaking();
    const utt = new SpeechSynthesisUtterance(text);
    utt.rate = 1;
    utt.pitch = 1;
    utt.lang = 'en-IN';

    const voices = this.synth.getVoices();
    const preferred = voices.find(v => v.lang.startsWith('en') && v.name.toLowerCase().includes('female'))
      || voices.find(v => v.lang.startsWith('en-IN'))
      || voices.find(v => v.lang.startsWith('en'));
    if (preferred) utt.voice = preferred;

    utt.onstart = () => this.zone.run(() => this.isSpeaking.set(true));
    utt.onend = () => this.zone.run(() => this.isSpeaking.set(false));
    utt.onerror = () => this.zone.run(() => this.isSpeaking.set(false));

    this.currentUtterance = utt;
    this.synth.speak(utt);
  }

  stopSpeaking() {
    if (this.synth) this.synth.cancel();
    this.isSpeaking.set(false);
    this.currentUtterance = null;
  }

  speakMessage(msg: ChatMessage) {
    if (msg.isSpeaking) {
      this.stopSpeaking();
      msg.isSpeaking = false;
    } else {
      this.messages().forEach(m => m.isSpeaking = false);
      msg.isSpeaking = true;
      this.speak(msg.text);
      const utt = this.currentUtterance;
      if (utt) utt.onend = () => this.zone.run(() => { msg.isSpeaking = false; this.isSpeaking.set(false); });
    }
  }

  // ─── MESSAGING ───────────────────────
  sendMessage(isVoice = false) {
    const text = this.messageText.trim();
    if (!text) return;
    this.messageText = '';
    this.voiceTranscript.set('');

    this.addMessage(text, 'user', isVoice);
    this.generateReply(text);
  }

  sendSuggestion(q: string) {
    this.messageText = q;
    this.sendMessage();
  }

  private addMessage(text: string, sender: 'user' | 'ai' | 'system', isVoice = false) {
    const msg: ChatMessage = {
      id: ++this.msgId,
      text, sender, isVoice,
      timestamp: new Date(),
      status: sender === 'user' ? 'sending' : 'read'
    };
    this.messages.update(m => [...m, msg]);
    this.shouldScroll = true;

    if (sender === 'user') {
      setTimeout(() => {
        this.messages.update(msgs => msgs.map(m => m.id === msg.id ? { ...m, status: 'read' as const } : m));
      }, 800);
    }
  }

  private generateReply(userMsg: string) {
    this.isTyping.set(true);
    this.shouldScroll = true;
    const delay = this.aiEnabled() ? 1200 + Math.random() * 600 : 2000 + Math.random() * 1500;

    setTimeout(() => {
      this.isTyping.set(false);
      const reply = this.aiEnabled() ? this.getAiReply(userMsg) : this.getOwnerReply();
      this.addMessage(reply, 'ai');
      if (this.autoSpeak() && this.aiEnabled() && this.ttsSupported()) {
        this.speak(reply);
      }
    }, delay);
  }

  private getAiReply(msg: string): string {
    const q = msg.toLowerCase();
    const eq = this.equipment();
    const name = eq?.name || 'this equipment';
    const type = eq?.type || 'equipment';
    const rate = eq?.hourlyRate || 0;
    const loc = eq ? (eq.location + ', ' + eq.district) : 'listed location';
    const sub = eq?.subCategory || '';

    if (q.includes('spec') || q.includes('detail') || q.includes('feature')) {
      return 'Here are the complete specifications for ' + name + ': It is classified as a ' + type + ' under the ' + sub + ' category. Located in ' + loc + ', it is currently listed at a competitive rate of Rs.' + rate + ' per hour. The equipment undergoes regular professional servicing and is maintained to enterprise standards. All safety certifications are current and verified on the platform.';
    }
    if (q.includes('cost') || q.includes('price') || q.includes('rate') || q.includes('break')) {
      const base = rate * 8;
      const platform = Math.round(base * 0.07);
      const gst = Math.round((base + platform) * 0.18);
      const total = base + platform + gst;
      return 'Here is the detailed cost breakdown for ' + name + ' over an 8-hour rental: Base rental is Rs.' + base + ' at Rs.' + rate + ' per hour. Platform facilitation fee of 7% adds Rs.' + platform + '. GST at 18% is Rs.' + gst + '. Your all-inclusive total comes to Rs.' + total + '. For multi-day bookings, I recommend speaking with the owner about volume discounts.';
    }
    if (q.includes('cancel') || q.includes('refund') || q.includes('policy')) {
      return 'KrishiRent follows a structured cancellation policy: Full 100% refund if cancelled more than 24 hours before the start time. 80% refund if cancelled between 12 and 24 hours prior, with a 20% late cancellation fee. 50% refund for cancellations less than 12 hours before start, as the owner has reserved their schedule. No refund is available once the booking period has begun. You can cancel directly from your dashboard.';
    }
    if (q.includes('operator') || q.includes('driver') || q.includes('include')) {
      return 'Based on the listing data, ' + name + ' operates under a dry-hire model. This means the rental covers the equipment only, and you will need to arrange your own certified operator. The owner may be able to recommend experienced local operators. I suggest discussing this with them via chat for personalized assistance.';
    }
    if (q.includes('fuel') || q.includes('diesel') || q.includes('efficient') || q.includes('consumption')) {
      return 'For this ' + type + ' class equipment, typical fuel consumption ranges between 4 to 6 litres of diesel per hour under moderate working conditions. Actual consumption varies based on soil type, terrain, and working intensity. For heavy tillage operations, expect consumption on the higher end. The owner can provide specific figures based on their operational experience.';
    }
    if (q.includes('maintenance') || q.includes('condition') || q.includes('service')) {
      return name + ' is maintained to platform-verified standards. Regular servicing intervals include engine oil changes, hydraulic system checks, filter replacements, and safety inspections. The equipment maintains a 98% uptime reliability score on KrishiRent. All maintenance records are available through the owner upon request.';
    }
    if (q.includes('available') || q.includes('book') || q.includes('when') || q.includes('schedule')) {
      return name + ' is currently listed as ' + (eq?.status || 'AVAILABLE') + ' on the platform. You can check real-time availability using the booking calendar on the equipment detail page. Popular time slots fill up quickly during harvest season, so I recommend booking at least 3 to 5 days in advance for guaranteed availability.';
    }
    if (q.includes('delivery') || q.includes('transport') || q.includes('location') || q.includes('farm')) {
      return 'The equipment is based in ' + loc + '. Many owners on KrishiRent offer delivery within a 15 to 25 kilometre radius for a nominal transportation fee. The exact delivery terms and charges should be discussed directly with the owner. You can use the chat feature to coordinate pickup or delivery logistics.';
    }
    if (q.includes('safe') || q.includes('insurance') || q.includes('damage') || q.includes('break')) {
      return 'KrishiRent provides platform-level coverage for major mechanical breakdowns during active rental periods. You will not be charged for downtime caused by equipment failure. However, damage caused by operator negligence is the renter\'s responsibility. I recommend discussing the exact insurance terms with the owner before confirming your booking.';
    }
    if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
      return 'Hello! I am the Krishi AI Assistant for ' + name + '. I can help you with equipment specifications, pricing breakdowns, availability checks, cancellation policies, and more. Feel free to ask me anything, or tap the microphone button to use voice input.';
    }
    if (q.includes('thank') || q.includes('thanks') || q.includes('great')) {
      return 'You are welcome! I am glad I could help. If you have any more questions about ' + name + ' or need assistance with the booking process, feel free to ask anytime. You can also use the Book Equipment widget on the detail page to secure your reservation.';
    }

    return 'I have analyzed your query about ' + name + '. This ' + type + ' is listed at Rs.' + rate + ' per hour in ' + loc + ' and carries a 98% platform reliability rating. I can provide detailed information on costs, specifications, policies, availability, and more. What specific aspect would you like me to elaborate on?';
  }

  private getOwnerReply(): string {
    const replies = [
      'I will check my schedule and get back to you shortly.',
      'Yes, that should work. Let me know your exact dates.',
      'I service it regularly, so it performs like new. No issues at all.',
      'The location listed is accurate. Once you book, I will share the exact pin.',
      'Happy to discuss pricing for longer bookings. What dates work for you?',
      'Thanks for reaching out! I take pride in maintaining my equipment well.'
    ];
    return replies[Math.floor(Math.random() * replies.length)];
  }

  // ─── HELPERS ─────────────────────────
  private loadEquipment(id: number) {
    this.api.getEquipmentById(id).subscribe(eq => {
      if (eq && !((eq as any).__apiError)) this.equipment.set(eq);
    });
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  }

  getTypeIcon(type: string): string {
    const m: Record<string, string> = { TRACTOR: '\u{1F69C}', HARVESTER: '\u{1F33E}', PUMP: '\u26FD', PLOUGH: '\u2699\uFE0F', SEEDER: '\u{1F331}', SPRAYER: '\u{1F4A6}', THRESHER: '\u{1F3ED}', IRRIGATION: '\u{1F4A7}' };
    return m[type] || '\u{1F527}';
  }

  getGradient(type: string): string {
    const m: Record<string, string> = {
      TRACTOR: 'linear-gradient(135deg,#f59e0b,#d97706)', HARVESTER: 'linear-gradient(135deg,#ef4444,#b91c1c)',
      PUMP: 'linear-gradient(135deg,#3b82f6,#1d4ed8)', PLOUGH: 'linear-gradient(135deg,#64748b,#475569)',
      SEEDER: 'linear-gradient(135deg,#10b981,#047857)', SPRAYER: 'linear-gradient(135deg,#8b5cf6,#6d28d9)',
      THRESHER: 'linear-gradient(135deg,#ec4899,#be185d)', IRRIGATION: 'linear-gradient(135deg,#06b6d4,#0369a1)',
    };
    return m[type] || 'linear-gradient(135deg,#1e293b,#0f172a)';
  }

  private scrollToBottom() {
    try { const el = this.messagesArea?.nativeElement; if (el) el.scrollTop = el.scrollHeight; } catch (e) { }
  }
}
