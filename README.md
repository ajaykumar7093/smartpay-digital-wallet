# SmartPay – Digital Wallet & Payment Management System

> **Enterprise-Grade Full Stack Financial Technology Application**  
> Built with **Java 21**, **Spring Boot 3.3**, **Spring Security (JWT)**, **Hibernate / Spring Data JPA**, **MySQL / H2**, and **React 18**.

---

## 🚀 1. Project Overview

**SmartPay** is an enterprise-caliber digital wallet and peer-to-peer payment platform inspired by leading commercial banking applications. It delivers safe, concurrency-proof financial transactions, automated wallet creation upon user registration, cryptographic password protection with BCrypt, stateless JWT token authorization, auditable transaction ledgers, and a modern fintech dashboard.

### Core Architecture Highlights
- **Strict Monetary Precision**: Implements `java.math.BigDecimal` throughout all calculations to prevent floating-point inaccuracies.
- **Deadlock-Free ACID Transfers**: Leverages `@Transactional(isolation = Isolation.READ_COMMITTED)` combined with deterministic primary-key ordered `@Lock(LockModeType.PESSIMISTIC_WRITE)` to eliminate race conditions during concurrent bidirectional transfers.
- **Idempotency Protection**: Ensures duplicate client submissions cannot cause double debits.
- **Separation of Concerns**: Clean layered architecture (Controller → Service → Repository → Entity → DTO) with zero business logic in controllers.
- **Zero-Friction Local Testing**: Ships with an automatic in-memory H2 development profile with pre-seeded demo users, plus full support for cloud-hosted MySQL.

---

## 🛠️ 2. Technology Stack

### Backend
- **Language**: Java 21 LTS
- **Framework**: Spring Boot 3.3.0
- **Modules**: Spring Web, Spring Data JPA, Spring Security, Spring Validation
- **ORM / Persistence**: Hibernate 6.x
- **Authentication**: Stateless JWT (`io.jsonwebtoken:jjwt:0.12.5`), BCrypt Password Hashing
- **Databases**: MySQL 8.x (Cloud / Production) & H2 (Development & Testing)
- **Build Tool**: Apache Maven 3.9+
- **Unit & Integration Testing**: JUnit 5, Mockito, Spring Security Test

### Frontend
- **Library**: React 18
- **Tooling / Bundler**: Vite 5
- **Routing**: React Router DOM v6
- **HTTP Client**: Axios with automated JWT Bearer interceptor & error normalization
- **Icons**: Lucide React
- **Typography & Styling**: Custom fintech CSS design system (Navy Blue `#0a0f1d`, Primary Blue `#2563eb`, Emerald `#10b981`, Rose `#ef4444`)

---

## 🏛️ 3. Software Architecture & Database Schema

### Clean Layered Architecture
```
com.smartpay.wallet/
├── SmartPayWalletApplication.java     # Application Bootstrap Entrypoint
├── config/
│   ├── WebSecurityConfig.java         # SecurityFilterChain, CORS, Stateless Sessions
│   └── DatabaseSeeder.java            # Automatic demo account & transaction seeding
├── controller/
│   ├── AuthController.java            # /api/auth/register, /api/auth/login
│   ├── WalletController.java          # /api/wallet, /api/wallet/balance, /api/wallet/top-up
│   ├── TransferController.java        # /api/transfers, /api/transfers/verify-receiver
│   ├── TransactionController.java     # /api/transactions, /api/transactions/filter, /api/transactions/stats
│   └── UserController.java            # /api/users/profile, /api/users/change-password
├── service/
│   ├── AuthService.java & Impl        # User registration, JWT creation, wallet provisioning
│   ├── WalletService.java & Impl      # Balance inspection, simulated top-up logic
│   ├── TransferService.java & Impl    # Concurrency-safe atomic debit/credit transfers
│   ├── TransactionService.java & Impl # Paginated history, search, filtering, 7-day stats
│   └── UserService.java & Impl        # Profile management & password updates
├── repository/
│   ├── UserRepository.java            # User entity queries
│   ├── WalletRepository.java          # Includes findByIdForUpdate (PESSIMISTIC_WRITE)
│   └── TransactionRepository.java     # Pageable filters, sums, and idempotency checks
├── entity/
│   ├── User.java                      # Users table entity
│   ├── Wallet.java                    # Wallets table entity (with @Version optimistic support)
│   ├── Transaction.java               # Transactions auditable ledger entity
│   ├── Role.java                      # ROLE_USER, ROLE_ADMIN
│   ├── WalletStatus.java              # ACTIVE, FROZEN, CLOSED
│   ├── TransactionType.java           # TOP_UP, TRANSFER_SENT, TRANSFER_RECEIVED
│   └── TransactionStatus.java         # SUCCESS, PENDING, FAILED
├── dto/
│   ├── request/                       # Validated Request Payloads
│   └── response/                      # Standardized Response Envelopes (ApiResponse<T>)
├── exception/
│   ├── GlobalExceptionHandler.java    # @RestControllerAdvice with uniform error responses
│   └── Custom Exceptions              # InsufficientBalance, InvalidTransfer, DuplicateTransaction, etc.
└── security/
    ├── JwtTokenProvider.java          # HMAC-SHA512 token generation and parsing
    ├── JwtAuthenticationFilter.java   # OncePerRequestFilter extracting Bearer tokens
    ├── JwtAuthenticationEntryPoint.java # 401 Unauthorized JSON response handler
    └── CustomUserDetailsService.java  # UserDetails integration
```

