# 🌾 Direct Farmer-Consumer Marketplace

A full-stack **Direct Farmer-Consumer Marketplace** developed for **Smart India Hackathon 2026 (SIH 2026)**.

The platform is designed to provide a digital marketplace where farmers can directly connect with consumers, manage agricultural produce, and handle product orders through a web-based application.

---

## 🚀 Project Overview

The **Direct Farmer-Consumer Marketplace** aims to reduce unnecessary intermediaries between farmers and consumers by providing a digital platform for direct interaction and purchasing.

The application consists of:

* 🌱 Farmer-side produce management
* 🛒 Consumer product browsing and cart management
* 📦 Order management
* 🔐 User registration and authentication
* 🤖 AI-based features
* 📊 User dashboards
* 🔗 Frontend and backend API integration

---

## 🏗️ Project Structure

```text
SIH2026/
│
├── backend/
│   └── backend/
│       ├── src/
│       ├── package.json
│       └── ...
│
├── sih26033-frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── docs/
│   └── Project documentation
│
└── README.md
```

---

## 🛠️ Technology Stack

### Frontend

* React.js
* JavaScript
* HTML5
* CSS3
* REST API integration

### Backend

* Node.js
* Express.js
* REST APIs
* SQL database

### Development Tools

* Visual Studio Code
* Git
* GitHub
* npm

---

## ✨ Key Features

### 🔐 Authentication

* User registration
* User login
* Authentication APIs
* User access management

### 🌾 Produce Management

Farmers can manage their agricultural produce through the platform.

* Add produce
* Manage product information
* View available products

### 🛍️ Marketplace

Consumers can:

* Browse available products
* View product information
* Add products to cart
* Manage cart items
* Place orders

### 📦 Orders

The platform provides functionality for managing customer orders and tracking order-related information.

### 📊 Dashboards

Different users can access relevant dashboard functionality for managing their activities on the platform.

### 🤖 AI Features

The project also includes AI-related functionality intended to support the marketplace and provide intelligent features.

---

## 🔄 Application Flow

```text
User
 │
 ▼
React Frontend
 │
 │ API Request
 ▼
Express.js Backend
 │
 ▼
SQL Database / AI Services
 │
 │ Response
 ▼
React Frontend
 │
 ▼
User
```

---

## ⚙️ Installation & Setup

### Prerequisites

Make sure the following are installed:

* Node.js
* npm
* Git
* Visual Studio Code

---

## 📥 Clone the Repository

```bash
git clone https://github.com/Rampujitha-123/SIH2026.git
```

Move into the project:

```bash
cd SIH2026
```

---

# 🔧 Backend Setup

Open a terminal and navigate to:

```bash
cd backend\backend
```

Install dependencies:

```bash
npm install
```

Check the available npm scripts:

```bash
npm run
```

Start the backend using the appropriate script from `package.json`.

For example:

```bash
npm start
```

or:

```bash
npm run dev
```

The backend API runs on the configured development port.

---

# 💻 Frontend Setup

Open a **new terminal**.

Navigate to:

```bash
cd sih26033-frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local development URL displayed in the terminal.

---

# 🔗 Frontend–Backend Integration

The frontend communicates with the backend through REST APIs.

```text
React Frontend
      │
      ▼
   API Request
      │
      ▼
Express Backend
      │
      ▼
SQL Database
      │
      ▼
   API Response
      │
      ▼
React Frontend
```

Before testing the frontend, make sure the backend server is running and the frontend API configuration points to the correct backend URL.

---

# 🧪 Testing

After starting both servers, test the major application flows:

* [ ] User registration
* [ ] User login
* [ ] Add produce
* [ ] View products
* [ ] Add products to cart
* [ ] Cart management
* [ ] Order functionality
* [ ] Dashboard functionality
* [ ] AI features
* [ ] Frontend–backend API communication

Open the browser developer tools using:

```text
F12 → Console
```

Check for:

* `Failed to fetch`
* `404` errors
* `500` errors
* CORS errors
* API connection errors

---

# 🌿 GitHub Collaboration Workflow

Team members should work using separate branches instead of directly modifying `main`.

### Create a branch

```bash
git checkout -b your-branch-name
```

### Check your branch

```bash
git branch
```

### Check changes

```bash
git status
```

### Add changes

```bash
git add .
```

### Commit

```bash
git commit -m "Describe your changes"
```

### Push

```bash
git push -u origin your-branch-name
```

After the first push:

```bash
git push
```

Create a Pull Request from your branch into:

```text
main
```

---

# 📌 Important Git Rules

* Do not work directly on `main`.
* Create a separate branch for your work.
* Pull the latest changes before starting new work.
* Use meaningful commit messages.
* Test your changes before creating a Pull Request.
* Review changed files before merging.
* Do not upload `.env`.
* Do not upload `node_modules`.
* Avoid editing the same files simultaneously.
* Resolve merge conflicts carefully.
* Do not force-push to `main`.

---

# 🔒 Environment Variables

Sensitive configuration values should be stored in a local `.env` file.

**Do not commit `.env` to GitHub.**

Use an example environment file such as:

```text
.env.example
```

to document the required configuration variables without exposing secret keys.

---

# 📚 Documentation

Project documentation is available in the:

```text
docs/
```

directory.

---

# 👥 Team

**Smart India Hackathon 2026**

Project: **Direct Farmer-Consumer Marketplace**

Repository:

```text
https://github.com/Rampujitha-123/SIH2026
```

---

## 📄 License

This project was developed as part of **Smart India Hackathon 2026**.

For educational and project-development purposes.
