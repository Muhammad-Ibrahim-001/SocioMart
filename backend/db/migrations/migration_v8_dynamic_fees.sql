-- migration_v8_dynamic_fees.sql

-- Add delivery_fee to VendorProfiles
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'delivery_fee')
BEGIN
    ALTER TABLE VendorProfiles ADD delivery_fee DECIMAL(10,2) DEFAULT 20.00;
END
GO

-- Add delivery_fee to Orders (to snapshot the fee at order time)
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Orders') AND name = 'delivery_fee')
BEGIN
    ALTER TABLE Orders ADD delivery_fee DECIMAL(10,2) DEFAULT 20.00;
END
GO
