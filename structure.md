# SocioMart Technical Documentation: Project Structure & Tech Stack

This document provides a comprehensive overview of the **SocioMart** project, a multi-tenant e-commerce platform for residential societies. It covers the system architecture, technology stack, and directory structure.

---

## 1. High-Level Architecture

SocioMart follows a classic **Client-Server Architecture** with a clear separation between the frontend and backend.

- **Frontend**: A single-page application (SPA) built with React and TypeScript, served via Vite. It communicates with the backend through a RESTful API.
- **Backend**: A Node.js Express server that handles business logic, authentication, and database interactions.
- **Database**: Microsoft SQL Server (MSSQL) stores all relational data, including users, products, orders, and society-specific information.

---

## 2. Technology Stack

### **Frontend (Client Layer)**
- **Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Routing**: React Router v7
- **State Management**:
  - **Context API**: Used for global states like `AuthContext` (user session) and `CartContext` (shopping cart).
  - **TanStack Query (React Query)**: Used for server-state management, caching, and efficient data fetching.
- **Styling & UI**:
  - **Tailwind CSS v4**: Utility-first CSS framework for layout and custom styling.
  - **Material UI (MUI)**: For complex UI components and icons.
  - **Framer Motion**: For smooth animations and transitions.
  - **Radix UI**: Unstyled, accessible primitives for components like dialogs and dropdowns.
  - **Lucide React**: Modern icon set.
- **Form Handling**: React Hook Form
- **Data Visualization**: Recharts (used in dashboards).

### **Backend (Application Layer)**
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: JavaScript (ES Modules)
- **Authentication**:
  - **Passport.js**: Handles authentication strategies (Local and Google OAuth 2.0).
  - **JWT (JSON Web Tokens)**: Used for stateless session management.
- **Validation**: Joi (schema-based validation for API requests).
- **Security**:
  - **Bcrypt**: For password hashing.
  - **Express Rate Limit**: To prevent brute-force attacks.
  - **CORS**: For cross-origin resource sharing management.
- **Utilities**:
  - **Multer**: For handling multipart/form-data (image uploads).
  - **Nodemailer**: For sending emails (verification, notifications).
  - **Dotenv**: Environment variable management.

### **Database (Data Layer)**
- **System**: Microsoft SQL Server (MSSQL)
- **Driver**: `mssql` (Node.js driver)
- **Migrations**: Custom script-based migrations (found in `backend/db/migrations`).

---

## 3. Directory Structure

### **Root Directory**
- `backend/`: The server-side application.
- `frontend/`: The client-side application.
- `docs/`: Project documentation and diagrams.
- `scripts/`: Helper scripts for development or deployment.
- `Pencil Diagrams/`: UI/UX design sketches.
- `structure.md`: This file.

---

### **Backend Structure (`/backend`)**
| Folder/File | Description |
| :--- | :--- |
| `server.js` | The entry point of the backend application. Configures Express, middleware, and routes. |
| `config/passport.js` | Passport configuration for Local and Google OAuth 2.0 authentication. |
| `controllers/` | Contains the core logic for each API domain: |
| - `adminController.js` | Management logic for societies, users, and global settings. |
| - `authController.js` | Handles registration, login, email verification, and password resets. |
| - `vendorController.js` | Product management, order fulfillment, and shop settings for vendors. |
| - `residentController.js` | Shopping logic, order tracking, and profile management for residents. |
| `db/db.js` | MSSQL connection pool setup. |
| `db/migrations/` | SQL scripts for initializing and updating the database schema. |
| `middleware/` | Custom request processing: |
| - `authMiddleware.js` | JWT verification and role-based access control (RBAC). |
| - `authValidator.js` | Joi schemas for validating incoming request payloads. |
| - `rateLimiter.js` | Brute-force protection for sensitive endpoints. |
| `routes/` | API route definitions mapping URLs to controller functions (e.g., `authRoutes.js`, `vendorRoutes.js`). |
| `utils/` | Shared helpers: |
| - `mailer.js` | Email sending logic via Nodemailer. |
| - `fileUpload.js` | Multer configuration for handling image uploads. |
| `uploads/` | Static directory for storing user-generated content like product images. |

---

### **Frontend Structure (`/frontend`)**
| Folder/File | Description |
| :--- | :--- |
| `src/main.tsx` | App bootstrap: sets up React Query, Auth/Cart contexts, and the Router. |
| `src/App.tsx` | High-level component wrapping the application with the Router provider. |
| `src/app/routes.tsx` | Centralized routing logic using React Router v7, defining public and protected paths. |
| `src/app/components/` | UI building blocks: |
| - `Header.tsx` / `Footer.tsx` | Global navigation and site information. |
| - `MainLayout.tsx` | Standard layout wrapper for most pages. |
| - `ProtectedRoute.tsx` | Higher-order component for guarding routes based on auth status and roles. |
| - `ui/` | Reusable atomic components (Button, Input, Dialog, etc.). |
| `src/app/context/` | Global state management: |
| - `AuthContext.tsx` | Manages user session, login state, and persistent authentication. |
| - `CartContext.tsx` | Manages shopping cart items, persistence, and total calculations. |
| `src/app/hooks/` | Custom hooks for API interaction (e.g., `useProducts`, `useOrders`) powered by TanStack Query. |
| `src/app/pages/` | Page-level components: |
| - `LandingPage.tsx` | The home page for unauthenticated users. |
| - `LoginPage.tsx` / `SignupPage.tsx` | Authentication interfaces. |
| - `shop/` | Product browsing, category filtering, and product details. |
| - `resident-dashboard/` | Personal dashboard for residents (orders, profile). |
| - `vendor-dashboard/` | Management tools for vendors (inventory, sales). |
| - `admin-dashboard/` | Administrative tools for society management. |
| `src/app/utils/` | API client configurations (Axios/Fetch wrappers) and formatting helpers. |
| `src/styles/index.css` | Global styles and Tailwind CSS v4 directives. |

---

## 4. Layer Interaction & Workflow

### **Authentication Flow**
1. **Login**: User submits credentials via `LoginPage.tsx`.
2. **API Call**: Frontend calls `/api/auth/login`.
3. **Controller**: `authController.js` validates credentials using `bcrypt` and `mssql`.
4. **Token**: A JWT is generated and returned to the client.
5. **State**: `AuthContext` saves the token and user data, updating the UI.

### **Data Fetching (React Query)**
- Frontend uses custom hooks (in `src/app/hooks`) which utilize `useQuery` or `useMutation`.
- Requests include the JWT in the `Authorization` header.
- The `authMiddleware.js` on the backend verifies the token before allowing access to protected routes.

### **File Uploads**
- `Multer` middleware handles incoming files.
- Files are stored in the `/backend/uploads` directory.
- The file path is saved in the database.
- The backend serves these files statically via `/uploads` route.

---

## 5. Security Implementation
- **Passwords**: Never stored in plain text; always hashed with `bcrypt`.
- **API Protection**: Sensitive routes are guarded by `verifyToken` middleware.
- **Validation**: All incoming request bodies are validated against Joi schemas before processing.
- **Rate Limiting**: Applied to auth routes to prevent abuse.

---

*Last Updated: 2026-05-06*
