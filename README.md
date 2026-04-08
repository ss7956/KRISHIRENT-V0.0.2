<p align="center">
  <img src="https://img.shields.io/badge/Spring%20Boot-3.2.1-6DB33F?style=for-the-badge&logo=springboot&logoColor=white" alt="Spring Boot"/>
  <img src="https://img.shields.io/badge/Angular-19-DD0031?style=for-the-badge&logo=angular&logoColor=white" alt="Angular"/>
  <img src="https://img.shields.io/badge/Java-17-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white" alt="Java"/>
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker"/>
  <img src="https://img.shields.io/badge/Spring%20Cloud-2023.0.0-6DB33F?style=for-the-badge&logo=spring&logoColor=white" alt="Spring Cloud"/>
  <img src="https://img.shields.io/badge/Razorpay-Payment-0C2451?style=for-the-badge&logo=razorpay&logoColor=white" alt="Razorpay"/>
</p>

<h1 align="center">🌾 KrishiRent — Agricultural Equipment Rental Platform</h1>

<p align="center">
  <b>A production-grade, full-stack microservices platform connecting farmers with equipment owners.</b><br/>
  Rent tractors, harvesters, ploughs & more — with secure payments, role-based dashboards, and real-time chat.
</p>

<p align="center">
  <a href="#-architecture">Architecture</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-features">Features</a> •
  <a href="#-microservices">Microservices</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-docker-deployment">Docker</a> •
  <a href="#-api-endpoints">API</a> •
  <a href="#-screenshots">Screenshots</a>
</p>

---

## 📌 About

**KrishiRent** is a full-stack agricultural equipment rental marketplace built using **microservices architecture**. The platform enables:

- 👨‍🌾 **Farmers** to browse, book, and pay for equipment rentals
- 🏪 **Equipment Owners** to list and manage their machinery
- 🛡️ **Admins** to oversee platform analytics, users, and bookings

The platform solves a real-world problem: **small-scale farmers often cannot afford expensive farming equipment**. KrishiRent bridges the gap by creating a rental marketplace where idle equipment can be shared.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
│                  Angular 19 + TailwindCSS 4                     │
│         (Farmer Dashboard │ Owner Dashboard │ Admin Panel)      │
└───────────────────────────┬─────────────────────────────────────┘
                            │ HTTP / REST
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    🚪 API GATEWAY (:8080)                       │
│              Spring Cloud Gateway + Load Balancing              │
│                   Route-based Micro-routing                     │
└───────────────────────────┬─────────────────────────────────────┘
                            │
              ┌─────────────┼─────────────┐
              │   🔍 EUREKA DISCOVERY     │
              │      SERVER (:8761)        │
              │   Service Registration    │
              │    & Health Monitoring     │
              └─────────────┬─────────────┘
                            │
        ┌───────────┬───────┴───────┬───────────┐
        ▼           ▼               ▼           ▼
  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐
  │  👤 USER │ │ 🚜 EQUIP │ │ 📅 BOOK  │ │ 💳 PAY   │
  │ SERVICE  │ │ SERVICE  │ │ SERVICE  │ │ SERVICE  │
  │  :8083   │ │  :8081   │ │  :8082   │ │  :8084   │
  │          │ │          │ │          │ │          │
  │ • Auth   │ │ • CRUD   │ │ • Booking│ │ • Razorpay│
  │ • Profile│ │ • Search │ │ • Status │ │ • Verify │
  │ • Roles  │ │ • Listing│ │ • Track  │ │ • Revenue│
  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘
       │            │            │            │
       ▼            ▼            ▼            ▼
  ┌──────────────────────────────────────────────┐
  │          💾 H2 Database (Per Service)         │
  │        Persistent Volume (Docker)             │
  └──────────────────────────────────────────────┘
