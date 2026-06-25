USE hotel_project_db;

-- This script generates 1150 records for 4 tables:
-- 25 countries, 125 cities, 125 hotels, 875 rooms.
-- It is intended for a clean database or a one-time initialization
-- used to satisfy the methodology requirement about 1000+ records.

DROP PROCEDURE IF EXISTS sp_seed_methodology_data;

DELIMITER //

CREATE PROCEDURE sp_seed_methodology_data()
BEGIN
    DECLARE country_index INT DEFAULT 1;
    DECLARE city_index INT;
    DECLARE room_index INT;
    DECLARE created_country_id INT;
    DECLARE created_city_id INT;
    DECLARE created_hotel_id INT;
    DECLARE country_name_value VARCHAR(100);
    DECLARE city_name_value VARCHAR(100);
    DECLARE hotel_name_value VARCHAR(100);
    DECLARE address_value VARCHAR(255);

    IF EXISTS (
        SELECT 1
        FROM hotels
        WHERE hotel_name = 'Kyiv Grand Hotel'
    ) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Methodology seed data already exists. Use a clean database or remove seeded records first.';
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM users
        WHERE email = 'owner@hotel.local'
    ) THEN
        INSERT INTO users (username, first_name, last_name, email, password, phone, role, auth_provider, email_verified, blocked, balance)
        VALUES ('owner', 'Generated', 'Owner', 'owner@hotel.local', 'owner123', '+380000000002', 'HOTEL_OWNER', 'LOCAL', TRUE, FALSE, 0.00);
    END IF;

    WHILE country_index <= 25 DO
        SET country_name_value = CASE country_index
            WHEN 1 THEN 'Ukraine'
            WHEN 2 THEN 'Poland'
            WHEN 3 THEN 'Germany'
            WHEN 4 THEN 'France'
            WHEN 5 THEN 'Italy'
            WHEN 6 THEN 'Spain'
            WHEN 7 THEN 'Portugal'
            WHEN 8 THEN 'United Kingdom'
            WHEN 9 THEN 'Netherlands'
            WHEN 10 THEN 'Belgium'
            WHEN 11 THEN 'Austria'
            WHEN 12 THEN 'Switzerland'
            WHEN 13 THEN 'Czech Republic'
            WHEN 14 THEN 'Hungary'
            WHEN 15 THEN 'Romania'
            WHEN 16 THEN 'Greece'
            WHEN 17 THEN 'Croatia'
            WHEN 18 THEN 'Sweden'
            WHEN 19 THEN 'Norway'
            WHEN 20 THEN 'Denmark'
            WHEN 21 THEN 'Ireland'
            WHEN 22 THEN 'United States'
            WHEN 23 THEN 'Canada'
            WHEN 24 THEN 'Japan'
            ELSE 'Australia'
        END;

        INSERT INTO countries (country_name)
        VALUES (country_name_value);

        SET created_country_id = LAST_INSERT_ID();
        SET city_index = 1;

        WHILE city_index <= 5 DO
            SET city_name_value = CASE country_index
                WHEN 1 THEN CASE city_index
                    WHEN 1 THEN 'Kyiv'
                    WHEN 2 THEN 'Lviv'
                    WHEN 3 THEN 'Odesa'
                    WHEN 4 THEN 'Kharkiv'
                    ELSE 'Dnipro'
                END
                WHEN 2 THEN CASE city_index
                    WHEN 1 THEN 'Warsaw'
                    WHEN 2 THEN 'Krakow'
                    WHEN 3 THEN 'Gdansk'
                    WHEN 4 THEN 'Wroclaw'
                    ELSE 'Poznan'
                END
                WHEN 3 THEN CASE city_index
                    WHEN 1 THEN 'Berlin'
                    WHEN 2 THEN 'Munich'
                    WHEN 3 THEN 'Hamburg'
                    WHEN 4 THEN 'Cologne'
                    ELSE 'Frankfurt'
                END
                WHEN 4 THEN CASE city_index
                    WHEN 1 THEN 'Paris'
                    WHEN 2 THEN 'Lyon'
                    WHEN 3 THEN 'Marseille'
                    WHEN 4 THEN 'Nice'
                    ELSE 'Bordeaux'
                END
                WHEN 5 THEN CASE city_index
                    WHEN 1 THEN 'Rome'
                    WHEN 2 THEN 'Milan'
                    WHEN 3 THEN 'Florence'
                    WHEN 4 THEN 'Venice'
                    ELSE 'Naples'
                END
                WHEN 6 THEN CASE city_index
                    WHEN 1 THEN 'Madrid'
                    WHEN 2 THEN 'Barcelona'
                    WHEN 3 THEN 'Seville'
                    WHEN 4 THEN 'Valencia'
                    ELSE 'Malaga'
                END
                WHEN 7 THEN CASE city_index
                    WHEN 1 THEN 'Lisbon'
                    WHEN 2 THEN 'Porto'
                    WHEN 3 THEN 'Faro'
                    WHEN 4 THEN 'Braga'
                    ELSE 'Coimbra'
                END
                WHEN 8 THEN CASE city_index
                    WHEN 1 THEN 'London'
                    WHEN 2 THEN 'Manchester'
                    WHEN 3 THEN 'Edinburgh'
                    WHEN 4 THEN 'Liverpool'
                    ELSE 'Bristol'
                END
                WHEN 9 THEN CASE city_index
                    WHEN 1 THEN 'Amsterdam'
                    WHEN 2 THEN 'Rotterdam'
                    WHEN 3 THEN 'The Hague'
                    WHEN 4 THEN 'Utrecht'
                    ELSE 'Eindhoven'
                END
                WHEN 10 THEN CASE city_index
                    WHEN 1 THEN 'Brussels'
                    WHEN 2 THEN 'Antwerp'
                    WHEN 3 THEN 'Bruges'
                    WHEN 4 THEN 'Ghent'
                    ELSE 'Liege'
                END
                WHEN 11 THEN CASE city_index
                    WHEN 1 THEN 'Vienna'
                    WHEN 2 THEN 'Salzburg'
                    WHEN 3 THEN 'Innsbruck'
                    WHEN 4 THEN 'Graz'
                    ELSE 'Linz'
                END
                WHEN 12 THEN CASE city_index
                    WHEN 1 THEN 'Zurich'
                    WHEN 2 THEN 'Geneva'
                    WHEN 3 THEN 'Bern'
                    WHEN 4 THEN 'Lausanne'
                    ELSE 'Lucerne'
                END
                WHEN 13 THEN CASE city_index
                    WHEN 1 THEN 'Prague'
                    WHEN 2 THEN 'Brno'
                    WHEN 3 THEN 'Ostrava'
                    WHEN 4 THEN 'Pilsen'
                    ELSE 'Olomouc'
                END
                WHEN 14 THEN CASE city_index
                    WHEN 1 THEN 'Budapest'
                    WHEN 2 THEN 'Debrecen'
                    WHEN 3 THEN 'Szeged'
                    WHEN 4 THEN 'Pecs'
                    ELSE 'Gyor'
                END
                WHEN 15 THEN CASE city_index
                    WHEN 1 THEN 'Bucharest'
                    WHEN 2 THEN 'Cluj-Napoca'
                    WHEN 3 THEN 'Brasov'
                    WHEN 4 THEN 'Timisoara'
                    ELSE 'Constanta'
                END
                WHEN 16 THEN CASE city_index
                    WHEN 1 THEN 'Athens'
                    WHEN 2 THEN 'Thessaloniki'
                    WHEN 3 THEN 'Heraklion'
                    WHEN 4 THEN 'Patras'
                    ELSE 'Rhodes'
                END
                WHEN 17 THEN CASE city_index
                    WHEN 1 THEN 'Zagreb'
                    WHEN 2 THEN 'Split'
                    WHEN 3 THEN 'Dubrovnik'
                    WHEN 4 THEN 'Rijeka'
                    ELSE 'Zadar'
                END
                WHEN 18 THEN CASE city_index
                    WHEN 1 THEN 'Stockholm'
                    WHEN 2 THEN 'Gothenburg'
                    WHEN 3 THEN 'Malmo'
                    WHEN 4 THEN 'Uppsala'
                    ELSE 'Lund'
                END
                WHEN 19 THEN CASE city_index
                    WHEN 1 THEN 'Oslo'
                    WHEN 2 THEN 'Bergen'
                    WHEN 3 THEN 'Trondheim'
                    WHEN 4 THEN 'Stavanger'
                    ELSE 'Tromso'
                END
                WHEN 20 THEN CASE city_index
                    WHEN 1 THEN 'Copenhagen'
                    WHEN 2 THEN 'Aarhus'
                    WHEN 3 THEN 'Odense'
                    WHEN 4 THEN 'Aalborg'
                    ELSE 'Roskilde'
                END
                WHEN 21 THEN CASE city_index
                    WHEN 1 THEN 'Dublin'
                    WHEN 2 THEN 'Cork'
                    WHEN 3 THEN 'Galway'
                    WHEN 4 THEN 'Limerick'
                    ELSE 'Kilkenny'
                END
                WHEN 22 THEN CASE city_index
                    WHEN 1 THEN 'New York'
                    WHEN 2 THEN 'Chicago'
                    WHEN 3 THEN 'San Francisco'
                    WHEN 4 THEN 'Boston'
                    ELSE 'Seattle'
                END
                WHEN 23 THEN CASE city_index
                    WHEN 1 THEN 'Toronto'
                    WHEN 2 THEN 'Vancouver'
                    WHEN 3 THEN 'Montreal'
                    WHEN 4 THEN 'Calgary'
                    ELSE 'Ottawa'
                END
                WHEN 24 THEN CASE city_index
                    WHEN 1 THEN 'Tokyo'
                    WHEN 2 THEN 'Osaka'
                    WHEN 3 THEN 'Kyoto'
                    WHEN 4 THEN 'Sapporo'
                    ELSE 'Yokohama'
                END
                ELSE CASE city_index
                    WHEN 1 THEN 'Sydney'
                    WHEN 2 THEN 'Melbourne'
                    WHEN 3 THEN 'Brisbane'
                    WHEN 4 THEN 'Perth'
                    ELSE 'Adelaide'
                END
            END;

            SET hotel_name_value = CONCAT(
                city_name_value,
                ' ',
                CASE city_index
                    WHEN 1 THEN 'Grand Hotel'
                    WHEN 2 THEN 'Central Residence'
                    WHEN 3 THEN 'Boutique & Spa'
                    WHEN 4 THEN 'Riverside Suites'
                    ELSE 'Royal Palace'
                END
            );

            SET address_value = CONCAT(
                CASE city_index
                    WHEN 1 THEN 'Main Avenue '
                    WHEN 2 THEN 'Liberty Street '
                    WHEN 3 THEN 'Old Town Square '
                    WHEN 4 THEN 'Riverside Boulevard '
                    ELSE 'Market Street '
                END,
                10 + country_index + city_index
            );

            INSERT INTO cities (country_id, city_name)
            VALUES (created_country_id, city_name_value);

            SET created_city_id = LAST_INSERT_ID();

            INSERT INTO hotels (city_id, owner_id, hotel_name, address, star_rating)
            VALUES (
                created_city_id,
                (SELECT user_id FROM users WHERE email = 'owner@hotel.local' LIMIT 1),
                hotel_name_value,
                address_value,
                3 + MOD(country_index + city_index, 3)
            );

            SET created_hotel_id = LAST_INSERT_ID();
            SET room_index = 1;

            WHILE room_index <= 7 DO
                INSERT INTO rooms (
                    hotel_id,
                    room_number,
                    room_type,
                    price_per_night,
                    capacity,
                    is_available
                )
                VALUES (
                    created_hotel_id,
                    LPAD(room_index, 3, '0'),
                    CASE MOD(room_index, 4)
                        WHEN 1 THEN 'Standard'
                        WHEN 2 THEN 'Comfort'
                        WHEN 3 THEN 'Deluxe'
                        ELSE 'Suite'
                    END,
                    1400 + (country_index * 20) + (city_index * 15) + (room_index * 35),
                    CASE MOD(room_index, 4)
                        WHEN 1 THEN 1
                        WHEN 2 THEN 2
                        WHEN 3 THEN 3
                        ELSE 4
                    END,
                    TRUE
                );

                SET room_index = room_index + 1;
            END WHILE;

            SET city_index = city_index + 1;
        END WHILE;

        SET country_index = country_index + 1;
    END WHILE;
END //

DELIMITER ;

CALL sp_seed_methodology_data();

SELECT 'countries' AS table_name, COUNT(*) AS total_records FROM countries
UNION ALL
SELECT 'cities', COUNT(*) FROM cities
UNION ALL
SELECT 'hotels', COUNT(*) FROM hotels
UNION ALL
SELECT 'rooms', COUNT(*) FROM rooms;
