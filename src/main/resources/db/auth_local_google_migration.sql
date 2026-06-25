USE hotel_project_db;

ALTER TABLE users
    MODIFY email VARCHAR(100) NULL;

ALTER TABLE users
    ADD COLUMN username VARCHAR(50) NULL AFTER user_id,
    ADD COLUMN auth_provider ENUM('LOCAL', 'GOOGLE', 'LOCAL_AND_GOOGLE') NOT NULL DEFAULT 'LOCAL' AFTER role,
    ADD COLUMN google_subject VARCHAR(255) NULL AFTER auth_provider,
    ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT FALSE AFTER google_subject;

UPDATE users
SET username = CASE
    WHEN email = 'admin@hotel.local' THEN 'admin'
    WHEN email = 'owner@hotel.local' THEN 'owner'
    WHEN email = 'client@hotel.local' THEN 'client'
    WHEN email IS NOT NULL AND email <> '' THEN SUBSTRING_INDEX(email, '@', 1)
    ELSE CONCAT('user_', user_id)
END
WHERE username IS NULL OR username = '';

UPDATE users
SET auth_provider = 'LOCAL',
    email_verified = CASE WHEN email IS NOT NULL AND email <> '' THEN TRUE ELSE FALSE END
WHERE auth_provider IS NULL OR auth_provider = '';

ALTER TABLE users
    MODIFY username VARCHAR(50) NOT NULL,
    ADD CONSTRAINT uq_users_username UNIQUE (username),
    ADD CONSTRAINT uq_users_google_subject UNIQUE (google_subject);
