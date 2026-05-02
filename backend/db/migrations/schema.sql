-- ============================================================
-- SocioServe - MSSQL Schema  (Iteration 1)
-- Covers: Authentication, Role Management, Vendor Registration & Approval
-- ============================================================

-- -------------------------------------------------------
-- 1. ROLES  (lookup table)
-- -------------------------------------------------------
CREATE TABLE Roles (
    role_id   INT           PRIMARY KEY IDENTITY(1,1),
    role_name NVARCHAR(20)  NOT NULL UNIQUE   -- 'resident', 'vendor', 'admin'
);

INSERT INTO Roles (role_name) VALUES ('resident'), ('vendor'), ('admin');


-- -------------------------------------------------------
-- 2. USERS  (all three roles live here)
-- -------------------------------------------------------
CREATE TABLE Users (
    user_id        INT            PRIMARY KEY IDENTITY(1,1),
    full_name      NVARCHAR(100)  NOT NULL,
    email          NVARCHAR(150)  NOT NULL UNIQUE,
    password_hash  NVARCHAR(255)  NOT NULL,
    profile_picture NVARCHAR(MAX) NULL,
    role_id        INT            NOT NULL DEFAULT 1,   -- 1 = resident by default
    is_active      BIT            NOT NULL DEFAULT 1,
    is_blocked     BIT            NOT NULL DEFAULT 0,
    verify_token        NVARCHAR(255)  NULL,
    verify_token_expiry DATETIME2      NULL,
    created_at     DATETIME2      NOT NULL DEFAULT GETDATE(),
    updated_at     DATETIME2      NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_Users_Roles FOREIGN KEY (role_id) REFERENCES Roles(role_id)
);

CREATE INDEX IX_Users_Email ON Users(email);


-- -------------------------------------------------------
-- 3. RESIDENTS  (extra profile data for resident role)
-- -------------------------------------------------------
CREATE TABLE Residents (
    resident_id   INT           PRIMARY KEY IDENTITY(1,1),
    user_id       INT           NOT NULL UNIQUE,
    flat_number   NVARCHAR(50)  NOT NULL,
    created_at    DATETIME2     NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_Residents_Users FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
);


-- -------------------------------------------------------
-- 4. SHOP CATEGORIES (lookup table)
-- -------------------------------------------------------
CREATE TABLE ShopCategories (
    category_id   INT           PRIMARY KEY IDENTITY(1,1),
    category_name NVARCHAR(50)  NOT NULL UNIQUE
);

INSERT INTO ShopCategories (category_name) VALUES 
('Groceries'), ('Bakery'), ('Pharmacy'), ('Dairy'), 
('General Store'), ('Stationery'), ('Fruits & Vegetables'), ('Other');


-- -------------------------------------------------------
-- 5. VENDOR PROFILES
-- -------------------------------------------------------
CREATE TABLE VendorProfiles (
    vendor_id       INT            PRIMARY KEY IDENTITY(1,1),
    user_id         INT            NOT NULL UNIQUE,
    shop_name       NVARCHAR(100)  NOT NULL,
    category_id     INT            NOT NULL,  -- Links to ShopCategories
    description     NVARCHAR(500)  NULL,
    shop_image      NVARCHAR(MAX)  NULL,
    approval_status NVARCHAR(20)   NOT NULL DEFAULT 'pending',  -- 'pending','approved','rejected'
    approved_by     INT            NULL,
    approved_at     DATETIME2      NULL,
    created_at      DATETIME2      NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_VendorProfiles_Users      FOREIGN KEY (user_id)     REFERENCES Users(user_id) ON DELETE CASCADE,
    CONSTRAINT FK_VendorProfiles_Admin      FOREIGN KEY (approved_by) REFERENCES Users(user_id),
    CONSTRAINT FK_VendorProfiles_Categories FOREIGN KEY (category_id) REFERENCES ShopCategories(category_id),
    CONSTRAINT CK_ApprovalStatus CHECK (approval_status IN ('pending','approved','rejected'))
);

-- Optimization Indexes
CREATE INDEX IX_Vendors_Approval ON VendorProfiles(approval_status);
CREATE INDEX IX_Vendors_Search   ON VendorProfiles(shop_name);
CREATE INDEX IX_Products_Vendor  ON Products(vendor_id, in_stock);


-- -------------------------------------------------------
-- 5. Insert a default admin account
--    Password: Admin@1234  (bcrypt hash below)
--    Change this immediately after first login!
-- -------------------------------------------------------
INSERT INTO Users (full_name, email, password_hash, role_id, is_active)
VALUES (
  'Admin',
  'admin@socioserve.com',
  '$2b$14$placeholder_replace_with_real_bcrypt_hash',
  3,   -- admin role
  1
);
-- NOTE: Generate a real hash via:  node -e "const b=require('bcrypt'); b.hash('Admin@1234',14).then(console.log)"
-- Then UPDATE Users SET password_hash='<hash>' WHERE email='admin@socioserve.com';


-- ============================================================
-- Iteration 2 Additions: Products and Orders
-- ============================================================

-- -------------------------------------------------------
-- 6. PRODUCTS
-- -------------------------------------------------------
CREATE TABLE Products (
    product_id   INT            PRIMARY KEY IDENTITY(1,1),
    vendor_id    INT            NOT NULL,
    name         NVARCHAR(100)  NOT NULL,
    category     NVARCHAR(50)   NOT NULL,
    price        DECIMAL(10,2)  NOT NULL,
    stock        INT            NOT NULL DEFAULT 0,
    in_stock     BIT            NOT NULL DEFAULT 0,
    description  NVARCHAR(500)  NULL,
    product_image NVARCHAR(MAX) NULL,
    created_at   DATETIME2      NOT NULL DEFAULT GETDATE(),
    updated_at   DATETIME2      NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_Products_Vendors FOREIGN KEY (vendor_id) REFERENCES VendorProfiles(vendor_id) ON DELETE CASCADE
);

-- -------------------------------------------------------
-- 7. ORDERS
-- -------------------------------------------------------
CREATE TABLE Orders (
    order_id     INT            PRIMARY KEY IDENTITY(1,1),
    resident_id  INT            NOT NULL,  -- maps to users table
    vendor_id    INT            NOT NULL,
    status       NVARCHAR(20)   NOT NULL DEFAULT 'pending', -- 'pending', 'accepted', 'preparing', 'delivered', 'rejected'
    total_price  DECIMAL(10,2)  NOT NULL,
    created_at   DATETIME2      NOT NULL DEFAULT GETDATE(),
    updated_at   DATETIME2      NOT NULL DEFAULT GETDATE(),

    CONSTRAINT FK_Orders_Residents FOREIGN KEY (resident_id) REFERENCES Users(user_id),
    CONSTRAINT FK_Orders_Vendors   FOREIGN KEY (vendor_id)   REFERENCES VendorProfiles(vendor_id)
);

-- -------------------------------------------------------
-- 8. ORDER ITEMS
-- -------------------------------------------------------
CREATE TABLE OrderItems (
    order_item_id INT           PRIMARY KEY IDENTITY(1,1),
    order_id      INT           NOT NULL,
    product_id    INT           NOT NULL,
    quantity      INT           NOT NULL,
    unit_price    DECIMAL(10,2) NOT NULL,

    CONSTRAINT FK_OrderItems_Orders   FOREIGN KEY (order_id)   REFERENCES Orders(order_id) ON DELETE CASCADE,
    CONSTRAINT FK_OrderItems_Products FOREIGN KEY (product_id) REFERENCES Products(product_id)
);
