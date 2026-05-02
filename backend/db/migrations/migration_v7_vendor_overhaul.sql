-- migration_v7_vendor_overhaul.sql

-- 1. Add Soft Delete to Products
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Products') AND name = 'is_deleted')
BEGIN
    ALTER TABLE Products ADD is_deleted BIT DEFAULT 0;
END
GO

-- 2. Add Payment fields to Orders
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Orders') AND name = 'payment_method')
BEGIN
    ALTER TABLE Orders ADD payment_method NVARCHAR(50) DEFAULT 'COD';
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Orders') AND name = 'payment_status')
BEGIN
    ALTER TABLE Orders ADD payment_status NVARCHAR(50) DEFAULT 'pending';
END
GO

-- 3. Add Commission and Vacation Mode to VendorProfiles
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'commission_rate')
BEGIN
    ALTER TABLE VendorProfiles ADD commission_rate DECIMAL(5,2) DEFAULT 5.00;
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'is_accepting_orders')
BEGIN
    ALTER TABLE VendorProfiles ADD is_accepting_orders BIT DEFAULT 1;
END
GO

-- 4. Add Review Replies
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('ShopReviews') AND name = 'vendor_reply')
BEGIN
    ALTER TABLE ShopReviews ADD vendor_reply NVARCHAR(500) NULL;
END
GO
