-- ============================================================
-- SocioMart v2 Stabilization Migration
-- Covers: Financial Auditing, Strict Time Types, Order Integrity
-- ============================================================

-- 1. Update Orders table for Financial Auditing
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Orders') AND name = 'commission_rate')
BEGIN
    ALTER TABLE Orders ADD commission_rate DECIMAL(5,2) DEFAULT 0.00;
END
GO

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Orders') AND name = 'commission_amount')
BEGIN
    ALTER TABLE Orders ADD commission_amount DECIMAL(10,2) DEFAULT 0.00;
END
GO

-- 2. Convert VendorProfiles Time Columns to Proper TIME Type
IF EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'opening_time' AND type_name(system_type_id) != 'time')
BEGIN
    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'opening_time_new')
    BEGIN
        ALTER TABLE VendorProfiles ADD opening_time_new TIME;
        ALTER TABLE VendorProfiles ADD closing_time_new TIME;
    END
END
GO

-- Use Dynamic SQL to bypass compilation checks for new columns
IF EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'opening_time_new')
BEGIN
    EXEC sp_executesql N'
        UPDATE VendorProfiles 
        SET opening_time_new = TRY_CAST(opening_time AS TIME),
            closing_time_new = TRY_CAST(closing_time AS TIME);
            
        UPDATE VendorProfiles SET opening_time_new = ''09:00:00'' WHERE opening_time_new IS NULL;
        UPDATE VendorProfiles SET closing_time_new = ''21:00:00'' WHERE closing_time_new IS NULL;
    ';
END
GO

IF EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('VendorProfiles') AND name = 'opening_time_new')
BEGIN
    ALTER TABLE VendorProfiles DROP COLUMN opening_time;
    ALTER TABLE VendorProfiles DROP COLUMN closing_time;
    
    EXEC sp_rename 'VendorProfiles.opening_time_new', 'opening_time', 'COLUMN';
    EXEC sp_rename 'VendorProfiles.closing_time_new', 'closing_time', 'COLUMN';
END
GO
