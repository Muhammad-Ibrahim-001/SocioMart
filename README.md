# 🛒 SocioMart
> **Empowering Communities through Local Commerce.**

SocioMart is a premium, multi-tenant digital marketplace designed exclusively for residential housing societies. It bridges the gap between residents and local vendors (groceries, bakeries, services) within a secure, society-governed ecosystem.

![Node.js](https://img.shields.io/badge/Backend-Node.js-339933?style=flat-square&logo=node.js)
![React](https://img.shields.io/badge/Frontend-React-61DAFB?style=flat-square&logo=react)
![MSSQL](https://img.shields.io/badge/Database-MSSQL-CC2927?style=flat-square&logo=microsoft-sql-server)
![Tailwind](https://img.shields.io/badge/Styling-Tailwind_CSS_v4-06B6D4?style=flat-square&logo=tailwind-css)
![License](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)

---

## 🚀 Key Features

### 🏘️ For Residents
- **Hyper-Local Browsing:** Discover shops and services operating right within your society.
- **Smart Filtering:** Quickly find products by category (Groceries, Naan, Barber, etc.).
- **Seamless Shopping:** Persistent cart management and secure checkout.
- **Live Tracking:** Monitor your order status in real-time from preparation to delivery.
- **Profile Management:** Customize your experience with flat details and profile personalization.

### 🏪 For Vendors
- **Storefront Dashboard:** Dedicated space to manage your shop's digital presence.
- **Inventory Control:** Effortless CRUD operations for products with stock toggles.
- **Order Fulfillment:** Streamlined workflow to Accept, Prepare, and Deliver orders.
- **Performance Insights:** Access sales analytics and historical order data.

### 🛡️ For Administrators
- **Vendor Governance:** Robust approval workflow for new vendor applications.
- **User Management:** Oversight of resident and vendor activities to ensure policy compliance.
- **Global Analytics:** High-level overview of platform health, sales, and active societies.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS v4, MUI, Framer Motion, TanStack Query |
| **Backend** | Node.js, Express.js, Passport.js (JWT & Google OAuth 2.0), Joi, Multer |
| **Database** | Microsoft SQL Server (MSSQL) |
| **Utilities** | Nodemailer (Email Verification), Sonner (Toasts), Axios |

---

## 🏗️ Architecture & Engineering
SocioMart is built on a **Layered N-Tier Architecture**, ensuring scalability and maintainability:
- **Presentation Layer:** Decoupled SPA (React/TS) for a modern, responsive UX.
- **Middleware Layer:** Role-Based Access Control (RBAC), JWT Authentication, and Request Validation.
- **Business Logic Layer:** Specialized controllers for Admin, Vendor, and Resident domains.
- **Data Layer:** ACID-compliant transactions using Microsoft SQL Server.

---

## 🚦 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- [MS SQL Server](https://www.microsoft.com/en-us/sql-server/)
- A Google Cloud Console project (for OAuth)

### 1. Database Setup
1. Create a new database in MSSQL named `SocioMart`.
2. Run the schema script: `backend/db/migrations/schema.sql`.
3. (Optional) Run the seed script: `backend/db/migrations/seed.sql`.

### 2. Backend Configuration
```bash
cd backend
npm install
```
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
DB_USER=your_user
DB_PASSWORD=your_password
DB_SERVER=your_server
DB_NAME=SocioMart
JWT_SECRET=your_secret
GOOGLE_CLIENT_ID=your_id
GOOGLE_CLIENT_SECRET=your_secret
EMAIL_USER=your_email
EMAIL_PASS=your_app_password
```

### 3. Frontend Configuration
```bash
cd frontend
npm install
```
Start the development servers:
```bash
# In backend/
npm start

# In frontend/
npm run dev
```

---

## 📂 Project Structure
```text
SocioMart/
├── backend/            # Express API, DB logic, and Middlewares
├── frontend/           # React SPA with Tailwind v4 & MUI
├── docs/               # System documentation and diagrams
├── scripts/            # Database migration and utility scripts
└── screenshots/        # UI/UX previews and diagrams
```

---

## 👥 The Team
- **Muhammad Ibrahim** - *Backend Developer*
- **Muhammad Aayan Ahmad** - *Frontend Developer*
- **Muhammad Ayan** - *UI/UX & Tester*

---

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
