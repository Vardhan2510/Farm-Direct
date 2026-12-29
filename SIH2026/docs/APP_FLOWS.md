# FarmDirect — End-to-End Application Workflows

**Project**: FarmDirect  
**Tagline**: "Better prices for farmers. Lower prices for consumers."

---

## 1. Primary Workflows

FarmDirect supports five synchronized user flows:
1. **Farmer Lifecycle**: Onboarding, produce listing, order acceptance, harvest collection, and earnings passbook.
2. **Consumer Direct Retail Flow**: Fresh marketplace browsing, transparent price inspection, cart & checkout, live order tracking, and delivery-gated rating.
3. **Consumer 1km Neighborhood Pooled Buying**: Aggregating neighborhood demand to unlock wholesale rates with central hub delivery.
4. **Commercial Bulk Buyer Flow**: Institutional requirement posting (50kg+ to tonnes), algorithmic farmer matching, order contract placement.
5. **Admin Supervision & Analytics**: Land & credential verification, system analytics, demand & route aggregation.

---

## 2. Farmer Lifecycle Workflow

```
[Register/Login] ───> [Add Produce] ───> [AI Price Guidance] ───> [Listing Published]
                            │
                            ▼
[Receive Order Alert] ───> [Accept Order] ───> [Crate for Pickup] ───> [Delivered & Paid] ───> [Bank Payout]
```

1. **Registration & Profile Creation**:
   - Farmer registers with name, phone, email, and village/district (e.g., Undi, West Godavari).
   - System automatically generates a linked `Farmer` profile in the database with 0 earnings and 0 orders.
2. **Adding Produce**:
   - Farmer specifies crop name, category, available stock quantity (kg), and asking price (₹/kg).
   - The AI Price Recommendation card provides instant mandi benchmarks and suggested gate prices.
   - Farm produce is committed directly to the `products` table in the database.
3. **Order Fulfillment**:
   - Farmer receives an instant notification when an order is placed.
   - Farmer transitions order status: `Placed` $\rightarrow$ `Confirmed` $\rightarrow$ `In Transit` $\rightarrow$ `Delivered`.
   - On delivery, the order status changes to `Delivered`, and payment status flips to `Paid`.
4. **Earnings Passbook**:
   - Real earnings are aggregated dynamically from delivered and paid orders.
   - New farmers start cleanly at ₹0 until their first successful harvest delivery.

---

## 3. Consumer Direct Retail Flow

```
[Browse Fresh Marketplace] ───> [Inspect Produce Details] ───> [Add to Cart]
                                          │
                                          ▼
[Place Order (Atomic Stock Check)] ───> [Order Placed] ───> [Live Status Tracker] ───> [Review Farmer]
```

1. **Marketplace Discovery**:
   - Consumer browses real-time produce listings with distance calculation from local farmers.
   - Filters by category, organic status, and distance.
2. **Transparent Price Inspection**:
   - Every product displays a transparent 4-part breakdown:
     - 80% Farmer Direct Share
     - 10% Transit & Cold Logistics
     - 5% Eco-Packaging
     - 5% Platform Operations & QA
3. **Atomic Checkout**:
   - Order creation executes inside a managed database transaction (`sequelize.transaction()`).
   - The database locks the product row (`lock: true`), validates stock, and decrements available inventory atomically.
   - Overselling is strictly prevented even under concurrent clicks.
4. **Delivery & Review Submission**:
   - Consumer tracks stages: `Order Placed` $\rightarrow$ `Confirmed` $\rightarrow$ `Out for Delivery` $\rightarrow$ `Delivered`.
   - Only after receiving delivery can the consumer rate and review the farmer (1–5 stars with comments). Duplicate reviews on the same order are blocked.

---

## 4. Consumer 1km Neighborhood Pooled Buying (Group Buying)

```
[Open Community Pools] ───> [View Active 1km Pools] ───> [Pledge Desired Qty]
                                      │
                                      ▼
[Target Qty Reached] ───> [Farmer Harvests Wholesale Batch] ───> [Delivered to Central 1km Hub]
```

1. **Problem Solved**:
   - Individual households typically buy small quantities (2–5 kg), which makes farm-gate freight expensive.
2. **Solution**:
   - Consumers within a 1km radius join a collective pool for staples (Tomatoes, Onions, Potatoes, Rice).
   - When cumulative pledges meet the target (e.g., 100 kg), status transitions to `TARGET_REACHED`.
   - The farmer ships the entire batch in bulk to a designated neighborhood hub (e.g., "Bhimavaram Mavullamma Temple Community Hub").
   - Participating consumers pick up fresh crates at direct wholesale prices with zero middleman markup.

---

## 5. Commercial Bulk Buyer Flow

```
[Post B2B Requirement] ───> [Algorithmic Matching] ───> [Review Matched Farmers] ───> [Direct Order]
```

1. **Demand Creation**:
   - Bulk buyers (Hotels, Hostels, Supermarkets, Restaurants) post large requirements (e.g., 300 kg Potatoes, max price ₹25/kg).
   - Demand record is stored in the `demands` database table.
2. **Algorithmic Matchmaking**:
   - The system executes multi-factor scoring matching the requirement against active local farmers.
   - Farmers are ranked by crop fit, distance, price competitiveness, and rating.
3. **Fulfillment**:
   - Bulk buyer reviews top matches and places an order directly with the farmer.

---

## 6. Admin & Facilitator Workflows

1. **Farmer Land & Document Verification**:
   - Admin reviews submitted farmer credentials and updates verification status (`is_verified = true`).
2. **Demand Aggregation & Route Optimization**:
   - Facilitators view cluster-level demand across neighborhoods and plan consolidated pickup and drop-off routes.
