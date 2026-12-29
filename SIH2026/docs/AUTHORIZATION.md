# FarmDirect — Authorization & RBAC Specification

**Project**: FarmDirect  
**Tagline**: "Better prices for farmers. Lower prices for consumers."

---

## 1. Role-Based Access Control (RBAC) Architecture

FarmDirect implements zero-trust backend authorization. The server **never trusts client-supplied user IDs or roles**. Instead, all identity attributes are decoded from verified JWT claims in `authMiddleware.js`.

```
  HTTP Request ────> [authenticate] ────> Validates JWT, sets req.user
                            │
                            ▼
                     [authorize(...roles)] ────> Checks req.user.role against allowed list
                            │
                            ├── Match ───> Passes control to Controller
                            └── Mismatch ─> Rejects with 403 Forbidden
```

---

## 2. Platform Roles & Permission Matrix

| Resource / Endpoint | Method | Public | Farmer | Consumer | Bulk Buyer | Facilitator | Admin |
|:---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| `/api/auth/register`, `login`, `refresh` | POST | :white_check_mark: | :white_check_mark: | :white_check_mark: | :white_check_mark: | :white_check_mark: | :white_check_mark: |
| `/api/auth/me` | GET | :x: | :white_check_mark: | :white_check_mark: | :white_check_mark: | :white_check_mark: | :white_check_mark: |
| `/api/products` (browse listings) | GET | :white_check_mark: | :white_check_mark: | :white_check_mark: | :white_check_mark: | :white_check_mark: | :white_check_mark: |
| `/api/products` (create new produce) | POST | :x: | :white_check_mark: | :x: | :x: | :x: | :white_check_mark: |
| `/api/products/:id` (update produce) | PUT | :x: | :white_check_mark: (Owner) | :x: | :x: | :x: | :white_check_mark: |
| `/api/orders` (place order) | POST | :x: | :x: | :white_check_mark: | :white_check_mark: | :x: | :white_check_mark: |
| `/api/orders` (view user orders) | GET | :x: | :white_check_mark: (Farmer) | :white_check_mark: (Buyer) | :white_check_mark: (Bulk) | :white_check_mark: | :white_check_mark: |
| `/api/orders/:id/status` (update lifecycle) | PATCH | :x: | :white_check_mark: (Accept/Harvest) | :x: | :x: | :white_check_mark: (Transit) | :white_check_mark: |
| `/api/demands` (post B2B demand) | POST | :x: | :x: | :x: | :white_check_mark: | :x: | :white_check_mark: |
| `/api/demands` (view demands) | GET | :x: | :white_check_mark: | :x: | :white_check_mark: | :white_check_mark: | :white_check_mark: |
| `/api/matches` (matchmaking engine) | GET | :x: | :white_check_mark: | :x: | :white_check_mark: | :white_check_mark: | :white_check_mark: |
| `/api/groups` (view 1km pools) | GET | :white_check_mark: | :white_check_mark: | :white_check_mark: | :white_check_mark: | :white_check_mark: | :white_check_mark: |
| `/api/groups` (create pool) | POST | :x: | :x: | :white_check_mark: | :x: | :white_check_mark: | :white_check_mark: |
| `/api/groups/:id/join` (pledge qty) | POST | :x: | :x: | :white_check_mark: | :x: | :x: | :white_check_mark: |
| `/api/reviews` (post review) | POST | :x: | :x: | :white_check_mark: (Delivered) | :white_check_mark: (Delivered) | :x: | :white_check_mark: |
| `/api/admin/farmers/:id/verify` | PATCH | :x: | :x: | :x: | :x: | :x: | :white_check_mark: |
| `/api/ai/*` (price, forecast, quality) | * | :x: | :white_check_mark: | :white_check_mark: | :white_check_mark: | :white_check_mark: | :white_check_mark: |

---

## 3. Middleware Implementation Details

### `authenticate`
Extracts JWT from the `Authorization: Bearer <token>` header, verifies token validity using `JWT_ACCESS_SECRET`, queries the `User` database record, and attaches `req.user = user`. Rejects unauthenticated requests with `401 Unauthorized`.

### `authorize(...allowedRoles)`
Inspects `req.user.role`. Normalizes role names (case-insensitive, strips dashes/underscores) and verifies that `req.user.role` is included in `allowedRoles`. Rejects unauthorized roles with:
```json
{
  "success": false,
  "statusCode": 403,
  "message": "Forbidden: You do not have permission to access this resource"
}
```

### `optionalAuthenticate`
Used on endpoints like `GET /api/products` that are viewable by guests, but provide contextual distance and farmer preferences when a user is signed in.

---

## 4. Resource-Level Ownership Rules

Beyond role checks, several sensitive operations enforce record ownership:
1. **Produce Updates**: A farmer can only edit or delete produce records where `product.farmerId == req.user.farmerId`.
2. **Order History**:
   - Farmers can only view orders containing crops they supply (`farmerId`).
   - Consumers and Bulk Buyers can only view orders they placed (`buyerId`).
3. **Rating & Reviews**:
   - A buyer can only review a farmer if they have an order in `Delivered` status with that specific farmer.
   - Duplicate reviews on the same order are rejected.
