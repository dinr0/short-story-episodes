-- 0001_init.sql — Short Story Episodes, Postgres.
-- Converted from the original's SQLite Drizzle migrations:
-- series_progress, bookmarks, reader_settings, added_episodes.
-- paragraphs is jsonb (was JSON text in SQLite).

CREATE TABLE IF NOT EXISTS series_progress (
  series_id TEXT PRIMARY KEY,
  position INTEGER NOT NULL DEFAULT 1,
  finished BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bookmarks (
  episode_id TEXT PRIMARY KEY,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reader_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS added_episodes (
  id TEXT PRIMARY KEY,
  series_id TEXT NOT NULL,
  number INTEGER NOT NULL,
  title TEXT NOT NULL,
  hook TEXT NOT NULL DEFAULT '',
  read_minutes INTEGER NOT NULL DEFAULT 3,
  paragraphs JSONB NOT NULL,
  cliffhanger TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS added_episodes_series_id_idx
  ON added_episodes (series_id);
