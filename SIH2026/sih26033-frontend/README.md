# 🌿 FarmDirect - Direct Farmer-Consumer Marketplace

> **SIH 2026 - Problem Statement 26033**
> Connecting Farmers Directly to Households • Fair Prices • Fresh Produce • Smarter Logistics

A production-grade interactive frontend prototype built with **React + Vite + Tailwind CSS** demonstrating the complete FarmDirect marketplace flow — from farmer produce listing to consumer purchase, AI-powered price recommendations, smart demand-supply aggregation, and optimized delivery logistics.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ (tested with v24.12.0)
- **npm** v9+ (tested with v11.13.0)

### Installation

```bash
# Clone / navigate to the project
cd sih26033-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at **http://localhost:5173/**

### Production Build

```bash
npm run build
npm run preview   # Preview the production build
```

---

## 🔑 Demo Credentials

| Role | Email | Password | Dashboard |
|------|-------|----------|-----------|
| **Farmer** | `ravi@farm.in` | `demo123` | `/farmer/dashboard` |
| **Consumer** | `priya@farm.in` | `demo123` | `/home` |
| **Bulk Buyer** | `freshmart@farm.in` | `demo123` | `/bulk/dashboard` |
| **Admin** | `admin@farm.in` | `demo123` | `/admin/dashboard` |
| **Facilitator** | `officer@farm.in` | `demo123` | `/facilitator/dashboard` |

> 💡 Click any demo account card on the login page to auto-fill credentials.

---

## 🎮 SIH Demo Flow (Step-by-Step)

### Step 1: Farmer Voice Listing
1. Login as **Farmer** (ravi@farm.in / demo123)
2. Click **"🎙️ Sell Using Voice"** tile on dashboard
3. Press the large microphone button → simulates voice recognition
4. Transcript appears: *"I have 50 kg tomatoes at ₹25/kg"*
5. Fields auto-populate: Product=Tomato, Qty=50kg, Price=₹25
6. Click **"Confirm & Fill Form"**
7. View **🤖 AI Price Recommendation** card (Market avg ₹24, Suggested ₹25, High demand in Bhimavaram)
8. Click **"List Produce"** to save

### Step 2: Bulk Buyer Matching
1. Logout → Login as **Bulk Buyer** (freshmart@farm.in / demo123)
2. Click **"Post Requirement"**
3. Fill: Product=Tomato, Qty=100kg, Max Price=₹27/kg, Required By=2026-09-10
4. Click **"Find Matching Farmers"**
5. View Ravi Kumar with **94% match** and breakdown:
   - Crop Match: 100% ✅
   - Price: Within budget (₹24 vs max ₹27) ✅
   - Distance: 6 km ✅
   - Available Qty: 50 kg / 100 kg needed ⚠️

### Step 3: Consumer Purchase
1. Logout → Login as **Consumer** (priya@farm.in / demo123)
2. Browse products → Select Ravi's Tomatoes
3. View **Price Transparency** breakdown (Farmer 80%, Transport 10%, Packaging 5%, Platform 5%)
4. Add 5 kg to cart → Checkout → Place Order
5. View **Order Tracking** timeline with 7 visual statuses

### Step 4: Demand Aggregation
1. Login as **Admin** (admin@farm.in / demo123)
2. Navigate to **"Demand Aggregation"** from sidebar
3. See interactive demo: toggle consumer orders and bulk demands on/off
4. Watch real-time aggregation recalculate totals
5. View supply matching: 6 nearby Godavari farmers fulfilling combined demand

### Step 5: Delivery Aggregation
1. Navigate to **"Delivery Aggregation"** from sidebar
2. View the visual flow: Farmers → Collection Hub → Consumer Clusters
3. Compare: Individual (₹840, 84km) vs Grouped delivery (₹245, 28km)
4. See **71% cost savings** and environmental impact

### Step 6: Admin Analytics
1. Navigate to **"Dashboard"** or **"Analytics"** from sidebar
2. View system KPIs, charts, and operational metrics

---

## 🏗️ Architecture

### Tech Stack
| Technology | Purpose |
|------------|---------|
| React 19 + JSX | UI framework |
| Vite 8 | Build tool + dev server |
| Tailwind CSS 3 | Utility-first styling |
| React Router 6 | Client-side routing |
| Axios | HTTP client (configured for future backend) |
| Recharts | Data visualization |
| Heroicons | Icon system |

### Project Structure
```
src/
├── assets/                      # Static assets
├── components/
│   ├── common/                  # 12 reusable components
│   │   ├── Button.jsx           # Primary/Secondary/Ghost/Danger variants
│   │   ├── Card.jsx             # Flexible card with header/footer
│   │   ├── Modal.jsx            # Portal-based modal with ESC/overlay close
│   │   ├── Toast.jsx            # Context-based toast notifications
│   │   ├── LoadingSpinner.jsx   # SVG spinner with text
│   │   ├── StatusBadge.jsx      # Color-coded status pills
│   │   ├── EmptyState.jsx       # Empty data placeholder
│   │   ├── SearchBar.jsx        # Debounced search input
│   │   ├── FilterBar.jsx        # Multi-filter dropdown bar
│   │   ├── LocationSelector.jsx # Village + radius selector
│   │   ├── Navbar.jsx           # Top navigation with auth state
│   │   └── Sidebar.jsx          # Collapsible sidebar navigation
│   ├── farmer/
│   │   ├── VoiceInput.jsx       # Voice recognition simulation
│   │   └── PriceRecommendationCard.jsx  # AI price insights
│   └── bulkBuyer/
├── context/
│   ├── AuthContext.jsx          # Authentication state + localStorage
│   └── CartContext.jsx          # Cart with grouped delivery calculations
├── data/                        # Mock data (Indian names, INR, AP locations)
│   ├── mockFarmers.js           # 8 farmers across West Godavari
│   ├── mockProducts.js          # 18 products + 6 categories
│   ├── mockDemands.js           # 10 institutional demands
│   ├── mockOrders.js            # 10 orders across all statuses
│   ├── mockPredictions.js       # AI price + demand predictions
│   └── mockUsers.js             # Demo login accounts
├── hooks/
│   └── useLocalStorage.js       # Persistent localStorage hook
├── layouts/                     # Role-based layout shells
│   ├── PublicLayout.jsx
│   ├── FarmerLayout.jsx         # Sidebar + mobile hamburger
│   ├── ConsumerLayout.jsx       # Top nav + bottom mobile nav
│   ├── BulkBuyerLayout.jsx
│   └── AdminLayout.jsx
├── pages/
│   ├── landing/LandingPage.jsx  # Public homepage
│   ├── auth/                    # Login + Register
│   ├── farmer/                  # 7 farmer pages
│   ├── consumer/                # 6 consumer pages
│   ├── bulkBuyer/               # 3 bulk buyer pages
│   ├── aggregation/             # Demand + Delivery aggregation
│   ├── facilitator/             # Field operations dashboard
│   └── admin/                   # 3 admin pages
├── services/
│   └── api.js                   # Axios wrapper with mutable mock store
├── utils/
│   ├── helpers.js               # Currency/date/distance formatters
│   └── i18n.js                  # Localization-ready text strings
├── App.jsx                      # Router with protected routes
└── main.jsx                     # Entry point with providers
```

### API Service Layer
`services/api.js` exports async functions that currently return mock data with simulated 400-800ms network latency. Each function is designed to be swapped with real Axios calls to a FastAPI backend:

```javascript
// Current (mock):
export const getProducts = async (filters) => {
  await delay();
  // ...filter mock data...
  return { success: true, data: filteredProducts };
};

