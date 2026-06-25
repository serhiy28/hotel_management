USE hotel_project_db;

-- Full data reset for the project database.
-- Keeps tables, indexes, procedures and triggers,
-- but removes all rows from application tables.

SET FOREIGN_KEY_CHECKS = 0;

TRUNCATE TABLE audit_logs;
TRUNCATE TABLE reviews;
TRUNCATE TABLE payments;
TRUNCATE TABLE wallet_transactions;
TRUNCATE TABLE bookings;
TRUNCATE TABLE rooms;
TRUNCATE TABLE hotels;
TRUNCATE TABLE cities;
TRUNCATE TABLE countries;
TRUNCATE TABLE users;

SET FOREIGN_KEY_CHECKS = 1;
