-- 1. Create ShopCategories
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'ShopCategories')
BEGIN
    CREATE TABLE ShopCategories (
        category_id   INT           PRIMARY KEY IDENTITY(1,1),
        category_name NVARCHAR(50)  NOT NULL UNIQUE,
        primary_color NVARCHAR(20)  DEFAULT '#14b8a6',
        secondary_color NVARCHAR(20) DEFAULT '#f0fdfa'
    );

    INSERT INTO ShopCategories (category_name) VALUES 
    ('Groceries'), ('Bakery'), ('Pharmacy'), ('Dairy'), 
    ('General Store'), ('Stationery'), ('Fruits & Vegetables'), ('Other');
END
GO

-- 2. Update VendorProfiles
-- Add category_id if missing
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'category_id')
BEGIN
    ALTER TABLE VendorProfiles ADD category_id INT;
END
GO

-- Migrate data from shop_category to category_id
UPDATE vp
SET vp.category_id = sc.category_id
FROM VendorProfiles vp
JOIN ShopCategories sc ON vp.shop_category = sc.category_name;

-- Default others
UPDATE VendorProfiles SET category_id = (SELECT category_id FROM ShopCategories WHERE category_name = 'Other')
WHERE category_id IS NULL;

-- Make category_id NOT NULL and add Foreign Key
ALTER TABLE VendorProfiles ALTER COLUMN category_id INT NOT NULL;
IF NOT EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_VendorProfiles_Categories')
BEGIN
    ALTER TABLE VendorProfiles ADD CONSTRAINT FK_VendorProfiles_Categories FOREIGN KEY (category_id) REFERENCES ShopCategories(category_id);
END
GO

-- Drop shop_category if it exists
IF EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'shop_category')
BEGIN
    ALTER TABLE VendorProfiles DROP COLUMN shop_category;
END
GO

-- Add missing operational columns
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'shop_image')
    ALTER TABLE VendorProfiles ADD shop_image NVARCHAR(MAX) NULL;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'is_accepting_orders')
    ALTER TABLE VendorProfiles ADD is_accepting_orders BIT DEFAULT 1;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'commission_rate')
    ALTER TABLE VendorProfiles ADD commission_rate DECIMAL(5,2) DEFAULT 5.00;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'delivery_fee')
    ALTER TABLE VendorProfiles ADD delivery_fee DECIMAL(10,2) DEFAULT 20.00;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'opening_time')
    ALTER TABLE VendorProfiles ADD opening_time NVARCHAR(10) DEFAULT '09:00 AM';

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'closing_time')
    ALTER TABLE VendorProfiles ADD closing_time NVARCHAR(10) DEFAULT '09:00 PM';

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'avg_delivery_time')
    ALTER TABLE VendorProfiles ADD avg_delivery_time NVARCHAR(20) DEFAULT '30-45 mins';
GO

-- 3. Update Products
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Products') AND name = 'is_deleted')
    ALTER TABLE Products ADD is_deleted BIT DEFAULT 0;
GO

-- 4. Update Orders
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Orders') AND name = 'delivery_fee')
    ALTER TABLE Orders ADD delivery_fee DECIMAL(10,2) DEFAULT 20.00;

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Orders') AND name = 'payment_method')
    ALTER TABLE Orders ADD payment_method NVARCHAR(50) DEFAULT 'COD';

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Orders') AND name = 'payment_status')
    ALTER TABLE Orders ADD payment_status NVARCHAR(50) DEFAULT 'pending';
GO

-- 5. Update ShopReviews
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('ShopReviews') AND name = 'vendor_reply')
    ALTER TABLE ShopReviews ADD vendor_reply NVARCHAR(500) NULL;
GO
