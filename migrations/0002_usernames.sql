-- Usernames replace the "anonymous account" auto-signup. A username is the memorable
-- handle used to sign in on another device; each device gets its own bearer token.
ALTER TABLE users ADD COLUMN username TEXT;
UPDATE users SET username = 'legacy-' || substr(id, 1, 8) WHERE username IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username ON users(username COLLATE NOCASE);

CREATE TABLE IF NOT EXISTS tokens (
  token_hash  TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL,
  created_at  INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
INSERT OR IGNORE INTO tokens (token_hash, user_id, created_at) SELECT token_hash, id, created_at FROM users;
CREATE INDEX IF NOT EXISTS idx_tokens_user ON tokens(user_id);

-- Fixed-window rate limiting for register/login (keyed by action + client IP).
CREATE TABLE IF NOT EXISTS rate_limits (
  key     TEXT NOT NULL,
  window  INTEGER NOT NULL,
  n       INTEGER NOT NULL,
  PRIMARY KEY (key, window)
);
