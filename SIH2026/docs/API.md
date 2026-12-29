# FarmDirect — REST API Reference

Base URL: `http://localhost:5000/api`

---

## 1. System & Health

### `GET /health`
Returns backend application uptime and database connectivity status.

---

## 2. Authentication & Authorization (`/auth`)

### `POST /auth/register`
- **Body**: `{ name, email, password, role, phone, location, acres }`
- **Response**: `{ user, tokens: { accessToken, refreshToken } }`
- **Behavior**: If role is `FARMER`, atomically creates the corresponding `Farmer` profile.

### `POST /auth/login`
- **Body**: `{ email, password }`
- **Response**: `{ user, tokens: { accessToken, refreshToken } }`

### `GET /auth/me`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: Authenticated user profile and role details.

### `POST /auth/refresh`
- **Body**: `{ refreshToken }`
- **Response**: `{ accessToken, refreshToken }`

### `POST /auth/forgot-password`
- **Body**: `{ email }`
- **Response**: `{ message, resetToken }`

### `POST /auth/reset-password`
- **Body**: `{ token, newPassword }`
- **Response**: `{ message }`

---

## 3. Products & Produce (`/products`)

### `GET /products`
- **Query**: `farmerId`, `category`, `search`, `minPrice`, `maxPrice`, `sortBy`
- **Response**: Array of product listings with associated farmer details.

### `GET /products/:id`
- **Response**: Single product with farmer contact and location.

### `POST /products`
- **Headers**: `Authorization: Bearer <token>` (Role: `FARMER`, `ADMIN`)
- **Body**: `{ name, category, price, unit, stockQuantity, location, description }`

### `PUT /products/:id` / `DELETE /products/:id`
- **Headers**: `Authorization: Bearer <token>` (Owner Farmer or `ADMIN`)

---

## 4. Orders (`/orders`)

### `GET /orders`
- **Headers**: `Authorization: Bearer <token>`
- **Query**: `userId`, `farmerId`, `buyerPhone`, `type`

### `POST /orders`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: `{ productId, quantity, totalAmount, deliveryAddress, deliverySlot, paymentMethod }`
- **Behavior**: Executes inside a database transaction with atomic stock deduction and overselling protection.

### `PATCH /orders/:id/status`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: `{ status, paymentStatus }`
- **Transitions**: `Placed` -> `Confirmed` -> `Preparing` -> `Ready` -> `Out for Delivery` -> `Delivered`.

---

## 5. Demands & Procurement (`/demands`)

### `GET /demands`
- **Query**: `userId`, `status`

### `POST /demands`
- **Body**: `{ product, qtyKg, minPricePerKg, maxPricePerKg, priceRange, buyerType, buyerLocation }`

---

## 6. Group Buying (`/groups`)

### `GET /groups`
- **Response**: Active collaborative group pools with member counts and target progress.

### `POST /groups`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: `{ cropName, targetQty, initialQty, basePrice, targetPrice, deliveryHub }`

### `POST /groups/:id/join`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: `{ quantity, deliveryAddress }`
- **Behavior**: Atomically adds member pledge and flips status to `TARGET_REACHED` when target is fulfilled.

---

## 7. Matchmaking Engine (`/matches`)

### `GET /matches`
- **Query**: `crop`, `quantity`, `maxPrice`, `location`, `minScore`
- **Response**: Ranked farmer list with distance (km), price compatibility, capacity, and overall match score (%).

---

## 8. Reviews & Ratings (`/reviews`)

### `GET /reviews`
- **Query**: `farmerId`

### `POST /reviews`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: `{ orderId, farmerId, rating, comment }`
- **Behavior**: Gated by delivery verification; updates the farmer's average rating in the database.

---

## 9. AI Services (`/ai`)

### `POST /ai/price-prediction`
- **Body**: `{ crop, quantity, quality, location, currentMandiPrice }`
- **Response**: Recommended farmer price, consumer direct price, traditional retail comparison, confidence score, and economic breakdown.

### `GET /ai/demand-forecast`
- **Query**: `crop`, `location`, `months`

### `POST /ai/quality-analysis`
- **Body**: `{ crop, imageUrl, freshnessDays, defectsCount }`

---

## 10. Notifications (`/notifications`)

### `GET /notifications`
- **Headers**: `Authorization: Bearer <token>`

### `PATCH /notifications/:id/read`
- **Headers**: `Authorization: Bearer <token>`
