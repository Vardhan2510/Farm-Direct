# 🌾 FarmDirect – AI-Powered Farmer-to-Buyer Marketplace

**Empowering Farmers. Connecting Buyers. Building a Smarter Agricultural Ecosystem.**

FarmDirect is an AI-powered digital marketplace designed to connect farmers directly with consumers and bulk buyers. It eliminates unnecessary intermediaries, promotes fair pricing, improves demand forecasting, and simplifies agricultural product distribution.

Developed as part of **Smart India Hackathon (SIH) 2026**.

## 🚀 Key Features

- **Fair Price Prediction:** AI-based price recommendations to help farmers receive fair market prices.
- **Demand Matching:** Connects farmers with buyers based on product availability, quantity, and location.
- **Group Selling:** Enables multiple farmers to combine their produce and sell in bulk.
- **Demand Forecasting:** Helps predict future demand and supports better agricultural planning.
- **Route Optimization:** Improves delivery efficiency through optimized transportation routes.
- **Order Tracking:** Allows buyers and farmers to monitor order progress.
- **Role-Based Access:** Separate dashboards and functionalities for different user roles.

## 👥 User Roles

- Farmers
- Consumers
- Bulk Buyers
- Delivery Partners
- Administrators

## 🛠️ Technology Stack

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Tailwind CSS
- Vite

### Backend
- Node.js
- Express.js
- REST APIs

### Database
- SQL Database

### Tools & Platforms
- Git and GitHub
- Visual Studio Code
- Google Maps integration

## 📂 Project Structure

```text
SIH2026/
│
├── backend/
│   └── backend/
│       ├── src/
│       │   ├── config/
│       │   ├── controllers/
│       │   ├── middleware/
│       │   ├── models/
│       │   ├── routes/
│       │   ├── services/
│       │   ├── utils/
│       │   └── server.js
│       ├── tests/
│       ├── package.json
│       └── README.md
│
├── docs/
│   ├── API.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE.md
│   └── TESTING.md
│
├── sih26033-frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
│
├── .gitignore
├── README.md
└── start-all.bat
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Vardhan2510/Farm-Direct.git
```

### 2. Navigate to the Project

```bash
cd Farm-Direct/SIH2026
```

### 3. Backend Setup

```bash
cd backend/backend
npm install
```

Configure your environment variables using the provided `.env.example` file.

Start the backend:

```bash
npm run dev
```

### 4. Frontend Setup

Open another terminal:

```bash
cd SIH2026/sih26033-frontend
npm install
npm run dev
```

Follow the terminal output to open the application in your browser.

## 🎯 Project Objectives

- Provide farmers with direct access to buyers.
- Reduce dependency on intermediaries.
- Improve agricultural price transparency.
- Enable collaborative bulk selling.
- Optimize agricultural supply chain operations.
- Support data-driven agricultural decisions.

## 🔮 Future Enhancements

- Advanced AI-powered crop and price prediction.
- Multilingual voice assistance for farmers.
- Real-time delivery tracking.
- Enhanced analytics and reporting.
- Integration with additional agricultural services.

## 🤝 Contributors

Developed by the FarmDirect project team as part of Smart India Hackathon 2026.

## 📜 License

This project is developed for educational and innovation purposes as part of SIH 2026.

---

**FarmDirect – Predict → Match → Aggregate → Optimize → Deliver.**

*Transforming Agriculture Through Technology.* 🌱
