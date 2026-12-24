ALTER TABLE articles
  ADD COLUMN content_type ENUM('news', 'strategy') NOT NULL DEFAULT 'news' AFTER category,
  ADD COLUMN status ENUM('draft', 'review', 'scheduled', 'published', 'archived') NOT NULL DEFAULT 'draft' AFTER content_type,
  ADD COLUMN asset VARCHAR(80) NULL AFTER status,
  ADD COLUMN source_attribution VARCHAR(255) NULL AFTER asset,
  ADD COLUMN entry_zone VARCHAR(255) NULL AFTER source_attribution,
  ADD COLUMN target_zone VARCHAR(255) NULL AFTER entry_zone,
  ADD COLUMN risk_management TEXT NULL AFTER target_zone,
  ADD COLUMN scheduled_for BIGINT NULL AFTER risk_management,
  ADD COLUMN published_at BIGINT NULL AFTER scheduled_for,
  ADD COLUMN approved_by CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL AFTER published_at,
  ADD INDEX articles_public_idx (content_type, status, published_at),
  ADD CONSTRAINT articles_approved_by_fk
    FOREIGN KEY (approved_by) REFERENCES users(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS article_audit_logs (
  id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
  article_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  actor_id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NULL,
  action ENUM('created', 'updated', 'status_changed') NOT NULL,
  from_status ENUM('draft', 'review', 'scheduled', 'published', 'archived') NULL,
  to_status ENUM('draft', 'review', 'scheduled', 'published', 'archived') NOT NULL,
  summary VARCHAR(500) NOT NULL,
  created_at BIGINT NOT NULL,
  INDEX article_audit_article_idx (article_id, created_at),
  CONSTRAINT article_audit_article_fk
    FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
  CONSTRAINT article_audit_actor_fk
    FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
