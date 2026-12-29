# FarmDirect — Authentication Specification

**Project**: FarmDirect  
**Tagline**: "Better prices for farmers. Lower prices for consumers."

---

## 1. Overview & Security Architecture

FarmDirect implements an enterprise-grade, stateless JSON Web Token (JWT) authentication flow backed by bcrypt password hashing. Client requests are authenticated via the standard `Authorization: Bearer <token>` HTTP header.

```
  +------------------+          POST /api/auth/login          +--------------------+
  |                  | -------------------------------------> |                    |
  |                  |    { email, password }                 |  FarmDirect API    |
  |                  |                                        |  (Express + JWT)   |
  |  React Frontend  | <------------------------------------- |                    |
  |                  |    { accessToken, refreshToken, user } +--------------------+
  |                  |
  |                  |          GET /api/orders (Protected)
  |                  |   Header: Authorization: Bearer <token>
  |                  | -------------------------------------> [authMiddleware]
  +------------------+                                        Validates JWT Signature
                                                              Injects req.user
```

---

## 2. Password Hashing & Secret Management

- **Algorithm**: `bcryptjs`
- **Salt Rounds**: 10
- **Password Minimum Length**: 6 characters
- **Token Secrets**:
  - `JWT_ACCESS_SECRET` (falls back to configured secret in development)
  - `JWT_REFRESH_SECRET` (falls back to configured secret in development)
- **Token Expirations**:
  - **Access Token**: 15 minutes (`15m`) — short-lived to minimize replay window
  - **Refresh Token**: 7 days (`7d`) — persistent session renewal

---

## 3. Supported User Roles

During registration, users specify their initial platform role:

| Role Name | Normalized Key | Primary Function |
|:---|:---|:---|
| `FARMER` | `FARMER` | Listing crops, accepting buyer orders, tracking harvest pickup & bank earnings. Automatically initializes a linked `Farmer` profile record. |
| `CONSUMER` | `CONSUMER` | Browsing farm marketplace, placing direct retail orders, joining 1km neighborhood pools. |
| `BULK_BUYER` | `BULK_BUYER` | Posting commercial institutional requirements (50kg+ to tonnes), matching with farmers, negotiating contracts. |
| `FACILITATOR` | `FACILITATOR` | Operating local rural aggregation points, managing collection crates, handling logistics routes. |
| `ADMIN` | `ADMIN` | System supervision, farmer land verification, cross-regional analytics. |

---

## 4. API Authentication Endpoints

### A. User Registration
- **Endpoint**: `POST /api/auth/register`
- **Access**: Public
- **Request Body**:
```json
{
  "name": "Kisan Ramesh",
  "email": "ramesh@farmdirect.in",
  "password": "SecurePassword123!",
  "role": "FARMER",
  "phone": "+91 9876543210",
  "location": "Undi, West Godavari"
}
```
- **Response**: `201 Created`
```json
{
  "success": true,
  "statusCode": 201,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "5e0e48e4-159c-48a8-b80b-cb5eabdb09d6",
      "name": "Kisan Ramesh",
      "email": "ramesh@farmdirect.in",
      "role": "FARMER",
      "phone": "+91 9876543210",
      "location": "Undi, West Godavari"
    },
    "tokens": {
      "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
      "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
    }
  }
}
```

### B. User Login
- **Endpoint**: `POST /api/auth/login`
- **Access**: Public
- **Request Body**:
```json
{
  "email": "ramesh@farmdirect.in",
  "password": "SecurePassword123!"
}
```
- **Response**: `200 OK` (returns user profile + dual tokens)

### C. Current Session Profile
- **Endpoint**: `GET /api/auth/me`
- **Access**: Authenticated (`Bearer <accessToken>`)
- **Response**: `200 OK` with sanitized user object (password excluded).

### D. Token Renewal
- **Endpoint**: `POST /api/auth/refresh`
- **Access**: Public (requires valid refreshToken)
- **Request Body**:
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
}
```
- **Response**: `200 OK` with fresh `accessToken` and renewed `refreshToken`.

### E. Password Reset Workflow
To prevent account lockout and ensure secure recovery:
1. **Request Reset Token**:
   - `POST /api/auth/forgot-password`
   - Body: `{ "email": "ramesh@farmdirect.in" }`
   - Returns a cryptographically secure, time-limited reset token (`resetToken`, valid for 1 hour).
2. **Execute Reset**:
   - `POST /api/auth/reset-password`
   - Body: `{ "token": "<resetToken>", "newPassword": "BrandNewPassword123!" }`
   - Validates token validity, hashes new password with bcrypt, clears reset token, and saves user.

---

## 5. Client-Side Authentication Handling

- **Storage**: Frontend stores `farmdirect_token` and `farmdirect_user` in browser `localStorage`.
- **Axios Request Interceptor**: In `src/services/api.js`, every outgoing HTTP request automatically reads `localStorage.getItem('farmdirect_token')` and appends the `Authorization: Bearer <token>` header.
- **Auto-Logout on 401**: If an API returns `401 Unauthorized`, the client clears stored credentials and redirects to `/auth/login`.
