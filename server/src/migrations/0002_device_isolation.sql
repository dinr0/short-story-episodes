-- 0002_device_isolation.sql — per-device anonymous isolation
-- (ARCHITECTURE.md §9). Every install sends X-Device-Id; all
-- reader-owned state is keyed by (device_id, ...).
--
-- series_progress, bookmarks, reader_settings: the single-column primary
-- keys (series_id / episode_id / key) become composite keys
-- (device_id, series_id / episode_id / key). added_episodes is SHARED
-- catalog and is deliberately untouched — it has no device_id.
--
-- Legacy pre-isolation rows (device_id NULL) belong to NO device and
-- cannot be attributed to one, so they are dropped by this migration.
-- The apps are not deployed yet and the dev database holds no reader
-- state (verified: 0 rows in all three tables before this migration),
-- so nothing a real user created is lost.
-- The DELETEs below are therefore no-ops on every database that exists
-- today, and the fail-safe for any database that does hold legacy rows.

ALTER TABLE series_progress ADD COLUMN IF NOT EXISTS device_id TEXT;
ALTER TABLE bookmarks ADD COLUMN IF NOT EXISTS device_id TEXT;
ALTER TABLE reader_settings ADD COLUMN IF NOT EXISTS device_id TEXT;

DELETE FROM series_progress WHERE device_id IS NULL;
DELETE FROM bookmarks WHERE device_id IS NULL;
DELETE FROM reader_settings WHERE device_id IS NULL;

ALTER TABLE series_progress ALTER COLUMN device_id SET NOT NULL;
ALTER TABLE bookmarks ALTER COLUMN device_id SET NOT NULL;
ALTER TABLE reader_settings ALTER COLUMN device_id SET NOT NULL;

ALTER TABLE series_progress DROP CONSTRAINT IF EXISTS series_progress_pkey;
ALTER TABLE series_progress ADD PRIMARY KEY (device_id, series_id);

ALTER TABLE bookmarks DROP CONSTRAINT IF EXISTS bookmarks_pkey;
ALTER TABLE bookmarks ADD PRIMARY KEY (device_id, episode_id);

ALTER TABLE reader_settings DROP CONSTRAINT IF EXISTS reader_settings_pkey;
ALTER TABLE reader_settings ADD PRIMARY KEY (device_id, key);
