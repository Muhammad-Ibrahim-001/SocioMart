-- SocioServe Sample Test Data
-- Sprint 1: User Authentication & Role Management

INSERT INTO users (full_name, email, password_hash, role, house_number, status)
VALUES
('Admin User', 'admin@socioserve.com', '$2b$10$examplehash', 'admin', NULL, 'active'),
('Test Resident', 'resident@socioserve.com', '$2b$10$examplehash', 'resident', 'A-101', 'active'),
('Test Vendor', 'vendor@socioserve.com', '$2b$10$examplehash', 'vendor', NULL, 'pending');

INSERT INTO vendors (user_id, shop_name, category, contact, status)
VALUES (3, 'Test Grocery', 'Grocery', '03001234567', 'pending');
```

Change commit message to:
```
Add seed data for Sprint 1