```

### Architecture Patterns Used:
- **Microservices Architecture** — Independent, deployable services
- **API Gateway Pattern** — Single entry point for all clients
- **Service Discovery** — Dynamic registration via Netflix Eureka
- **Inter-Service Communication** — REST + OpenFeign declarative clients
- **Database per Service** — Each microservice has its own H2 database
- **Multi-Stage Docker Builds** — Optimized container images

---

## 💻 Tech Stack

### Backend
| Technology | Purpose |
|-----------|---------|
| **Java 17** | Core programming language |
| **Spring Boot 3.2.1** | Microservice framework |
| **Spring Cloud 2023.0.0** | Distributed systems toolkit |
| **Netflix Eureka** | Service discovery & registry |
| **Spring Cloud Gateway** | API Gateway & routing |
| **OpenFeign** | Declarative REST client for inter-service calls |
| **Spring Data JPA** | Database abstraction & ORM |
| **Spring Security Crypto** | Password encryption |
| **Spring Actuator** | Health checks & monitoring |
| **H2 Database** | Lightweight relational database |
| **Razorpay Java SDK** | Payment gateway integration |
| **Maven** | Build & dependency management |

### Frontend
| Technology | Purpose |
|-----------|---------|
| **Angular 19** | Frontend framework (standalone components) |
| **TypeScript** | Type-safe JavaScript |
| **TailwindCSS 4** | Utility-first CSS framework |
| **Chart.js** | Data visualization & analytics charts |
| **RxJS** | Reactive programming |

### DevOps & Deployment
| Technology | Purpose |
|-----------|---------|
| **Docker** | Containerization |
| **Docker Compose** | Multi-container orchestration |
| **Nginx** | Production web server (frontend) |
| **Multi-Stage Builds** | Optimized Docker images |

---

## ✨ Features

### 👨‍🌾 For Farmers
- 🔍 Browse & search agricultural equipment
- 📋 View detailed equipment listings with specifications
- 📅 Book equipment for specific date ranges
- 💳 Secure payments via **Razorpay** payment gateway
- 📊 View booking history & payment receipts
- 🛒 Save/bookmark favorite equipment
- 💬 Chat with equipment owners

### 🏪 For Equipment Owners
- ➕ List new equipment with details & pricing
- 📝 Manage equipment inventory
- ✅ Accept/reject booking requests
- 📈 Track revenue & booking analytics
- 📜 Owner agreement & onboarding flow
- 💬 Communicate with farmers

### 🛡️ For Admins
- 📊 Platform-wide analytics dashboard
- 👥 User management (Farmers, Owners, Admins)
- 📦 Equipment oversight
- 📅 Booking management & stats
- 💰 Revenue tracking with **Chart.js** visualizations

### 🔐 Security & Auth
- User registration with role selection (Farmer / Owner)
- Secure login with encrypted passwords (BCrypt)
- Route guards for role-based access control
- Protected API endpoints

---

## 🔧 Microservices

| Service | Port | Description | Key Dependencies |
|---------|------|-------------|-----------------|
| **Discovery Server** | `8761` | Eureka service registry — all services register here | Spring Cloud Netflix Eureka Server |
| **API Gateway** | `8080` | Single entry point — routes requests to services | Spring Cloud Gateway, Eureka Client |
| **User Service** | `8083` | Registration, login, profiles, role management | Spring Web, JPA, H2, Security Crypto, Eureka Client |
| **Equipment Service** | `8081` | Equipment CRUD, listings, search | Spring Web, JPA, H2, OpenFeign, Eureka Client |
| **Booking Service** | `8082` | Booking lifecycle, availability, admin stats | Spring Web, JPA, H2, OpenFeign, Eureka Client |
| **Payment Service** | `8084` | Payment processing, Razorpay integration, revenue | Spring Web, JPA, H2, Razorpay SDK, OpenFeign, Eureka Client |
| **Frontend** | `4200` / `80` | Angular SPA served via Nginx (in Docker) | Angular 19, TailwindCSS 4, Chart.js |

---

## 🚀 Getting Started

### Prerequisites

- **Java 17** or higher
- **Maven 3.8+** (or use the included Maven Wrapper)
- **Node.js 18+** and **npm 9+**
- **Docker & Docker Compose** (for containerized deployment)

### Option 1: Run Locally (Windows)

The quickest way — run the included batch script:

```bash
# Clone the repository
git clone https://github.com/ss7956/KRISHIRENT-V0.0.2.git
cd krishirent

# Run all services (opens separate terminal windows)
start-all.bat
```

This will:
1. Start **Discovery Server** and wait 15 seconds for it to boot
2. Start **API Gateway**
3. Start all 4 **microservices** in parallel
4. Start the **Angular frontend**

### Option 2: Run Services Individually

Open separate terminals for each service:

```bash
# Terminal 1 — Discovery Server (start FIRST, wait for it to boot)
cd discovery-server
..\mvnw.cmd spring-boot:run

