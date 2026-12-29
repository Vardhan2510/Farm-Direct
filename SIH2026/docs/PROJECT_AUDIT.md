# FarmDirect — Full System Architecture Audit (Phase 0)

**Date**: September 2026  
**Auditor**: Senior Full-Stack Architect, AI/ML Engineer, Database Architect & QA Lead  
**Project**: FarmDirect ("Better prices for farmers. Lower prices for consumers.")  
**Hackathon/Target**: Smart India Hackathon 2026 (SIH-2026) & Production Deployment  

---

## 1. Existing Architecture

FarmDirect is architecturally structured as a decoupled multi-tier web platform with an Express.js API gateway, relational database backing, and a React (Vite) Single Page Application (SPA).

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CLIENT PRESENTATION TIER                        │
│                                                                        │
│   React 18 + Vite 8 + Tailwind CSS Web Application                     │
│   - Multi-Role Portal: Farmer, Consumer, Bulk Buyer, Admin, Field      │
│   - Context Providers: AuthContext, CartContext                        │
│   - Routing: React Router v6 with Role-Based ProtectedRoute            │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ HTTP / REST (JSON)
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                          API & BUSINESS TIER                           │
│                                                                        │
│   Node.js (v20+) + Express.js (v4.19) API Gateway                      │
│   - Middleware: Helmet, CORS, Morgan, Auth (JWT), Validation           │
│   - Controllers: Auth, Products, Orders, Farmers, Demands              │
│   - Services: authService, productService, orderService, farmerService │
└──────────────────┬─────────────────────────────────┬───────────────────┘
                   │                                 │
                   ▼                                 ▼
