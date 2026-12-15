-- Anonymous users: the bearer token is only stored as a SHA-256 hash.
CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY,
  token_hash  TEXT NOT NULL UNIQUE,
  created_at  INTEGER NOT NULL
);

-- One row per progress item (lesson:<id>, drill:<n>, meta:<field>), last-write-wins.
CREATE TABLE IF NOT EXISTS items (
  user_id     TEXT NOT NULL,
  key         TEXT NOT NULL,
  value       TEXT NOT NULL,          -- JSON
  updated_at  INTEGER NOT NULL,       -- client clock, used for LWW conflict resolution
  server_ts   INTEGER NOT NULL,       -- server clock, used as pull cursor
  PRIMARY KEY (user_id, key),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_items_cursor ON items(user_id, server_ts);