# Terminal 2 — API Gateway
cd api-gateway
..\mvnw.cmd spring-boot:run

# Terminal 3 — User Service
cd user-service
..\mvnw.cmd spring-boot:run

# Terminal 4 — Equipment Service
cd equipment-service
..\mvnw.cmd spring-boot:run

# Terminal 5 — Booking Service
cd booking-service
..\mvnw.cmd spring-boot:run

# Terminal 6 — Payment Service
cd payment-service
..\mvnw.cmd spring-boot:run

# Terminal 7 — Frontend
cd krishirent-frontend
npm install
npm start
```

### Option 3: Run with Maven (All Backend)

```bash
# From project root — build all services
mvnw.cmd clean install -DskipTests

# Then start each service individually as shown above
```

---

## 🐳 Docker Deployment

Deploy the **entire platform** with a single command:

```bash
# Build and start all services
docker-compose up --build

# Run in background (detached mode)
docker-compose up --build -d

# Stop all services
docker-compose down

# Stop and remove all data
docker-compose down -v
```

### Docker Architecture:
- **Multi-stage builds** for optimized images (build → run)
- **Health checks** on Discovery Server for proper startup ordering
- **Persistent volumes** for H2 database data across restarts
- **Custom bridge network** for inter-service communication
- **Nginx** serves the Angular production build

### Service URLs (Docker):

| Service | URL |
|---------|-----|
| Frontend | http://localhost |
| API Gateway | http://localhost:8080 |
| Eureka Dashboard | http://localhost:8761 |
| User Service | http://localhost:8083 |
| Equipment Service | http://localhost:8081 |
| Booking Service | http://localhost:8082 |
| Payment Service | http://localhost:8084 |

### Service URLs (Local Development):

| Service | URL |
|---------|-----|
| Frontend | http://localhost:4200 |
| API Gateway | http://localhost:8080 |
| Eureka Dashboard | http://localhost:8761 |

---

## 📡 API Endpoints

All API requests go through the **API Gateway** at `http://localhost:8080`.

### User Service (`/api/users`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/users/register` | Register a new user |
| `POST` | `/api/users/login` | Authenticate user |
| `GET` | `/api/users/{id}` | Get user profile |
| `PUT` | `/api/users/{id}` | Update user profile |

### Equipment Service (`/api/equipment`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/equipment` | List all equipment |
| `GET` | `/api/equipment/{id}` | Get equipment details |
| `POST` | `/api/equipment` | Add new equipment (Owner) |
| `PUT` | `/api/equipment/{id}` | Update equipment (Owner) |
| `DELETE` | `/api/equipment/{id}` | Remove equipment (Owner) |

### Booking Service (`/api/bookings`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/bookings` | Create a booking |
| `GET` | `/api/bookings/user/{userId}` | Get user's bookings |
| `PUT` | `/api/bookings/{id}/status` | Update booking status |
| `GET` | `/api/bookings/stats` | Get platform statistics (Admin) |

### Payment Service (`/api/payments`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/payments/create-order` | Create Razorpay order |
| `POST` | `/api/payments/verify` | Verify payment signature |
| `GET` | `/api/payments/booking/{bookingId}` | Get payment by booking |

---

## 📁 Project Structure

