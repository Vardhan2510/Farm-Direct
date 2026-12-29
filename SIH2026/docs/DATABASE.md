# FarmDirect — Database Architecture & Schema

**Database Dialect**: SQLite3 (Development) / PostgreSQL (Production)  
**ORM**: Sequelize v6.37  

---

## 1. Relational Entity-Relationship Model

```mermaid
erDiagram
    USERS ||--o| FARMERS : "has profile"
    USERS ||--o{ ORDERS : "places"
    USERS ||--o{ DEMANDS : "creates"
    USERS ||--o{ GROUP_MEMBERS : "pledges"
    USERS ||--o{ NOTIFICATIONS : "receives"
    FARMERS ||--o{ PRODUCTS : "produces"
    FARMERS ||--o{ ORDERS : "fulfills"
    FARMERS ||--o{ REVIEWS : "rated by"
    PRODUCTS ||--o{ ORDERS : "ordered in"
    GROUP_ORDERS ||--o{ GROUP_MEMBERS : "contains"
```

---

## 2. Table Schemas

### `users`
- `id`: UUID (Primary Key)
- `name`: VARCHAR(100) (NOT NULL)
- `email`: VARCHAR(255) (UNIQUE, NOT NULL)
- `phone`: VARCHAR(20)
- `password`: VARCHAR(255) (Bcrypt hashed)
- `role`: VARCHAR(20) (`FARMER`, `CONSUMER`, `BULK_BUYER`, `FACILITATOR`, `ADMIN`)
- `refresh_token`: TEXT
- `is_active`: BOOLEAN (Default: true)
- `is_verified`: BOOLEAN (Default: false)
- `location`: VARCHAR(255)
- `created_at`, `updated_at`: TIMESTAMP

### `farmers`
- `id`: UUID (Primary Key)
- `user_id`: UUID (FK -> `users.id`, CASCADE)
- `name`: VARCHAR(100)
- `location`, `state`, `district`, `phone`: VARCHAR
- `experience_years`: INT
- `farm_size`: VARCHAR(50)
- `crops`: VARCHAR(255)
- `rating`: FLOAT (Default: 5.0)
- `is_verified`: BOOLEAN

### `products`
- `id`: UUID (Primary Key)
- `farmer_id`: UUID (FK -> `farmers.id`, CASCADE)
- `name`: VARCHAR(150) (NOT NULL)
- `category`: VARCHAR(50) (Default: 'Vegetables')
- `price`: FLOAT (NOT NULL)
- `unit`: VARCHAR(20) (Default: 'kg')
- `stock_quantity`: INT (Default: 100)
- `location`, `image_url`, `description`: TEXT
- `is_organic`: BOOLEAN (Default: true)

### `orders`
- `id`: UUID (Primary Key)
- `user_id`: UUID (FK -> `users.id`, CASCADE)
- `product_id`: UUID (FK -> `products.id`, RESTRICT)
- `farmer_id`: UUID (FK -> `farmers.id`, SET NULL)
- `buyer_name`, `buyer_phone`: VARCHAR
- `items`: TEXT (JSON string)
- `quantity`: INT (NOT NULL)
- `total_price`: FLOAT (NOT NULL)
- `status`: VARCHAR(30) (`Placed`, `Confirmed`, `Preparing`, `Ready`, `Out for Delivery`, `Delivered`, `Cancelled`)
- `delivery_address`: TEXT
- `delivery_slot`: VARCHAR(100)
- `collection_point`: VARCHAR(150)
- `payment_method`: VARCHAR(50) (Default: 'COD')
- `payment_status`: VARCHAR(30) (Default: 'Pending')

### `demands`
- `id`: UUID (Primary Key)
- `user_id`: UUID (FK -> `users.id`, CASCADE)
- `product`: VARCHAR(150)
- `qty_kg`: FLOAT
- `min_price_per_kg`, `max_price_per_kg`: FLOAT
- `price_range`: VARCHAR(50)
- `buyer_type`: VARCHAR(50)
- `buyer_name`, `buyer_contact`, `buyer_location`: VARCHAR
- `required_by`: VARCHAR(50)
- `status`: VARCHAR(30) (`Active`, `Matched`, `Fulfilled`)

### `group_orders`
- `id`: UUID (Primary Key)
- `farmer_id`: UUID (FK -> `farmers.id`, nullable)
- `creator_user_id`: UUID (FK -> `users.id`, nullable)
- `crop_name`: VARCHAR(150)
- `target_qty`: FLOAT (NOT NULL)
- `current_qty`: FLOAT (Default: 0)
- `base_price`, `target_price`: FLOAT (NOT NULL)
- `delivery_hub`: VARCHAR(255)
- `status`: VARCHAR(30) (`OPEN`, `TARGET_REACHED`, `ORDERED`, `FULFILLED`)

### `group_members`
- `id`: UUID (Primary Key)
- `group_order_id`: UUID (FK -> `group_orders.id`, CASCADE)
- `userId`: UUID (FK -> `users.id`, CASCADE)
- `quantity`: FLOAT (NOT NULL)
- `pledged_price`: FLOAT (NOT NULL)
- `delivery_address`: TEXT
- `status`: VARCHAR(30) (Default: 'JOINED')

### `reviews`
- `id`: UUID (Primary Key)
- `order_id`: UUID (FK -> `orders.id`, UNIQUE)
- `farmer_id`: UUID (FK -> `farmers.id`, CASCADE)
- `user_id`: UUID (FK -> `users.id`, CASCADE)
- `rating`: INT (1 to 5)
- `comment`: TEXT

### `notifications`
- `id`: UUID (Primary Key)
- `user_id`: UUID (FK -> `users.id`, CASCADE)
- `title`: VARCHAR(200)
- `message`: TEXT
- `type`: VARCHAR(50)
- `is_read`: BOOLEAN (Default: false)
- `link`: VARCHAR(255)

---

## 3. Atomic Transactional Integrity

Order creation guarantees atomic synchronization between inventory and financial records via `sequelize.transaction()`:
1. Locks the product record in the database.
2. Assesses stock availability: `product.stockQuantity >= order.quantity`.
3. Deducts stock quantity atomically.
4. Inserts the order record.
5. Emits an initial order notification.
6. Commits the transaction. If any step fails, the entire transaction is rolled back with zero inventory corruption.