### Database Entity-Relationship (ER) Model
```
┌─────────────────────────┐          ┌──────────────────────────┐
│          USERS          │          │         WALLETS          │
├─────────────────────────┤          ├──────────────────────────┤
│ id (PK, BigInt)         │◄───1:1───┤ id (PK, BigInt)          │
│ full_name (VarChar)     │          │ wallet_id (UK, VarChar)  │
│ email (UK, VarChar)     │          │ user_id (FK, UK, BigInt) │
│ phone_number (UK)       │          │ balance (DECIMAL 15,2)   │
│ password_hash (VarChar) │          │ currency (VarChar)       │
│ role (VarChar)          │          │ wallet_status (VarChar)  │
│ account_status (VarChar)│          │ version (BigInt)         │
│ created_at / updated_at │          │ created_at / updated_at  │
└─────────────────────────┘          └────────────┬─────────────┘
                                                  │
                                                  │ 1:N
                                                  ▼
                                     ┌──────────────────────────┐
                                     │       TRANSACTIONS       │
                                     ├──────────────────────────┤
                                     │ id (PK, BigInt)          │
                                     │ reference_id (UK)        │
                                     │ source_wallet_id (FK)    │
                                     │ dest_wallet_id (FK)      │
                                     │ amount (DECIMAL 15,2)    │
                                     │ fee (DECIMAL 10,2)       │
                                     │ transaction_type         │
                                     │ transaction_status       │
                                     │ description              │
                                     │ idempotency_key (UK)     │
                                     │ created_at / updated_at  │
                                     └──────────────────────────┘
```

---

## 🔒 4. Concurrency & Safety Engineering

When two users concurrently initiate transfers between each other (e.g. User A sends to User B while User B sends to User A), conventional locking creates database deadlocks.

SmartPay implements a **deterministic locking protocol**:
```java
// TransferServiceImpl.java
Long firstLockId = senderWallet.getId() < receiverWallet.getId() 
        ? senderWallet.getId() : receiverWallet.getId();
Long secondLockId = senderWallet.getId() < receiverWallet.getId() 
        ? receiverWallet.getId() : senderWallet.getId();

Wallet lockedFirst = walletRepository.findByIdForUpdate(firstLockId)
        .orElseThrow(() -> new ResourceNotFoundException("Lock acquisition failure"));
Wallet lockedSecond = walletRepository.findByIdForUpdate(secondLockId)
        .orElseThrow(() -> new ResourceNotFoundException("Lock acquisition failure"));
```
Because locks are always acquired in ascending order of database primary keys across all threads, cycles in the resource wait graph are mathematically impossible, completely eliminating deadlocks while guaranteeing ACID serializability.

---

## 🔑 5. Pre-Configured Demo Test Accounts

The application includes an automated database seeder (`DatabaseSeeder.java`). When launched with an empty database or the default `dev` profile, these accounts are populated immediately:

| Role | Full Name | Email | Password | Pre-loaded Balance | Wallet ID |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **User 1** | Alex Turner | `alex.turner@smartpay.com` | `Password@123` | **$2,450.00** | `SWP-ALEX1001` |
| **User 2** | Sarah Jenkins | `sarah.jenkins@smartpay.com` | `Password@123` | **$1,280.50** | `SWP-SARAH202` |
| **Admin** | SmartPay Admin | `admin@smartpay.com` | `Admin@123` | **$10,000.00** | `SWP-ADMIN01` |

> *Tip: The web login page features a 1-click demo filler button for instantaneous reviewer testing.*

---

## 🏃 6. Running the Application

### Prerequisites
- **JDK 21** installed and configured on your `PATH`.
- **Node.js** (v18+) & **npm** installed.
- (Optional) **MySQL 8.x** or Docker (if running with MySQL profile).

