-- ============================================================
-- Migration V3: Real Review System
-- ============================================================

IF OBJECT_ID('ShopReviews', 'U') IS NULL
BEGIN
    CREATE TABLE ShopReviews (
        review_id    INT            PRIMARY KEY IDENTITY(1,1),
        vendor_id    INT            NOT NULL,
        resident_id  INT            NOT NULL,
        rating       INT            NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment      NVARCHAR(1000) NULL,
        created_at   DATETIME2      NOT NULL DEFAULT GETDATE(),
        updated_at   DATETIME2      NOT NULL DEFAULT GETDATE(),

        CONSTRAINT FK_ShopReviews_Vendors   FOREIGN KEY (vendor_id)   REFERENCES VendorProfiles(vendor_id),
        CONSTRAINT FK_ShopReviews_Residents FOREIGN KEY (resident_id) REFERENCES Users(user_id)
    );

    CREATE INDEX IX_ShopReviews_Vendor ON ShopReviews(vendor_id);
    CREATE UNIQUE INDEX UX_Resident_Vendor_Review ON ShopReviews(resident_id, vendor_id);
END
GO
