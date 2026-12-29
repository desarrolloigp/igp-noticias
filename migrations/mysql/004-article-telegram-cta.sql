ALTER TABLE articles
  ADD COLUMN show_telegram_cta TINYINT(1) NOT NULL DEFAULT 0 AFTER approved_by;
