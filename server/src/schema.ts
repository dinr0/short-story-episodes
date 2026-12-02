// Drizzle schema for Short Story Episodes (Postgres).
//
// Converted from the original's drizzle-orm/sqlite-core schema:
//   integer PK autoincrement -> serial, timestamp_ms -> timestamp,
//   boolean mode -> boolean, paragraphs JSON text -> jsonb.
// The story catalog itself is NOT in the database: it ships as
// server/data/seed/stories.json (extracted from the original client
// bundle) and is read by the server at boot. These tables hold only the
// reader's own state plus episodes added after launch.
//
// Per-device anonymous isolation (ARCHITECTURE.md §9): every install
// sends X-Device-Id on every /actions call, and all reader-owned tables
// are keyed by (device_id, ...) — progress, bookmarks, and settings are
// per-device. added_episodes deliberately has NO device_id: episodes
// added after launch (daily cron, "system" identity) are shared catalog
// content visible to every device, like the 16 launch episodes.

import {
  boolean,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

// One row per (device, series) the reader has opened. `position` is the
// episode number (1-based) of the episode they should resume at — the
// next unread episode, or the last episode if the series is finished.
export const seriesProgress = pgTable(
  "series_progress",
  {
    // Owner device (X-Device-Id). Part of the composite primary key.
    deviceId: text("device_id").notNull(),
    seriesId: text("series_id").notNull(),
    position: integer("position").notNull().default(1),
    finished: boolean("finished").notNull().default(false),
    updatedAt: timestamp("updated_at")
      .notNull()
      .defaultNow()
      .$defaultFn(() => new Date()),
  },
  (t) => [primaryKey({ columns: [t.deviceId, t.seriesId] })],
);

// One row per (device, bookmarked episode).
export const bookmarks = pgTable(
  "bookmarks",
  {
    // Owner device (X-Device-Id). Part of the composite primary key.
    deviceId: text("device_id").notNull(),
    episodeId: text("episode_id").notNull(),
    createdAt: timestamp("created_at")
      .notNull()
      .defaultNow()
      .$defaultFn(() => new Date()),
  },
  (t) => [primaryKey({ columns: [t.deviceId, t.episodeId] })],
);

// Per-device settings as key/value rows. Holds "narrator_voice" — the
// id of the voice the reader picked to read the stories aloud (see
// client/src/narration.ts for the voice catalog) — and the Pro
// subscription keys: "subscription_status" ("trial" | "pro"),
// "subscription_plan" ("monthly" | "yearly") and "subscription_started_at"
// (ISO instant the trial or subscription began).
export const readerSettings = pgTable(
  "reader_settings",
  {
    // Owner device (X-Device-Id). Part of the composite primary key.
    deviceId: text("device_id").notNull(),
    key: text("key").notNull(),
    value: text("value").notNull(),
  },
  (t) => [primaryKey({ columns: [t.deviceId, t.key] })],
);

// Episodes added after launch (one new episode per series per day, via the
// addEpisode action). The original catalog ships in the client bundle /
// seed JSON; these rows extend a series beyond it. `paragraphs` is a JSON
// array of paragraph strings, in reading order.
//
// SHARED catalog: no device_id. An episode added by the daily cron (or
// by any caller of addEpisode) is visible to every device.
export const addedEpisodes = pgTable("added_episodes", {
  id: text("id").primaryKey(),
  seriesId: text("series_id").notNull(),
  number: integer("number").notNull(),
  title: text("title").notNull(),
  hook: text("hook").notNull().default(""),
  readMinutes: integer("read_minutes").notNull().default(3),
  paragraphs: jsonb("paragraphs").$type<string[]>().notNull(),
  cliffhanger: text("cliffhanger").notNull(),
  createdAt: timestamp("created_at")
    .notNull()
    .defaultNow()
    .$defaultFn(() => new Date()),
});
