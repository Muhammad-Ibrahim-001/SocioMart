# SocioMart: Requirements & Features Documentation

This document outlines the functional and non-functional requirements of the SocioMart platform, along with system constraints and a detailed feature list.

---

## 1. Functional Requirements (FR)

Functional requirements define what the system must do. Items marked with ✅ are **Implemented & Working**.

### **1.1 Authentication & Authorization**
- **FR1.1.1**: The system shall allow users to register as either a **Resident** or a **Vendor**. ✅
- **FR1.1.2**: The system shall support multi-method login: Local (Email/Password) and Social (Google OAuth 2.0). ✅
- **FR1.1.3**: The system shall implement an email verification workflow for all new registrations. ✅
- **FR1.1.4**: The system shall provide a password reset mechanism via email. ✅
- **FR1.1.5**: The system shall enforce Role-Based Access Control (RBAC) for Admin, Vendor, and Resident roles. ✅

### **1.2 Resident Features**
- **FR1.2.1**: Residents shall be able to browse available vendors and their product catalogs. ✅
- **FR1.2.2**: Residents shall be able to filter products by category (Groceries, Bakery, etc.). ✅
- **FR1.2.3**: Residents shall be able to manage a persistent shopping cart. ✅
- **FR1.2.4**: Residents shall be able to place orders and track their status in real-time. ✅
- **FR1.2.5**: Residents shall be able to update their profile information, including their flat number and profile picture. ✅

### **1.3 Vendor Features**
- **FR1.3.1**: Vendors shall be able to register their shop with details (name, category, description, shop image). ✅
- **FR1.3.2**: Vendors shall have a dedicated dashboard to manage their inventory (CRUD operations on products). ✅
- **FR1.3.3**: Vendors shall be able to toggle product availability (In Stock/Out of Stock). ✅
- **FR1.3.4**: Vendors shall be able to manage incoming orders (Accept, Prepare, Deliver, or Reject). ✅
- **FR1.3.5**: Vendors shall have access to sales analytics and order history. ✅

### **1.4 Administrative Features**
- **FR1.4.1**: Admins shall have a dashboard to review and approve/reject pending vendor applications. ✅
- **FR1.4.2**: Admins shall be able to block or unblock users (Residents or Vendors) for policy violations. ✅
- **FR1.4.3**: Admins shall have access to global platform analytics (total sales, active users, top-performing societies). ✅

---

## 2. Non-Functional Requirements (NFR)

Non-functional requirements define how the system should perform. Items marked with ✅ are **Implemented & Working**.

### **2.1 Security**
- **NFR2.1.1**: All sensitive data (passwords) must be hashed using the **Bcrypt** algorithm. ✅
- **NFR2.1.2**: User sessions must be secured using **JWT (JSON Web Tokens)** with appropriate expiration times. ✅
- **NFR2.1.3**: The system must implement **CORS** policies to restrict unauthorized cross-origin requests. ✅
- **NFR2.1.4**: All API inputs must be validated using **Joi** to prevent injection and malformed data. ✅

### **2.2 Performance**
- **NFR2.2.1**: The system should support database connection pooling to handle concurrent requests efficiently. ✅
- **NFR2.2.2**: Frontend data fetching must be optimized with **React Query** for caching and background synchronization. ✅
- **NFR2.2.3**: Database indexes must be applied to frequently searched columns (Email, Shop Name, Order Status). ✅

### **2.3 Reliability & Availability**
- **NFR2.3.1**: The system must provide clear error messaging and fallback UI states for failed API calls. ✅
- **NFR2.3.2**: Order states must be persistent and consistent across sessions. ✅

---

## 3. System Constraints

Constraints are limitations or fixed requirements that the system must adhere to.

- **C1: Database Engine**: The system is restricted to using **Microsoft SQL Server (MSSQL)** as the primary database.
- **C2: Tech Stack**: The implementation must use **Node.js/Express** for the backend and **React/TypeScript** for the frontend.
- **C3: UI Standards**: The application must utilize **Tailwind CSS v4** and **Material UI** to ensure a premium, modern design.
- **C4: Deployment Environment**: The system is designed for a multi-tenant residential environment, requiring society-specific identifiers for residents.

---

## 4. Key Features Summary (Implemented)

| Feature Category | Features Included | Implementation Detail |
| :--- | :--- | :--- |
| **Auth** | Google OAuth, Email Verification, JWT Sessions, RBAC | Passport.js + JWT |
| **Shopping** | Category Filtering, Search, Persistent Cart, Checkout | React Query + Context |
| **Vendor Tools** | Inventory CRUD, Stock Management, Order Processing | Express + Multer |
| **Admin Tools** | Vendor Approval Workflow, User Governance, Analytics | RBAC Middlewares |
| **Profile** | Image Uploads, Personal Details, Phone Management | Multer + MSSQL |
| **Notifications** | Email Notifications, In-app Toasts | Nodemailer + Sonner |

---

*Last Updated: 2026-05-06*
