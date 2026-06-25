USE hotel_project_db;

INSERT INTO countries (country_name)
SELECT 'Ukraine'
WHERE NOT EXISTS (
    SELECT 1
    FROM countries c
    WHERE c.country_name = 'Ukraine'
);

INSERT INTO cities (country_id, city_name)
SELECT c.country_id, 'Lviv'
FROM countries c
WHERE c.country_name = 'Ukraine'
  AND NOT EXISTS (
      SELECT 1
      FROM cities ci
      WHERE ci.city_name = 'Lviv'
  );

INSERT INTO users (username, first_name, last_name, email, password, phone, role, auth_provider, email_verified, balance)
SELECT 'admin', 'System', 'Admin', 'admin@hotel.local', 'admin123', '+380000000001', 'ADMIN', 'LOCAL', TRUE, 0.00
WHERE NOT EXISTS (
    SELECT 1 FROM users u WHERE u.username = 'admin'
);

INSERT INTO users (username, first_name, last_name, email, password, phone, role, auth_provider, email_verified, balance)
SELECT 'owner', 'Olha', 'Owner', 'owner@hotel.local', 'owner123', '+380000000002', 'HOTEL_OWNER', 'LOCAL', TRUE, 0.00
WHERE NOT EXISTS (
    SELECT 1 FROM users u WHERE u.username = 'owner'
);

INSERT INTO users (username, first_name, last_name, email, password, phone, role, auth_provider, email_verified, balance)
SELECT 'client', 'Ivan', 'Client', 'client@hotel.local', 'client123', '+380000000003', 'CLIENT', 'LOCAL', TRUE, 12000.00
WHERE NOT EXISTS (
    SELECT 1 FROM users u WHERE u.username = 'client'
);

INSERT INTO wallet_transactions (user_id, transaction_type, amount, balance_after, description)
SELECT u.user_id, 'TOP_UP', 12000.00, 12000.00, 'Initial demo balance for client account.'
FROM users u
WHERE u.email = 'client@hotel.local'
  AND NOT EXISTS (
      SELECT 1
      FROM wallet_transactions wt
      WHERE wt.user_id = u.user_id
        AND wt.transaction_type = 'TOP_UP'
        AND wt.description = 'Initial demo balance for client account.'
  );

INSERT INTO hotels (city_id, owner_id, hotel_name, address, star_rating)
SELECT ci.city_id, u.user_id, 'Dnister', 'Freedom Avenue 1', 4
FROM cities ci
JOIN users u ON u.email = 'owner@hotel.local'
WHERE ci.city_name = 'Lviv'
  AND NOT EXISTS (
      SELECT 1
      FROM hotels h
      WHERE h.hotel_name = 'Dnister'
  );

INSERT INTO rooms (hotel_id, room_number, room_type, price_per_night, capacity, is_available)
SELECT h.hotel_id, '101', 'Standard', 1800.00, 2, TRUE
FROM hotels h
WHERE h.hotel_name = 'Dnister'
  AND NOT EXISTS (
      SELECT 1
      FROM rooms r
      WHERE r.hotel_id = h.hotel_id AND r.room_number = '101'
  );

INSERT INTO bookings (user_id, room_id, check_in_date, check_out_date, total_price, status)
SELECT u.user_id, r.room_id, '2026-05-01', '2026-05-03', 3600.00, 'CONFIRMED'
FROM users u
JOIN rooms r ON r.room_number = '101'
JOIN hotels h ON h.hotel_id = r.hotel_id
WHERE u.email = 'client@hotel.local'
  AND h.hotel_name = 'Dnister'
  AND NOT EXISTS (
      SELECT 1
      FROM bookings b
      WHERE b.user_id = u.user_id
        AND b.room_id = r.room_id
        AND b.check_in_date = '2026-05-01'
  );

INSERT INTO payments (booking_id, amount, payment_method, payment_status)
SELECT b.booking_id, b.total_price, 'CARD', 'PAID'
FROM bookings b
JOIN users u ON u.user_id = b.user_id
WHERE u.email = 'client@hotel.local'
  AND NOT EXISTS (
      SELECT 1
      FROM payments p
      WHERE p.booking_id = b.booking_id
  );

INSERT INTO reviews (user_id, hotel_id, booking_id, rating, comment)
SELECT u.user_id, h.hotel_id, b.booking_id, 5, 'Great stay and convenient location.'
FROM bookings b
JOIN users u ON u.user_id = b.user_id
JOIN rooms r ON r.room_id = b.room_id
JOIN hotels h ON h.hotel_id = r.hotel_id
WHERE u.email = 'client@hotel.local'
  AND NOT EXISTS (
      SELECT 1
      FROM reviews rv
      WHERE rv.booking_id = b.booking_id
  );

INSERT INTO audit_logs (user_id, action, entity_name, entity_id, details)
SELECT u.user_id, 'CREATE_BOOKING', 'Booking', b.booking_id, 'Seed booking created for demo data.'
FROM bookings b
JOIN users u ON u.user_id = b.user_id
WHERE u.email = 'client@hotel.local'
  AND NOT EXISTS (
      SELECT 1
      FROM audit_logs al
      WHERE al.entity_name = 'Booking'
        AND al.entity_id = b.booking_id
        AND al.action = 'CREATE_BOOKING'
  );
