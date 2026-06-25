USE hotel_project_db;

DROP PROCEDURE IF EXISTS sp_admin_booking_summary;
DROP PROCEDURE IF EXISTS sp_owner_booking_summary;
DROP PROCEDURE IF EXISTS sp_owner_hotel_performance;
DROP TRIGGER IF EXISTS trg_validate_booking_dates_before_insert;
DROP TRIGGER IF EXISTS trg_validate_booking_dates_before_update;

DELIMITER //

CREATE PROCEDURE sp_admin_booking_summary(
    IN p_from_date DATE,
    IN p_to_date DATE
)
BEGIN
    SELECT
        COUNT(DISTINCT b.booking_id) AS total_bookings,
        SUM(CASE WHEN b.status = 'CONFIRMED' THEN 1 ELSE 0 END) AS confirmed_bookings,
        SUM(CASE WHEN b.status = 'PENDING' THEN 1 ELSE 0 END) AS pending_bookings,
        SUM(CASE WHEN b.status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelled_bookings,
        COALESCE(SUM(CASE WHEN p.payment_status = 'PAID' THEN p.amount ELSE 0 END), 0) AS paid_revenue,
        COALESCE(SUM(CASE WHEN p.payment_status = 'REFUNDED' THEN p.amount ELSE 0 END), 0) AS refunded_revenue,
        COUNT(DISTINCT b.user_id) AS unique_clients,
        COALESCE(ROUND(AVG(r.rating), 2), 0) AS average_rating
    FROM bookings b
    LEFT JOIN payments p ON p.booking_id = b.booking_id
    LEFT JOIN reviews r ON r.booking_id = b.booking_id
    WHERE DATE(b.booking_date) BETWEEN p_from_date AND p_to_date;
END //

CREATE PROCEDURE sp_owner_booking_summary(
    IN p_owner_id INT,
    IN p_from_date DATE,
    IN p_to_date DATE
)
BEGIN
    SELECT
        COUNT(DISTINCT b.booking_id) AS total_bookings,
        SUM(CASE WHEN b.status = 'CONFIRMED' THEN 1 ELSE 0 END) AS confirmed_bookings,
        SUM(CASE WHEN b.status = 'PENDING' THEN 1 ELSE 0 END) AS pending_bookings,
        SUM(CASE WHEN b.status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelled_bookings,
        COALESCE(SUM(CASE WHEN p.payment_status = 'PAID' THEN p.amount ELSE 0 END), 0) AS paid_revenue,
        COALESCE(SUM(CASE WHEN p.payment_status = 'REFUNDED' THEN p.amount ELSE 0 END), 0) AS refunded_revenue,
        COUNT(DISTINCT b.user_id) AS unique_clients,
        COALESCE(ROUND(AVG(r.rating), 2), 0) AS average_rating
    FROM bookings b
    INNER JOIN rooms rm ON rm.room_id = b.room_id
    INNER JOIN hotels h ON h.hotel_id = rm.hotel_id
    LEFT JOIN payments p ON p.booking_id = b.booking_id
    LEFT JOIN reviews r ON r.booking_id = b.booking_id
    WHERE h.owner_id = p_owner_id
      AND DATE(b.booking_date) BETWEEN p_from_date AND p_to_date;
END //

CREATE PROCEDURE sp_owner_hotel_performance(
    IN p_owner_id INT,
    IN p_from_date DATE,
    IN p_to_date DATE
)
BEGIN
    SELECT
        h.hotel_id,
        h.hotel_name,
        COUNT(DISTINCT rm.room_id) AS total_rooms,
        COUNT(DISTINCT b.booking_id) AS total_bookings,
        SUM(CASE WHEN b.status = 'CONFIRMED' THEN 1 ELSE 0 END) AS confirmed_bookings,
        COALESCE(SUM(CASE WHEN p.payment_status = 'PAID' THEN p.amount ELSE 0 END), 0) AS paid_revenue,
        COALESCE(ROUND(AVG(r.rating), 2), 0) AS average_rating
    FROM hotels h
    LEFT JOIN rooms rm
        ON rm.hotel_id = h.hotel_id
    LEFT JOIN bookings b
        ON b.room_id = rm.room_id
       AND DATE(b.booking_date) BETWEEN p_from_date AND p_to_date
    LEFT JOIN payments p ON p.booking_id = b.booking_id
    LEFT JOIN reviews r ON r.booking_id = b.booking_id
    WHERE h.owner_id = p_owner_id
    GROUP BY h.hotel_id, h.hotel_name
    ORDER BY paid_revenue DESC, total_bookings DESC, h.hotel_name ASC;
END //

CREATE TRIGGER trg_validate_booking_dates_before_insert
BEFORE INSERT ON bookings
FOR EACH ROW
BEGIN
    IF NEW.check_in_date >= NEW.check_out_date THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Check-out date must be after check-in date';
    END IF;
END //

CREATE TRIGGER trg_validate_booking_dates_before_update
BEFORE UPDATE ON bookings
FOR EACH ROW
BEGIN
    IF NEW.check_in_date >= NEW.check_out_date THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Check-out date must be after check-in date';
    END IF;
END //

DELIMITER ;
