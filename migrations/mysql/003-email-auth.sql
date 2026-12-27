ALTER TABLE users
  ADD COLUMN email_verified_at BIGINT NULL AFTER avatar_media_id;

UPDATE users
  SET email_verified_at = created_at
  WHERE email_verified_at IS NULL;

CREATE TABLE IF NOT EXISTS auth_tokens (
  token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
  user_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  purpose ENUM('verify_email', 'reset_password') NOT NULL,
  expires_at BIGINT NOT NULL,
  used_at BIGINT NULL,
  created_at BIGINT NOT NULL,
  INDEX auth_tokens_user_purpose_idx (user_id, purpose),
  INDEX auth_tokens_expires_idx (expires_at),
  CONSTRAINT auth_tokens_user_fk
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
