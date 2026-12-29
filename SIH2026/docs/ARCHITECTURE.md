# FarmDirect — System Architecture

**Project**: FarmDirect  
**Tagline**: "Better prices for farmers. Lower prices for consumers."  

---

## 1. High-Level System Architecture

FarmDirect eliminates predatory middlemen by connecting farmers directly with individual consumers, grouped consumer communities, and commercial bulk buyers (restaurants, canteens, hostels).

```
                  ┌─────────────────────────┐
                  │      FARMER PORTAL      │
                  │   React 18 + Vite Web   │
                  └────────────┬────────────┘
                               │
                  ┌────────────▼────────────┐
                  │     CONSUMER PORTAL     │
                  │   Fresh Crop Market     │
                  └────────────┬────────────┘
                               │
                  ┌────────────▼────────────┐
                  │    BULK BUYER PORTAL    │
                  │    B2B Demands & Match  │
                  └────────────┬────────────┘
                               │
                         HTTPS / REST
                               │
                  ┌────────────▼────────────┐
                  │  Node.js + Express API  │
                  │     Security Gateway    │
                  │ Auth + Business Logic   │
                  └──────┬─────────┬────────┘
                         │         │
                ┌────────▼───┐ ┌──▼────────────────┐
                │ Relational │ │   AI Services     │
                │ Database   │ │ - Fair Price      │
                │ SQLite/PG  │ │ - Demand Forecast │
                └────────────┘ │ - Quality Grading │
                               └───────────────────┘
```

---

## 2. Core Subsystems

### A. API Gateway & Business Layer (Node.js & Express)
- **Authentication**: JWT access token (15m) + refresh token (7d) with Bcrypt hashing (salt rounds: 10).
- **Authorization**: Role-based access control (`FARMER`, `CONSUMER`, `BULK_BUYER`, `FACILITATOR`, `ADMIN`).
- **Inventory Engine**: Database transactions enforce atomic stock deductions during order placement.
- **Matchmaking Engine**: Multi-factor matching scoring algorithm based on crop compatibility, proximity, price competitiveness, farmer capacity, and verified rating.

### B. Relational Data Layer (Sequelize ORM)
- Source of truth for transactional data.
- **Entities**: Users, Farmers, Products, Orders, Demands, GroupOrders, GroupMembers, Reviews, Notifications.
- SQLite3 for zero-setup development and PostgreSQL (`pg`) for high-concurrency production deployments.

### C. Client Presentation Layer (React 18 + Vite + Tailwind CSS)
- Context Providers: `AuthContext`, `CartContext`.
- Role-scoped dashboards with visual identifiers at the top of the side navbar.
- Automatic JWT Bearer token attachment via Axios request interceptors.

### D. Algorithmic & AI Services
- **AI Fair Price Prediction**: Cost-plus econometric pipeline combining Mandi benchmarks, quality grading, logistics radius, and seasonal fluctuation.
- **Demand Forecasting**: Time-series seasonal projection curves with confidence intervals.
- **Crop Quality Assessment**: Automated grading (Grade A/B/C), freshness classification, and shelf-life estimation.