// Future (real backend):
export const getProducts = async (filters) => {
  const response = await apiClient.get('/products', { params: filters });
  return response.data;
};
```

---

## 🎨 Design Decisions

1. **Agricultural Color Palette**: Earth greens (farm-600), warm ambers, natural neutrals — no bright neon or corporate blue.
2. **Farmer UX Priority**: Large touch targets (min 80px), big text, emoji icons, voice-first approach.
3. **Transparent Pricing**: Every product shows farmer's 80% share vs transport/platform fees.
4. **Grouped Delivery**: Cart automatically calculates savings from aggregated logistics.
5. **Interactive Demo Mode**: Aggregation pages allow toggling orders to show real-time recalculation.
6. **All Indian Context**: Names, villages (Bhimavaram, Palakollu, Tanuku), products (Tomato, Rice, Mango), currency (₹).

---

## 📐 Mock Data Overview

| Dataset | Records | Key Fields |
|---------|---------|------------|
| Farmers | 8 | Name, village, rating, verified, produce catalog |
| Products | 18 | Name, price/kg, available qty, farmer, distance, harvest date |
| Demands | 10 | Product, qty, max price, buyer type, location, status |
| Orders | 10 | Items, total, status (all 7 lifecycle statuses), timeline |
| Predictions | 10 crops | Current/predicted price, trend sparkline, demand forecast |
| Users | 8 | All 5 roles with demo123 password |

---

## 🔧 Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:8000/api` | Backend API base URL |
| `VITE_APP_NAME` | `FarmDirect` | Application name |
| `VITE_DEFAULT_LOCATION` | `Bhimavaram` | Default demo location |
| `VITE_DEFAULT_STATE` | `Andhra Pradesh` | Default state |

---

## 📱 Responsive Design

- **Mobile (< 640px)**: Single column, bottom navigation (consumer), hamburger sidebar (farmer/admin)
- **Tablet (640-1024px)**: 2-column grids, collapsible sidebar
- **Desktop (> 1024px)**: Full sidebar, 3-4 column product grids, side-by-side layouts

---

## 📄 License

Built for SIH 2026 - Problem Statement 26033. Educational/demonstration purposes.
