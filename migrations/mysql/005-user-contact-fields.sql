ALTER TABLE users
  ADD COLUMN contact_phone VARCHAR(40) NULL AFTER email_verified_at,
  ADD COLUMN contact_country VARCHAR(80) NULL AFTER contact_phone,
  ADD COLUMN contact_consent_at BIGINT NULL AFTER contact_country;
