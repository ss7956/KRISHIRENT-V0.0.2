package com.krishirent.payment.controller;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/payments/razorpay")
@CrossOrigin(origins = "*")
public class RazorpayController {

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;

    /**
     * Step 1: Create a Razorpay Order
     * Frontend calls this before opening the checkout popup
     */
    @PostMapping("/create-order")
    public ResponseEntity<Map<String, Object>> createOrder(@RequestBody Map<String, Object> request) {
        try {
            RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);

            // Amount in paise (1 INR = 100 paise)
            double amountInRupees = Double.parseDouble(request.get("amount").toString());
            int amountInPaise = (int) (amountInRupees * 100);

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "booking_" + request.getOrDefault("bookingId", System.currentTimeMillis()));

            // Add notes for tracking
            JSONObject notes = new JSONObject();
            notes.put("bookingId", request.getOrDefault("bookingId", ""));
            notes.put("farmerId", request.getOrDefault("farmerId", ""));
            notes.put("platform", "KrishiRent");
            orderRequest.put("notes", notes);

            Order order = client.orders.create(orderRequest);

            Map<String, Object> response = new HashMap<>();
            response.put("orderId", order.get("id"));
            response.put("amount", amountInPaise);
            response.put("currency", "INR");
            response.put("keyId", razorpayKeyId);
            response.put("status", order.get("status"));

            return ResponseEntity.ok(response);

        } catch (RazorpayException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("error", "Failed to create Razorpay order: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Step 2: Verify payment signature after checkout
     * Ensures the payment is authentic and not tampered with
     */
    @PostMapping("/verify")
    public ResponseEntity<Map<String, Object>> verifyPayment(@RequestBody Map<String, String> request) {
        try {
            String orderId = request.get("razorpay_order_id");
            String paymentId = request.get("razorpay_payment_id");
            String signature = request.get("razorpay_signature");

            JSONObject attributes = new JSONObject();
            attributes.put("razorpay_order_id", orderId);
            attributes.put("razorpay_payment_id", paymentId);
            attributes.put("razorpay_signature", signature);

            boolean isValid = Utils.verifyPaymentSignature(attributes, razorpayKeySecret);

            Map<String, Object> response = new HashMap<>();

            if (isValid) {
                response.put("verified", true);
                response.put("paymentId", paymentId);
                response.put("orderId", orderId);
                response.put("message", "Payment verified successfully");
                return ResponseEntity.ok(response);
            } else {
                response.put("verified", false);
                response.put("message", "Payment verification failed - invalid signature");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("verified", false);
            error.put("error", "Verification error: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Get Razorpay Key ID (public key - safe to expose to frontend)
     */
    @GetMapping("/key")
    public ResponseEntity<Map<String, String>> getKey() {
        Map<String, String> response = new HashMap<>();
        response.put("keyId", razorpayKeyId);
        return ResponseEntity.ok(response);
    }
}