```
krishirent/
├── 📂 discovery-server/          # Eureka Service Registry
│   ├── src/main/java/            # Server configuration
│   ├── src/main/resources/       # Application properties
│   └── Dockerfile                # Multi-stage Docker build
│
├── 📂 api-gateway/               # Spring Cloud Gateway
│   ├── src/main/java/            # Gateway routes & filters
│   ├── src/main/resources/       # Route configuration
│   └── Dockerfile
│
├── 📂 user-service/              # User Management Microservice
│   ├── src/main/java/
│   │   ├── controller/           # REST controllers
│   │   ├── model/                # JPA entities
│   │   ├── repository/           # Data access layer
│   │   └── service/              # Business logic
│   └── Dockerfile
│
├── 📂 equipment-service/         # Equipment Microservice
│   ├── src/main/java/
│   │   ├── controller/
│   │   ├── model/
│   │   ├── repository/
│   │   └── service/
│   └── Dockerfile
│
├── 📂 booking-service/           # Booking Microservice
│   ├── src/main/java/
│   │   ├── controller/
│   │   ├── model/
│   │   ├── repository/
│   │   └── service/
│   └── Dockerfile
│
├── 📂 payment-service/           # Payment Microservice (Razorpay)
│   ├── src/main/java/
│   │   ├── controller/
│   │   ├── model/
│   │   ├── repository/
│   │   └── service/
│   └── Dockerfile
│
├── 📂 krishirent-frontend/       # Angular 19 Frontend
│   ├── src/
│   │   ├── app/
│   │   │   ├── components/       # Shared components (navbar, footer, toast)
│   │   │   ├── guards/           # Route guards (auth, role-based)
│   │   │   ├── models/           # TypeScript interfaces
│   │   │   ├── pages/            # 20 page components
│   │   │   │   ├── home/         # Landing page
│   │   │   │   ├── auth/         # Login / Register
│   │   │   │   ├── equipment-browse/
│   │   │   │   ├── equipment-detail/
│   │   │   │   ├── farmer/       # Farmer dashboard
│   │   │   │   ├── agent/        # Owner dashboard
│   │   │   │   ├── admin/        # Admin panel
│   │   │   │   ├── bookings/     # Booking management
│   │   │   │   ├── payment/      # Payment page
│   │   │   │   ├── chat/         # Real-time chat
│   │   │   │   ├── cart/         # Saved equipment
│   │   │   │   └── ...           # About, Contact, Pricing, etc.
│   │   │   └── services/         # Angular services (API, Auth, Cart, etc.)
│   │   └── styles.css            # Global styles
│   ├── Dockerfile                # Multi-stage build (Node → Nginx)
│   └── nginx.conf                # Production Nginx configuration
│
├── 📄 docker-compose.yml         # Full platform orchestration
├── 📄 pom.xml                    # Parent POM (multi-module Maven)
├── 📄 start-all.bat              # Windows startup script
└── 📄 README.md                  # You are here!
```

---

## 🧠 Key Learnings

This project demonstrates proficiency in:

- **Microservices Design** — Decomposing a monolith into independent, loosely-coupled services
- **Spring Cloud Ecosystem** — Eureka, Gateway, OpenFeign for distributed systems
- **API Gateway Pattern** — Centralized routing, CORS handling, and cross-cutting concerns
- **Inter-Service Communication** — Synchronous REST calls using OpenFeign clients
- **Database per Service** — Isolated data stores for each microservice
- **Payment Integration** — Real-world Razorpay payment gateway with order creation & verification
- **Role-Based Access Control** — Multi-role system with Angular route guards
- **Docker Containerization** — Multi-stage builds, compose orchestration, and networking
- **Angular 19 Best Practices** — Standalone components, lazy loading, reactive services

---

## 🛣️ Roadmap

- [ ] Add MySQL/PostgreSQL support for production databases
- [ ] Implement JWT-based authentication
- [ ] Add email notifications (booking confirmations, reminders)
- [ ] Implement WebSocket-based real-time chat
- [ ] Add equipment image upload (AWS S3 / Cloudinary)
- [ ] Implement circuit breaker pattern (Resilience4j)
- [ ] Add distributed tracing (Zipkin / Micrometer)
- [ ] Kubernetes deployment manifests
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Unit & integration test coverage

---

## 📜 License

This project is open-source and available under the [MIT License](LICENSE).

---

## 🤝 Connect With Me

If you're interested in this project or looking to hire a **Java / Spring Boot / Full-Stack Developer**, feel free to connect!

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?style=for-the-badge&logo=linkedin)](https://linkedin.com/in/YOUR-LINKEDIN)
[![GitHub](https://img.shields.io/badge/GitHub-Follow-181717?style=for-the-badge&logo=github)](https://github.com/ss7956)
[![Email](https://img.shields.io/badge/Email-Contact-EA4335?style=for-the-badge&logo=gmail)](mailto:your-email@gmail.com)

---

<p align="center">
  <b>⭐ If you found this project useful, please give it a star!</b><br/>
  <i>Built with ❤️ for Indian farmers</i>
</p>
