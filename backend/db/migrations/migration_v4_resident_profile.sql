-- Migration: Add Resident Profile Completion Fields
-- Date: 2026-05-02

-- 1. Add profile_completed to Users table
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Users') AND name = 'profile_completed')
BEGIN
    ALTER TABLE Users ADD profile_completed BIT NOT NULL DEFAULT 0;
END

-- 2. Add extra info to Residents table
IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Residents') AND name = 'phone_number')
BEGIN
    ALTER TABLE Residents ADD phone_number NVARCHAR(20) NULL;
END

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Residents') AND name = 'block_name')
BEGIN
    ALTER TABLE Residents ADD block_name NVARCHAR(50) NULL;
END

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Residents') AND name = 'floor')
BEGIN
    ALTER TABLE Residents ADD floor NVARCHAR(20) NULL;
END

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Residents') AND name = 'emergency_contact_name')
BEGIN
    ALTER TABLE Residents ADD emergency_contact_name NVARCHAR(100) NULL;
END

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Residents') AND name = 'emergency_contact_phone')
BEGIN
    ALTER TABLE Residents ADD emergency_contact_phone NVARCHAR(20) NULL;
END

IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Residents') AND name = 'bio')
BEGIN
    ALTER TABLE Residents ADD bio NVARCHAR(500) NULL;
END
