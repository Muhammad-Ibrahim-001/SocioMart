-- Migration: Cleanup Unnecessary Profile Fields
-- Date: 2026-05-02

-- 1. Remove profile_completed from Users table
IF EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Users') AND name = 'profile_completed')
BEGIN
    -- Drop the default constraint first
    DECLARE @ConstraintName nvarchar(200)
    SELECT @ConstraintName = Name FROM sys.default_constraints
    WHERE parent_object_id = OBJECT_ID('Users')
    AND parent_column_id = (SELECT column_id FROM sys.columns WHERE object_id = OBJECT_ID('Users') AND name = 'profile_completed')
    
    IF @ConstraintName IS NOT NULL
        EXEC('ALTER TABLE Users DROP CONSTRAINT ' + @ConstraintName)

    ALTER TABLE Users DROP COLUMN profile_completed;
END

-- 2. Remove extra info from Residents table (KEEPING phone_number as it's used in signup)
IF EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Residents') AND name = 'block_name')
BEGIN
    ALTER TABLE Residents DROP COLUMN block_name;
END

IF EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Residents') AND name = 'floor')
BEGIN
    ALTER TABLE Residents DROP COLUMN floor;
END

IF EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Residents') AND name = 'emergency_contact_name')
BEGIN
    ALTER TABLE Residents DROP COLUMN emergency_contact_name;
END

IF EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Residents') AND name = 'emergency_contact_phone')
BEGIN
    ALTER TABLE Residents DROP COLUMN emergency_contact_phone;
END

IF EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Residents') AND name = 'bio')
BEGIN
    ALTER TABLE Residents DROP COLUMN bio;
END
