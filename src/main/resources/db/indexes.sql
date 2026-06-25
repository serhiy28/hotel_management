USE hotel_project_db;

CREATE INDEX idx_cities_country_id ON cities(country_id);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_hotels_city_id ON hotels(city_id);
CREATE INDEX idx_hotels_owner_id ON hotels(owner_id);
CREATE INDEX idx_bookings_user_room_dates ON bookings(user_id, room_id, check_in_date, check_out_date);
CREATE INDEX idx_payments_status_date ON payments(payment_status, payment_date);
CREATE INDEX idx_wallet_transactions_user_created_at ON wallet_transactions(user_id, created_at);
CREATE INDEX idx_reviews_hotel_rating ON reviews(hotel_id, rating);
CREATE INDEX idx_audit_logs_user_created_at ON audit_logs(user_id, created_at);