---

### Step 1: Start the Backend (Spring Boot)

Navigate to the `backend` folder:
```bash
cd backend
```

#### Run with in-memory H2 (Default, Zero-Setup):
```bash
./mvnw spring-boot:run
# Or on Windows:
mvn spring-boot:run
```
The backend starts on `http://localhost:8080`.
- H2 Console is available at: `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:smartpaydb`, User: `sa`, Password: `password`).

#### Run with Cloud / Local MySQL:
Ensure MySQL is running, then activate the `prod` profile:
```bash
mvn spring-boot:run -Dspring-boot.run.profiles=prod -Dspring-boot.run.arguments="--DB_URL=jdbc:mysql://localhost:3306/smartpay_db --DB_USERNAME=root --DB_PASSWORD=yourpassword"
```

---

### Step 2: Start the Frontend (React + Vite)

In a new terminal window, navigate to the `frontend` folder:
```bash
cd frontend
npm install
npm run dev
```

Open your browser to: **`http://localhost:5173`**

---

### Step 3: Run Backend Unit & Integration Tests

To run the JUnit 5 and Mockito test suite:
```bash
cd backend
mvn test
```

---

## 📬 7. API Reference & Postman Collection

A complete, runnable Postman collection is included at:
[`postman/SmartPay_API_Collection.json`](file:///c:/Digital%20wallet/postman/SmartPay_API_Collection.json)

### Key Endpoints Overview

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new user + auto-provision wallet | No |
| `POST` | `/api/auth/login` | Authenticate with credentials and receive JWT | No |
| `GET` | `/api/wallet` | Get full wallet details and status | Bearer JWT |
| `GET` | `/api/wallet/balance` | Get lightweight balance payload | Bearer JWT |
| `POST` | `/api/wallet/top-up` | Add funds via simulated sandbox payment | Bearer JWT |
| `GET` | `/api/transfers/verify-receiver?query={email/walletId}` | Verify recipient details before sending | Bearer JWT |
| `POST` | `/api/transfers` | Execute atomic money transfer | Bearer JWT |
| `GET` | `/api/transactions` | Paginated transaction ledger | Bearer JWT |
| `GET` | `/api/transactions/filter` | Filter by type, status, date range | Bearer JWT |
| `GET` | `/api/transactions/stats` | 7-day cash flow metrics for charts | Bearer JWT |
| `GET` | `/api/transactions/{refId}` | Get single transaction receipt | Bearer JWT |
| `GET` | `/api/users/profile` | Get logged-in user profile details | Bearer JWT |
| `PUT` | `/api/users/profile` | Update profile information | Bearer JWT |
| `POST` | `/api/users/change-password` | Update account password | Bearer JWT |

---

## 🛡️ 8. Simulated Top-Up Disclaimer

The Add Money / Top-Up feature is explicitly designed and clearly labeled in the user interface as a **Simulated Sandbox Top-Up**. It does not debit real bank accounts, link to production credit card gateways, or misrepresent deposits as real fiat currency.

---

## 🚢 9. Production Deployment Guide

1. **Environment Variables**:
   - `SPRING_PROFILES_ACTIVE`: `prod`
   - `DB_URL`: `jdbc:mysql://<cloud-mysql-host>:3306/smartpay_db?useSSL=true`
   - `DB_USERNAME`: Database user
   - `DB_PASSWORD`: Database password
   - `JWT_SECRET`: 256-bit+ base64-encoded cryptographic secret
2. **Frontend Production Build**:
   ```bash
   cd frontend
   npm run build
   ```
   The compiled static assets in `frontend/dist/` can be served directly via Nginx, AWS S3 / CloudFront, or embedded in Spring Boot's `static` resources directory.

---

## 👨‍💻 10. Suitability for Resume & Technical Interviews

This project is tailored specifically for B.Tech Computer Science graduates and Java Developer candidates to showcase:
- **Core Java & OOP**: Interface-driven design, immutable records/DTOs, enum states, `BigDecimal` math.
- **Enterprise Spring Boot**: Spring Data JPA, Hibernate ORM, Spring Security filter chains, `@RestControllerAdvice`.
- **Database Engineering**: ACID compliance, `@Version` optimistic locking, `@Lock(LockModeType.PESSIMISTIC_WRITE)` deadlock-free sorting.
- **Modern React**: Hooks, Context API state management, Axios interceptors, responsive fintech UI/UX.
- **Testing & QA**: Comprehensive Mockito and JUnit 5 unit tests verifying balance boundaries, rollback conditions, and authorization.

