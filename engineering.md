# SocioMart: Software Engineering Implementation

This document details the software engineering principles, patterns, and best practices implemented throughout the SocioMart project.

---

## 1. Architectural Patterns

### **1.1 Layered Architecture (N-Tier)**
The project follows a clean layered approach to separate concerns:
- **Presentation Layer**: React (Frontend) handles the UI and user interaction.
- **API/Routing Layer**: Express routes define the entry points.
- **Middleware Layer**: Handles cross-cutting concerns like Authentication, Validation, and Rate Limiting.
- **Business Logic Layer**: Controllers contain the core domain logic (e.g., order processing, shop management).
- **Data Access Layer**: `mssql` driver logic and connection pooling manage interactions with the SQL Server.

### **1.2 Client-Server (Decoupled)**
The frontend and backend are completely decoupled, communicating exclusively via a **RESTful JSON API**. This allows for independent scaling and potential future transitions (e.g., building a mobile app using the same API).

---

## 2. Design Patterns

### **2.1 Middleware Pattern (Express)**
The system uses the Middleware pattern extensively to decouple logic from the main route handlers.
- **Authentication Guards**: Protecting routes based on JWT and User Roles.
- **Validation**: Schema-based validation (Joi) runs before business logic.
- **Rate Limiting**: Throttling requests to prevent abuse.

### **2.2 Singleton Pattern (DB Connection)**
The database connection pool (`getPool`) in `backend/db/db.js` ensures that only one primary pool is managed and reused across the application, optimizing resources.

### **2.3 Transactional Pattern**
To ensure **ACID** properties (Atomicity, Consistency, Isolation, Durability), critical operations like user registration (which updates multiple tables) and order status changes use **SQL Transactions**.

---

## 3. Data Engineering & Integrity

### **3.1 Schema Normalization**
The database is designed with normalized tables (`Users`, `Roles`, `Residents`, `VendorProfiles`, `Products`, `Orders`, `OrderItems`) to minimize redundancy and maintain data integrity.

### **3.2 Soft Deletes**
Instead of permanent deletion, products use a **Soft Delete** pattern (`is_deleted` flag). This preserves historical data for orders and analytics while removing items from the active storefront.

### **3.3 Indexing**
Critical columns used in `WHERE` and `JOIN` clauses are indexed (e.g., `Users.email`, `VendorProfiles.approval_status`) to ensure high-performance queries as the dataset grows.

---

## 4. Security Engineering

### **4.1 Identity & Access Management (IAM)**
- **Password Security**: Uses **Bcrypt** with a high cost factor (14 rounds) for hashing.
- **Stateless Authentication**: **JWT (JSON Web Tokens)** are used for session management, stored securely on the client side.
- **OAuth 2.0**: Integration with Google for secure third-party authentication.
- **Role-Based Access Control (RBAC)**: Hierarchical permissions for Admin, Vendor, and Resident.

### **4.2 Threat Mitigation**
- **Rate Limiting**: Implemented on authentication routes to prevent brute-force attacks.
- **Input Sanitization**: Joi ensures that only expected data structures reach the database.
- **CORS Management**: Strict origin controls to prevent Cross-Origin Request Forgery and unauthorized access.

---

## 5. Frontend Engineering

### **5.1 Server State vs. Client State**
- **TanStack Query**: Handles "Server State" (caching, fetching, syncing) efficiently, reducing redundant API calls.
- **React Context**: Manages "Client State" (Authentication session, Shopping Cart) that needs to be accessible globally across components.

### **5.2 Component-Based Architecture**
The UI is built using atomic, reusable components (via Material UI and custom Tailwind components), ensuring consistency and maintainability.

---

## 6. Development & DevOps

### **6.1 Environment Management**
Uses `dotenv` to manage environment-specific configurations (Database credentials, JWT secrets, Client URLs), keeping sensitive information out of the codebase.

### **6.2 Database Migrations**
Versioned SQL scripts manage the evolution of the database schema, ensuring that development and production environments remain synchronized.

---

*Last Updated: 2026-05-06*
