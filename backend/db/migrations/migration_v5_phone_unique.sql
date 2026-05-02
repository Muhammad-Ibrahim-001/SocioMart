-- Migration: Enforce Unique and Not Null for Resident Phone Number
-- Date: 2026-05-02

-- 1. Ensure all existing residents have a unique placeholder if null
UPDATE Residents 
SET phone_number = 'TEMP-' + CAST(resident_id AS NVARCHAR(10)) 
WHERE phone_number IS NULL OR phone_number = '0000000000';

-- 2. Alter column to NOT NULL
ALTER TABLE Residents ALTER COLUMN phone_number NVARCHAR(20) NOT NULL;

-- 3. Add UNIQUE constraint
-- We use a named constraint so we can manage it easily later.
IF NOT EXISTS (SELECT * FROM sys.objects WHERE name = 'UQ_Residents_Phone' AND type = 'UQ')
BEGIN
    ALTER TABLE Residents ADD CONSTRAINT UQ_Residents_Phone UNIQUE (phone_number);
END
