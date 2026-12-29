# Direct Farmer-Consumer Marketplace Backend
**Smart India Hackathon 2026**

A scalable, layered Node.js + Express + PostgreSQL + Sequelize backend connecting Farmers directly with Consumers, Bulk Buyers, and Facilitators to eliminate intermediaries, aggregate regional demand, optimize logistics, and maximize farmer profitability.

---

## Phase 1 Implementation Overview

Phase 1 establishes the foundational enterprise architecture:
- **Clean Layered Architecture**: Routes → Controllers → Services → Models → PostgreSQL.
- **PostgreSQL + Sequelize ORM**: Connection pooling, automated schema synchronization, and clean model definitions.
- **Authentication & Authorization**: Password hashing with `bcryptjs`, JWT Access & Refresh token rotation, role-based authorization middleware.
- **Standardized API Responses**: Centralized format for all success (`{ success: true, message, data }`) and error (`{ success: false, message, errorCode }`) payloads.
- **Centralized Error Handling**: Express error-handling middleware that intercepts operational and database errors safely without leaking internal details.
- **Health Check**: Automated verification of Node.js uptime and PostgreSQL connectivity.

---

## Directory Structure (Phase 1)

```
backend/
├── .env.example
├── .env
├── package.json
├── README.md
└── src/
    ├── app.js
    ├── server.js
    ├── config/
    │   ├── database.js
    │   └── env.js
    ├── constants/
    │   └── roles.js
    ├── controllers/
    │   └── authController.js
    ├── middleware/
    │   ├── authMiddleware.js
    │   ├── errorMiddleware.js
    │   ├── notFoundMiddleware.js
    │   ├── roleMiddleware.js
    │   └── validationMiddleware.js
    ├── models/
    │   ├── index.js
    │   └── User.js
    ├── routes/
    │   ├── authRoutes.js
    │   └── index.js
    ├── services/
    │   ├── authService.js
    │   └── userService.js
    ├── utils/
    │   ├── errors.js
    │   ├── jwt.js
    │   └── response.js
    └── validators/
        └── authValidator.js
```

---

## Prerequisites

1. **Node.js**: v18+ (Tested on v24.19.0)
2. **PostgreSQL**: v13+ installed and running locally or on a cloud instance (e.g., Supabase, Neon, AWS RDS).

---

## Getting Started

### 1. Navigate to the backend directory
```bash
cd backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables
Copy `.env.example` to `.env` (or configure the generated `.env`):
```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# PostgreSQL Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=farmer_marketplace
DB_USER=postgres
DB_PASSWORD=postgres
DB_DIALECT=postgres
DB_LOGGING=false

# JWT Secrets
JWT_SECRET=sih2026_super_secure_jwt_access_secret_farmer_marketplace_token
JWT_ACCESS_EXPIRE=15m
JWT_REFRESH_SECRET=sih2026_super_secure_jwt_refresh_secret_farmer_marketplace_token
JWT_REFRESH_EXPIRE=7d
```

### 4. Create Database in PostgreSQL
Run in `psql` or pgAdmin:
```sql
CREATE DATABASE farmer_marketplace;
```

### 5. Start Backend Server
- **Development Mode (with auto-reload)**:
  ```bash
  npm run dev
  ```
- **Production Mode**:
  ```bash
  npm start
  ```

---

## Phase 1 API Endpoints

### 1. Health Check
- **Endpoint**: `GET /api/health`
- **Access**: Public
- **Response**:
```json
{
  "success": true,
  "message": "System is healthy",
  "data": {
    "application": {
      "status": "UP",
      "uptime": "14.32s",
      "timestamp": "2026-09-03T13:50:00.000Z"
    },
    "database": {
      "status": "CONNECTED",
      "dialect": "PostgreSQL"
    }
  }
}
```

---

### 2. User Registration
- **Endpoint**: `POST /api/auth/register`
- **Access**: Public
- **Request Body**:
```json
{
  "name": "Ravi Kumar",
  "email": "ravi.farmer@example.com",
  "password": "SecurePassword123",
  "role": "FARMER",
  "phone": "+919876543210"
}
```
- **Response (201 Created)**:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "7bf3ea86-7a76-4648-9189-980bfca8c5eb",
      "name": "Ravi Kumar",
      "email": "ravi.farmer@example.com",
      "phone": "+919876543210",
      "role": "FARMER",
      "isActive": true,
      "isVerified": false,
      "createdAt": "2026-09-03T13:51:00.000Z",
      "updatedAt": "2026-09-03T13:51:00.000Z"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsIn...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsIn..."
    }
  }
}
```

---

### 3. User Login
- **Endpoint**: `POST /api/auth/login`
- **Access**: Public
- **Request Body**:
```json
{
  "email": "ravi.farmer@example.com",
  "password": "SecurePassword123"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "7bf3ea86-7a76-4648-9189-980bfca8c5eb",
      "name": "Ravi Kumar",
      "email": "ravi.farmer@example.com",
      "role": "FARMER",
      "isActive": true,
      "isVerified": false
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsIn...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsIn..."
    }
  }
}
```

---

### 4. Current User Profile
- **Endpoint**: `GET /api/auth/me`
- **Access**: Private (`Authorization: Bearer <accessToken>`)
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Current user profile retrieved successfully",
  "data": {
    "user": {
      "id": "7bf3ea86-7a76-4648-9189-980bfca8c5eb",
      "name": "Ravi Kumar",
      "email": "ravi.farmer@example.com",
      "role": "FARMER",
      "isActive": true,
      "isVerified": false
    }
  }
}
```

---

### 5. Refresh Token Rotation
- **Endpoint**: `POST /api/auth/refresh`
- **Access**: Public (Requires valid refreshToken)
- **Request Body**:
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsIn..."
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Token refreshed successfully",
  "data": {
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsIn...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsIn..."
    }
  }
}
```

---

## Upcoming Phases
- **Phase 2**: Farmer profile, Consumer profile, Product management CRUD, Spatial product search.
- **Phase 3**: Order placement, stock validation with Sequelize ACID transactions, mock payment processing.
- **Phase 4**: Demand aggregation, Haversine 5-factor Farmer Matching algorithm.
- **Phase 5**: Multi-demand pooling, collection point recommendation, delivery route clustering.
- **Phase 6**: Lightweight statistical price prediction, rolling average demand forecasting, NLP voice parsing.
- **Phase 7**: Verified reviews, real-time notifications, facilitator portal, admin analytics.
- **Phase 8**: Seeders (Bhimavaram, Palakollu, Tadepalligudem, Tanuku), Jest integration test suite, Swagger documentation.
