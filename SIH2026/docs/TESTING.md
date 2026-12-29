# FarmDirect — Testing & Quality Assurance Specification

**Project**: FarmDirect  
**Tagline**: "Better prices for farmers. Lower prices for consumers."

---

## 1. Quality Assurance Strategy

FarmDirect implements a multi-tier testing pipeline ensuring correctness across authentication, authorization, transactional integrity, overselling prevention, and machine learning models:

```
┌─────────────────────────────────────────────────────────────────┐
│                    TESTING & VERIFICATION                       │
├───────────────────┬────────────────────────┬────────────────────┤
│   Unit & Auth     │  Atomic System Flow    │   Frontend Build   │
│   (Jest Suites)   │  (Integration Script)  │   (Vite Compiler)  │
│   10/10 PASS      │  13/13 PASS            │   0 ERRORS         │
└───────────────────┴────────────────────────┴────────────────────┘
```

---

## 2. Test Suites & Execution Commands

### A. Jest Unit & Route Test Suite
Tests authentication token generation, password validation, protected routes, registration duplicates, and session refresh.

- **Location**: `backend/backend/tests/auth.test.js`
- **Runner**: Jest + Supertest
- **Execution Command**:
```bash
cd c:\Users\pooji\Downloads\SIH-2026\SIH-2026\backend\backend
npm test
```
- **Test Cases (10/10 Passing)**:
  1. `GET /api/health` — 200 OK with database connection status.
  2. `POST /api/auth/register` — Successful registration with dual tokens.
  3. `POST /api/auth/register` — Rejection of duplicate email.
  4. `POST /api/auth/register` — Rejection of weak password (< 6 chars).
  5. `POST /api/auth/login` — Authentication on valid credentials.
  6. `POST /api/auth/login` — Rejection on invalid password.
  7. `GET /api/auth/me` — Profile retrieval with valid Bearer token.
  8. `GET /api/auth/me` — Rejection without token (401).
  9. `POST /api/auth/refresh` — Token renewal with valid refresh token.
  10. `POST /api/auth/refresh` — Rejection on missing refresh token.

---

### B. System Flow End-to-End Integration Suite
Executes real database operations against live models to verify multi-entity flows, atomic transactions, and business logic.

- **Location**: `backend/backend/tests/system_flow_verification.js`
- **Execution Command**:
```bash
cd c:\Users\pooji\Downloads\SIH-2026\SIH-2026\backend\backend
node tests/system_flow_verification.js
```
- **Test Scenarios (13/13 Passing)**:
  1. **Database Connectivity**: Validates live SQLite / PostgreSQL pool response.
  2. **Farmer & Consumer Registration**: Tests user creation and auto-linked `Farmer` record generation.
  3. **Password Reset Token Flow**: Generates reset token, executes reset, verifies login with new password.
  4. **Produce Listing & Stock**: Commits new produce with price and stock to `products` table.
  5. **Group Buying Lifecycle**: Creates pool, adds pledges, verifies transition to `TARGET_REACHED`.
  6. **Atomic Inventory Deduction**: Places order inside database transaction; verifies stock decrements from 100 kg to 75 kg.
  7. **Overselling Prevention**: Attempts to order 90 kg when only 75 kg remain; verifies rejection with `Insufficient stock available`.
  8. **Order Lifecycle Transition**: Moves order from `Placed` $\rightarrow$ `Delivered` and payment to `Paid`.
  9. **Delivery-Gated Review**: Submits farmer review on delivered order; prevents duplicate review.
  10. **AI Fair Price Prediction**: Computes econometric price recommendations with confidence score.
  11. **AI Demand Forecasting**: Calculates quarterly growth projection curve for agricultural planning.
  12. **Crop Quality Assessment**: Evaluates AGMARK grade and shelf life estimation.
  13. **Supply-Demand Matchmaker**: Matches B2B bulk demand with qualified local farmers.

---

### C. Frontend Production Build Verification
Verifies syntax correctness, JSX compliance, CSS bundling, and zero unresolved imports.

- **Location**: `sih26033-frontend`
- **Execution Command**:
```bash
cd c:\Users\pooji\Downloads\SIH-2026\SIH-2026\sih26033-frontend
npm run build
```
- **Result**: `✓ built in ~2.7s` with zero errors.