┌───────────────────────────────────────┐ ┌──────────────────────────────┐
│           DATABASE TIER               │ │       AI / ML SERVICES       │
│                                       │ │                              │
│   Sequelize ORM (v6.37)               │ │ Currently: Mock Client-Side  │
│   - Dev Dialect: SQLite3              │ │ Target: Python FastAPI       │
│   - Prod Dialect: PostgreSQL (pg)     │ │ - Fair Price Model (sklearn) │
│   - Tables: Users, Farmers, Products, │ │ - Demand Forecast (Prophet)  │
│             Orders, Demands           │ │ - Crop Quality (OpenCV/TF)   │
└───────────────────────────────────────┘ └──────────────────────────────┘
```

---

## 2. Existing Technologies

| Domain | Technology | Version | Location / Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | React.js | `^18.2.0` | `sih26033-frontend/src` |
| **Build Tool** | Vite | `^8.2.2` | Fast HMR & production bundler |
| **Styling** | Tailwind CSS | `^3.4.1` | Utility-first responsive design |
| **Icons & UI** | `@heroicons/react` | `^2.1.1` | SVG UI icon set |
| **Routing** | `react-router-dom` | `^6.22.0` | Client-side routing |
| **HTTP Client** | Axios | `^1.6.7` | `sih26033-frontend/src/services/api.js` |
| **Backend Runtime** | Node.js | v20+ | `backend/backend/src/server.js` |
| **Backend Framework** | Express.js | `^4.19.2` | REST API Server |
| **ORM** | Sequelize | `^6.37.8` | Relational data mapping |
| **Development DB** | SQLite3 | `^6.0.1` | `backend/backend/database.sqlite` |
| **Production DB** | PostgreSQL | `pg ^8.11.5` | Prepared via Sequelize dialect |
| **Security / Auth** | `jsonwebtoken`, `bcryptjs` | `^9.0.2`, `^2.4.3` | JWT Bearer tokens + password hash |
| **Validation** | `express-validator` | `^7.1.0` | Request payload validation |
| **Geo-Location** | `geolib` | `^3.3.4` | Distance & radius calculations |
| **Testing** | Jest, Supertest | `^29.7.0`, `^7.0.0` | Backend integration testing |

---

## 3. Existing Database Structure

The active database model is defined via Sequelize in `backend/backend/src/models`:

1. **`users` Table**:
   - `id`: UUID (Primary Key)
   - `name`: VARCHAR(100)
   - `email`: VARCHAR(255) (Unique)
   - `phone`: VARCHAR(20)
   - `password`: VARCHAR(255) (Bcrypt hashed)
   - `role`: ENUM/VARCHAR (`FARMER`, `CONSUMER`, `BULK_BUYER`, `FACILITATOR`, `ADMIN`)
   - `refresh_token`: TEXT
   - `is_active`: BOOLEAN (default true)
   - `is_verified`: BOOLEAN (default false)
   - `location`: VARCHAR(255)
   - Timestamps: `created_at`, `updated_at`

2. **`farmers` Table**:
   - `id`: UUID (Primary Key)
   - `user_id`: UUID (FK -> `users.id`, CASCADE)
   - `name`: VARCHAR(100)
   - `location`, `state`, `district`, `phone`
   - `experience_years`: INT
   - `farm_size`: VARCHAR(50)
   - `crops`: VARCHAR(255)
   - `rating`: FLOAT (default 5.0)
   - `is_verified`: BOOLEAN
   - Timestamps: `created_at`, `updated_at`

3. **`products` Table**:
   - `id`: UUID (Primary Key)
   - `farmer_id`: UUID (FK -> `farmers.id`, CASCADE)
   - `name`: VARCHAR(150)
   - `category`: VARCHAR(50)
   - `price`: FLOAT
   - `unit`: VARCHAR(20) (e.g., `kg`, `bunch`)
   - `stock_quantity`: INT
   - `location`: VARCHAR(255)
   - `image_url`: VARCHAR(500)
   - `description`: TEXT
   - `is_organic`: BOOLEAN
   - Timestamps: `created_at`, `updated_at`

4. **`orders` Table**:
   - `id`: UUID (Primary Key)
   - `user_id`: UUID (FK -> `users.id`, CASCADE)
   - `product_id`: UUID (FK -> `products.id`, nullable for multi-item orders)
   - `farmer_id`: UUID (FK -> `farmers.id`, nullable)
   - `buyer_name`, `buyer_phone`: VARCHAR
   - `items`: TEXT (JSON stringified item list)
   - `quantity`: INT
   - `total_price`: FLOAT
   - `status`: VARCHAR(30) (`Placed`, `Confirmed`, `Preparing`, `Ready`, `Out for Delivery`, `Delivered`, `Cancelled`)
   - `delivery_address`: TEXT
   - `delivery_slot`: VARCHAR(100)
   - `collection_point`: VARCHAR(150)
   - `payment_method`: VARCHAR(50)
   - `payment_status`: VARCHAR(30) (`Pending`, `Paid`, `Failed`)
   - Timestamps: `created_at`, `updated_at`

5. **`demands` Table**:
   - `id`: UUID (Primary Key)
   - `user_id`: UUID (FK -> `users.id`, nullable)
   - `product`: VARCHAR(150)
   - `qty_kg`: FLOAT
   - `max_price_per_kg`: FLOAT
   - `min_price_per_kg`: FLOAT
   - `price_range`: VARCHAR(50)
   - `buyer_type`: VARCHAR(50)
   - `buyer_name`, `buyer_contact`, `buyer_location`, `required_by`: VARCHAR
   - `status`: VARCHAR(30) (`Active`, `Matched`, `Fulfilled`, `Cancelled`)
   - Timestamps: `created_at`, `updated_at`

---

## 4. Existing Authentication Flow

1. **User Registration (`POST /api/auth/register`)**:
   - Client sends `name`, `email`, `password`, `role`, `phone`, `location`.
   - Backend validates with `express-validator`.
   - `password` is hashed using `bcryptjs` (salt rounds: 12).
   - If role is `FARMER`, a matching `Farmer` profile record is atomically created.
   - JWT tokens generated: Access Token (15 min) + Refresh Token (7 days).
   - Returns `{ accessToken, refreshToken, user: { id, name, email, role, phone, location } }`.

2. **User Login (`POST /api/auth/login`)**:
   - Validates email & password.
   - Finds user in database.
   - Compares bcrypt password hash.
   - Generates and signs tokens.
   - Client receives user profile and sets tokens in `localStorage`.

3. **Session Persistence (`AuthContext.jsx`)**:
   - `AuthContext` initializes state from `localStorage.getItem('farmdirect_token')` and `localStorage.getItem('farmdirect_user')`.
   - Maintains `user`, `role`, `token`, `isAuthenticated`, `loading`.

---

## 5. Existing Authorization Flow

1. **Frontend Route Protection (`App.jsx`)**:
   - `<ProtectedRoute allowedRoles={['farmer']}>` checks `isAuthenticated` and user's normalized role.
   - Redirects unauthorized users to their respective dashboards.
2. **Backend Middleware (`authMiddleware.js` & `roleMiddleware.js`)**:
   - `authenticate`: Extracts `Bearer <token>`, verifies JWT signature, finds active user.
   - `authorize(...allowedRoles)`: Compares `req.user.role` with allowed roles.
   - **CRITICAL AUDIT FINDING**: `authenticate` and `authorize` are currently NOT mounted on `productRoutes.js`, `orderRoutes.js`, `demandRoutes.js`, and `farmerRoutes.js`! Any user can manipulate records without server-side verification.

---

## 6. Existing API Structure

| Endpoint | Method | Middleware | Backend Controller | Status |
| :--- | :--- | :--- | :--- | :--- |
| `/api/health` | GET | None | Inline | Working |
| `/api/auth/register` | POST | Validation | `authController.register` | Working |
| `/api/auth/login` | POST | Validation | `authController.login` | Working |
| `/api/auth/me` | GET | `authenticate` | `authController.getMe` | Working |
| `/api/auth/refresh` | POST | Validation | `authController.refreshToken` | Working |
| `/api/farmers` | GET, POST | None | `farmerController` | Unprotected |
| `/api/farmers/:id` | GET, PUT, PATCH | None | `farmerController` | Unprotected |
| `/api/products` | GET, POST | None | `productController` | Unprotected |
| `/api/products/:id` | GET | None | `productController` | Unprotected |
| `/api/orders` | GET, POST | None | `orderController` | Unprotected |
| `/api/orders/:id/status`| PATCH, PUT | None | `orderController` | Unprotected |
| `/api/demands` | GET, POST | None | `demandController` | Unprotected |
| `/api/demands/:id` | GET | None | `demandController` | Unprotected |

---

## 7. Existing Frontend Routes

- **Public**:
  - `/`: Landing Page
  - `/login`, `/auth/login`: Login
  - `/register`, `/auth/register`: Register
- **Farmer Portal**:
  - `/farmer/dashboard`: Metrics, recent orders, produce cards
  - `/farmer/add-produce`: Add new crop listing
  - `/farmer/my-produce`: Manage listings, stock, price
  - `/farmer/nearby-demand`: View active buyer/consumer demands
  - `/farmer/orders`: Manage and update order lifecycle
  - `/farmer/collection`: Scheduled pickup slots
  - `/farmer/earnings`: Daily/monthly revenue breakdown
  - `/farmer/profile`: Farmer cultivation and profile details
- **Consumer Portal**:
  - `/home`: Fresh produce marketplace
  - `/product/:id`: Detailed crop view, farmer info, price breakdown
  - `/cart`: Cart item list, price calculation, logistics
  - `/checkout`: Address selection, delivery slot, payment method
  - `/orders`: Historical orders, reorder, rate farmer
  - `/tracking/:orderId`: Live multi-step order timeline
  - `/profile`: Consumer delivery address and preferences
- **Bulk Buyer Portal**:
  - `/bulk/dashboard`: Procurement KPI cards, active demands
  - `/bulk/orders`: Commercial procurement orders & tracking
  - `/bulk/create-demand`: Post demand with quantity and price range
  - `/bulk/matches`: Crop-matched farmers with match score
  - `/bulk/profile`: Business entity credentials and GST
- **Admin & Operations**:
  - `/admin/dashboard`: Platform KPIs, user distribution
  - `/admin/verification`: Farmer KYC and field verification
  - `/admin/analytics`: Demand vs supply charts, GMV
  - `/aggregation/demand`: Aggregated crop demand grouping
  - `/aggregation/delivery`: Route and collection point clusters
  - `/facilitator/dashboard`: Field facilitator collection dashboard

---

## 8. Existing Mobile Screens

- **Status**: The workspace does not contain an initialized React Native directory (e.g., `mobile/` or `android/ios/`).
- **Required Architecture**: An Expo or React Native mobile client structure sharing the same REST API contracts and JWT authentication, supporting Farmer and Consumer navigation stacks.

---

## 9. Existing AI Modules

- **Current Implementation**:
  - `sih26033-frontend/src/utils/pricePrediction.js`: Client-side heuristic calculation based on base price, seasonality, demand factor, and quality grade.
  - `sih26033-frontend/src/data/mockPredictions.js`: Pre-computed static mock forecasts.
- **Architectural Need**:
  - Dedicated Python FastAPI service (`ai-service/`) or Node.js ML execution service with scikit-learn / Prophet model pipelines.
  - Transparent fallback API contract returning model confidence and feature importance factors.

---

## 10. Existing Integrations

- **Cloudinary**: Configured in frontend produce upload component for image asset hosting.
- **Razorpay**: Modal checkout interface present in `PaymentGatewayModal.jsx` and checkout workflow; needs secure server-side order generation and signature verification.
- **Google Maps / Leaflet**: Map coordinate representations in demand and delivery aggregation views.
- **OpenWeather / Agmarknet**: Represented in farmer dashboard and Mandi benchmarks; requires backend aggregation service.

---

## 11. Working Features

1. Full user registration for Farmer, Consumer, and Bulk Buyer with password hashing.
2. User authentication with JWT access/refresh tokens.
3. Role-based routing and navigation indicators across all 5 layouts.
4. Farmer produce creation and database storage.
5. Farmer order status lifecycle progression (`Placed` -> `Confirmed` -> `Preparing` -> `Ready` -> `Delivered`).
6. Bulk buyer demand posting with price range inputs.
7. Bulk buyer order filtering strictly scoped to authenticated user.
8. Delivery-gated farmer rating logic.
9. Dynamic database health check endpoint (`/api/health`).

---

## 12. Broken Features

1. **Backend Route Authorization Missing**: Anyone can mutate orders, products, or demands without JWT token or role check.
2. **Stock Deduction Non-Atomic**: Order creation does not perform an atomic database transaction to lock and deduct product inventory, allowing theoretical overselling.
3. **Frontend API Mock Fallback Leaks**: Several endpoints in `sih26033-frontend/src/services/api.js` fall back to static arrays (`productsStore`, `ordersStore`) when errors occur or when APIs were partially implemented.
4. **Group Buying Persistence**: Group orders are stored only in client memory; joining a group does not persist to SQLite/PostgreSQL.

---

## 13. Partially Implemented Features

1. **Farmer Earnings & Analytics**: Basic aggregation exists, but does not aggregate across all historical order status transitions.
2. **Payment Verification**: Client handles payment callback, but backend does not verify Razorpay HMAC signatures.
3. **Demand Aggregation Matching**: Heuristic matching algorithm exists in frontend `DemandAggregation.jsx`, but lacks a dedicated backend `matchingService`.

---

## 14. Missing Features

1. Dedicated `GroupOrder` and `GroupMember` backend models and endpoints.
2. Dedicated `Review` / `Rating` table and backend persistence.
3. Dedicated `Notification` table and backend event system.
4. Dedicated Python FastAPI / ML microservice for Fair Price and Demand Forecasting.
5. Password reset endpoint (`POST /api/auth/forgot-password` and `POST /api/auth/reset-password`).
6. React Native mobile project setup.

---

## 15. Hardcoded Data to Remove

1. Static mock fallback objects in `sih26033-frontend/src/services/api.js` (`initialUsers`, `initialProducts`, `initialOrders`).
2. Hardcoded review arrays (`mockReviewOrders`) in farmer and buyer views.
3. Hardcoded demo statistics in Admin Dashboard (`totalGMV: 450000`).

---

## 16. Duplicate Logic

1. Double authentication verification in `LoginPage.jsx` and `AuthContext.jsx`.
2. Role normalization duplicated across multiple page components instead of handled uniformly in `AuthContext`.
3. Order total calculation computed redundantly on both client and backend without shared validation schemas.

---

## 17. Security Vulnerabilities

1. **Unprotected Mutation Endpoints**: `POST /api/products`, `PATCH /api/orders/:id/status`, `POST /api/demands` lack `authenticate` and `authorize` middleware.
2. **Missing Rate Limiting**: No express rate-limiter on `/api/auth/login` or `/api/auth/register`.
3. **Hardcoded Fallback JWT Secret**: Fallback secrets in development configuration.
4. **Missing Password Reset Token Expiry**: Password reset not securely tokenized on backend.

---

## 18. Database Problems

1. **SQLite Foreign Keys Not Enforced by Default**: SQLite requires `PRAGMA foreign_keys = ON;` on connection.
2. **Missing Relational Indexes**: Indexes needed on `orders.user_id`, `orders.farmer_id`, `products.farmer_id`, and `demands.status`.
3. **Missing Models**: No tables for `GroupOrders`, `GroupMembers`, `Notifications`, or `Reviews`.

---

## 19. UI/UX Problems

1. Empty states in some dashboards look sparse when no records exist for newly registered users.
2. Loading spinners inconsistently styled across some pages.
3. Search inputs on some pages lack clear debounce or "no results found" illustration.

---

## 20. Recommended Implementation Order

1. **Phase 1: Backend Security & Authorization Hardening**
   - Apply `authenticate` and `authorize` middleware across all routes.
   - Enforce resource ownership checks (e.g., only farmer who owns produce can edit it; only buyer can cancel their order).
   - Add rate limiting and input sanitization.

2. **Phase 2: Database Schema & Transaction Integrity**
   - Enable SQLite foreign keys on connection.
   - Add atomic transactions (`sequelize.transaction`) for order creation and inventory deduction.
   - Add `GroupOrder`, `GroupMember`, `Review`, and `Notification` models.

3. **Phase 3: Group Buying & Demand Aggregation Backend**
   - Create endpoints: `GET /api/groups`, `POST /api/groups`, `POST /api/groups/:id/join`.
   - Implement `matchingService.js` for supply-demand scoring.

4. **Phase 4: Remove Frontend Mock Fallbacks**
   - Refactor `sih26033-frontend/src/services/api.js` to strictly interact with the backend API for all real business operations.

5. **Phase 5: AI / ML Integration Architecture**
   - Implement clean backend AI service integration (`/api/ai/price-prediction`, `/api/ai/demand-forecast`, `/api/ai/quality-analysis`) with realistic models and clear fallback indicators.

6. **Phase 6: Notifications & Real-Time Sync**
   - Implement persistent notifications and status sync.

7. **Phase 7: End-to-End Testing & Verification**
   - Write automated integration tests for every role (Farmer, Consumer, Bulk Buyer, Admin).
   - Verify zero compile/runtime errors in production build.
