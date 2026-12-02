// Actions for Short Story Episodes: the reader's own state, their Pro
// subscription, and the episodes added to the catalog after launch.
//
// Ported handler-for-handler from the Muse-runtime original
// (server/src/actions.ts): same action names, same zod request/response
// shapes, same validation and error messages. The only changes are
// mechanical: `ctx.db()` is now the `db` from ./db.ts, `ctx.invalidateQueries()`
// is gone (the client invalidates its own react-query keys after mutations,
// exactly as the original App.tsx already does), and `paragraphs` is a
// jsonb column instead of JSON text.
//
// The original story catalog is fixed authored content shipped in the
// client bundle and in server/data/seed/stories.json; these actions
// persist reading progress (one row per series), bookmarks (one row per
// episode), the narrator voice and subscription (key/value settings), and
// any episodes added later via addEpisode.

import { and, asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "./db.js";
import * as schema from "./schema.js";
import type { DeviceContext } from "./device.js";

const progressShape = z.object({
  seriesId: z.string(),
  position: z.number().int(),
  finished: z.boolean(),
  updatedAt: z.string(),
});

// The narrator voices the reader can pick from; ids match the recorded
// narration catalog in client/src/narration.ts.
const narratorVoice = z.enum(["aria", "helio", "isabella", "magnus"]);
const DEFAULT_VOICE: z.infer<typeof narratorVoice> = "aria";
const VOICE_SETTING_KEY = "narrator_voice";

// Pro: the first episode of every series is free; every later episode
// needs Pro. Pro is $4.99/month or $39.99/year after a 7-day free trial.
// Subscribing is TEST MODE — no payment is processed; real billing
// connects when the app launches in the App Store / Google Play.
const subscriptionPlan = z.enum(["monthly", "yearly"]);
const subscriptionStatus = z.enum(["none", "trial", "pro"]);
const STATUS_KEY = "subscription_status";
const PLAN_KEY = "subscription_plan";
const STARTED_KEY = "subscription_started_at";
const TRIAL_DAYS = 7;

const subscriptionShape = z.object({
  status: subscriptionStatus,
  plan: subscriptionPlan.nullable(),
  startedAt: z.string().nullable(),
  trialEndsAt: z.string().nullable(),
  proAccess: z.boolean(),
});

export type Subscription = z.infer<typeof subscriptionShape>;

// Reads the subscription of ONE device (X-Device-Id). Settings rows
// are keyed (device_id, key); another device's rows are never read.
async function readSubscription(
  db: Db,
  deviceId: string,
): Promise<Subscription> {
  const rows = await db
    .select()
    .from(schema.readerSettings)
    .where(eq(schema.readerSettings.deviceId, deviceId));
  const byKey = new Map(rows.map((row) => [row.key, row.value]));
  const parsedStatus = subscriptionStatus.safeParse(byKey.get(STATUS_KEY));
  const status = parsedStatus.success ? parsedStatus.data : "none";
  const parsedPlan = subscriptionPlan.safeParse(byKey.get(PLAN_KEY));
  const plan = parsedPlan.success ? parsedPlan.data : null;
  const startedAt = byKey.get(STARTED_KEY) ?? null;
  if (status === "none" || !startedAt) {
    return {
      status: "none",
      plan: null,
      startedAt: null,
      trialEndsAt: null,
      proAccess: false,
    };
  }
  const startedMs = Date.parse(startedAt);
  if (status === "trial") {
    const trialEndsMs = startedMs + TRIAL_DAYS * 24 * 60 * 60 * 1000;
    return {
      status,
      plan,
      startedAt,
      trialEndsAt: new Date(trialEndsMs).toISOString(),
      proAccess: Date.now() < trialEndsMs,
    };
  }
  return { status, plan, startedAt, trialEndsAt: null, proAccess: true };
}

async function writeSetting(
  db: Db,
  deviceId: string,
  key: string,
  value: string,
): Promise<void> {
  await db
    .insert(schema.readerSettings)
    .values({ deviceId, key, value })
    .onConflictDoUpdate({
      target: [schema.readerSettings.deviceId, schema.readerSettings.key],
      set: { value },
    });
}

// The series the catalog ships with, and how many episodes each launched
// with. addEpisode numbers new episodes after the launch count, so a
// daily episode continues the serial instead of colliding with it.
const KNOWN_SERIES: Record<
  string,
  { prefix: string; launchEpisodes: number }
> = {
  "echoes-of-olympus": { prefix: "olympus", launchEpisodes: 4 },
  "kingdoms-and-prophets": { prefix: "kingdoms", launchEpisodes: 4 },
  "the-hollow-street-files": { prefix: "hollow", launchEpisodes: 4 },
  "tales-after-midnight": { prefix: "midnight", launchEpisodes: 4 },
};

const addedEpisodeShape = z.object({
  id: z.string(),
  seriesId: z.string(),
  number: z.number().int(),
  title: z.string(),
  hook: z.string(),
  readMinutes: z.number().int(),
  paragraphs: z.array(z.string()),
  cliffhanger: z.string(),
  createdAt: z.string(),
});

export type AddedEpisode = z.infer<typeof addedEpisodeShape>;

type AddedEpisodeRow = typeof schema.addedEpisodes.$inferSelect;

function toAddedEpisode(
  row: AddedEpisodeRow,
): z.infer<typeof addedEpisodeShape> {
  // jsonb returns the parsed array; tolerate a stored JSON string too
  // (e.g. rows written before the jsonb conversion).
  let paragraphs: string[] = [];
  const raw: unknown = row.paragraphs;
  if (Array.isArray(raw)) {
    paragraphs = raw.filter((p): p is string => typeof p === "string");
  } else if (typeof raw === "string") {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        paragraphs = parsed.filter((p): p is string => typeof p === "string");
      }
    } catch {
      paragraphs = [];
    }
  }
  return {
    id: row.id,
    seriesId: row.seriesId,
    number: row.number,
    title: row.title,
    hook: row.hook,
    readMinutes: row.readMinutes,
    paragraphs,
    cliffhanger: row.cliffhanger,
    createdAt: row.createdAt.toISOString(),
  };
}

export const getReadingStateRequest = z.object({});
export const getReadingStateResponse = z.object({
  progress: z.array(progressShape),
  bookmarks: z.array(z.string()),
  narratorVoice,
  addedEpisodes: z.array(addedEpisodeShape),
  subscription: subscriptionShape,
});
export type ReadingState = z.infer<typeof getReadingStateResponse>;

export const setNarratorVoiceRequest = z.object({ voice: narratorVoice });
export const setProgressRequest = z.object({
  seriesId: z.string().min(1).max(64),
  position: z.number().int().min(1).max(999),
  finished: z.boolean(),
});
export const toggleBookmarkRequest = z.object({
  episodeId: z.string().min(1).max(64),
});
export const subscribeProRequest = z.object({ plan: subscriptionPlan });
export const addEpisodeRequest = z.object({
  seriesId: z.string().min(1).max(64),
  title: z.string().trim().min(1).max(200),
  hook: z.string().trim().max(400).optional(),
  paragraphs: z.array(z.string().trim().min(1).max(6000)).min(1).max(40),
  cliffhanger: z.string().trim().min(1).max(2000),
  readMinutes: z.number().int().min(1).max(60).optional(),
});

export const actionHandlers = {
  getReadingState: {
    description:
      "Returns the reader's progress in every started series, all bookmarked episode ids, the chosen narrator voice, the episodes added to the catalog after launch, and the Pro subscription state.",
    request: getReadingStateRequest,
    response: getReadingStateResponse,
    async handler(db: Db, _args: z.infer<typeof getReadingStateRequest>, ctx: DeviceContext) {
      const progressRows = await db
        .select()
        .from(schema.seriesProgress)
        .where(eq(schema.seriesProgress.deviceId, ctx.deviceId))
        .orderBy(desc(schema.seriesProgress.updatedAt));
      const bookmarkRows = await db
        .select()
        .from(schema.bookmarks)
        .where(eq(schema.bookmarks.deviceId, ctx.deviceId))
        .orderBy(asc(schema.bookmarks.createdAt));
      const voiceRows = await db
        .select()
        .from(schema.readerSettings)
        .where(
          and(
            eq(schema.readerSettings.deviceId, ctx.deviceId),
            eq(schema.readerSettings.key, VOICE_SETTING_KEY),
          ),
        );
      const savedVoice = voiceRows[0]?.value;
      const parsedVoice = narratorVoice.safeParse(savedVoice);
      // Shared catalog: episodes added after launch are visible to
      // every device (added_episodes has no device_id).
      const episodeRows = await db
        .select()
        .from(schema.addedEpisodes)
        .orderBy(asc(schema.addedEpisodes.createdAt));
      return {
        progress: progressRows.map((row) => ({
          seriesId: row.seriesId,
          position: row.position,
          finished: row.finished,
          updatedAt: row.updatedAt.toISOString(),
        })),
        bookmarks: bookmarkRows.map((row) => row.episodeId),
        narratorVoice: parsedVoice.success ? parsedVoice.data : DEFAULT_VOICE,
        addedEpisodes: episodeRows.map(toAddedEpisode),
        subscription: await readSubscription(db, ctx.deviceId),
      };
    },
  },

  setNarratorVoice: {
    description:
      "Saves which narrator voice reads the stories aloud for this reader.",
    request: setNarratorVoiceRequest,
    response: z.object({ ok: z.literal(true) }),
    async handler(db: Db, args: z.infer<typeof setNarratorVoiceRequest>, ctx: DeviceContext): Promise<{ ok: true }> {
      await db
        .insert(schema.readerSettings)
        .values({ deviceId: ctx.deviceId, key: VOICE_SETTING_KEY, value: args.voice })
        .onConflictDoUpdate({
          target: [schema.readerSettings.deviceId, schema.readerSettings.key],
          set: { value: args.voice },
        });
      return { ok: true };
    },
  },

  setProgress: {
    description:
      "Saves how far the reader has gotten in one series: the episode number to resume at, and whether the series is finished.",
    request: setProgressRequest,
    response: z.object({ ok: z.literal(true) }),
    async handler(db: Db, args: z.infer<typeof setProgressRequest>, ctx: DeviceContext): Promise<{ ok: true }> {
      await db
        .insert(schema.seriesProgress)
        .values({
          deviceId: ctx.deviceId,
          seriesId: args.seriesId,
          position: args.position,
          finished: args.finished,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: [schema.seriesProgress.deviceId, schema.seriesProgress.seriesId],
          set: {
            position: args.position,
            finished: args.finished,
            updatedAt: new Date(),
          },
        });
      return { ok: true };
    },
  },

  toggleBookmark: {
    description:
      "Bookmarks an episode, or removes the bookmark if it is already bookmarked. Returns the new bookmarked state.",
    request: toggleBookmarkRequest,
    response: z.object({ bookmarked: z.boolean() }),
    async handler(db: Db, args: z.infer<typeof toggleBookmarkRequest>, ctx: DeviceContext) {
      const existing = await db
        .select()
        .from(schema.bookmarks)
        .where(
          and(
            eq(schema.bookmarks.deviceId, ctx.deviceId),
            eq(schema.bookmarks.episodeId, args.episodeId),
          ),
        );
      const found = existing.length > 0;
      if (found) {
        await db
          .delete(schema.bookmarks)
          .where(
            and(
              eq(schema.bookmarks.deviceId, ctx.deviceId),
              eq(schema.bookmarks.episodeId, args.episodeId),
            ),
          );
        return { bookmarked: false };
      }
      await db
        .insert(schema.bookmarks)
        .values({
          deviceId: ctx.deviceId,
          episodeId: args.episodeId,
          createdAt: new Date(),
        });
      return { bookmarked: true };
    },
  },

  startTrial: {
    description:
      "Starts the 7-day free trial of Short Story Episodes Pro. No payment is taken; the trial simply unlocks every episode for seven days.",
    request: z.object({}),
    response: z.object({ subscription: subscriptionShape }),
    async handler(db: Db, _args: Record<string, never>, ctx: DeviceContext) {
      const current = await readSubscription(db, ctx.deviceId);
      if (current.status !== "none") {
        return { subscription: current };
      }
      const now = new Date().toISOString();
      await writeSetting(db, ctx.deviceId, STATUS_KEY, "trial");
      await writeSetting(db, ctx.deviceId, STARTED_KEY, now);
      return { subscription: await readSubscription(db, ctx.deviceId) };
    },
  },

  subscribePro: {
    description:
      "Subscribes the reader to Short Story Episodes Pro on the monthly ($4.99) or yearly ($39.99) plan. TEST MODE: no payment is processed; real billing connects at App Store / Google Play launch.",
    request: subscribeProRequest,
    response: z.object({ subscription: subscriptionShape }),
    async handler(db: Db, args: z.infer<typeof subscribeProRequest>, ctx: DeviceContext) {
      const now = new Date().toISOString();
      await writeSetting(db, ctx.deviceId, STATUS_KEY, "pro");
      await writeSetting(db, ctx.deviceId, PLAN_KEY, args.plan);
      await writeSetting(db, ctx.deviceId, STARTED_KEY, now);
      return { subscription: await readSubscription(db, ctx.deviceId) };
    },
  },

  cancelSubscription: {
    description:
      "Cancels the reader's Pro trial or subscription (test mode), returning every series to its free first episode only.",
    request: z.object({}),
    response: z.object({ subscription: subscriptionShape }),
    async handler(db: Db, _args: Record<string, never>, ctx: DeviceContext) {
      await db
        .delete(schema.readerSettings)
        .where(
          and(
            eq(schema.readerSettings.deviceId, ctx.deviceId),
            eq(schema.readerSettings.key, STATUS_KEY),
          ),
        );
      await db
        .delete(schema.readerSettings)
        .where(
          and(
            eq(schema.readerSettings.deviceId, ctx.deviceId),
            eq(schema.readerSettings.key, PLAN_KEY),
          ),
        );
      await db
        .delete(schema.readerSettings)
        .where(
          and(
            eq(schema.readerSettings.deviceId, ctx.deviceId),
            eq(schema.readerSettings.key, STARTED_KEY),
          ),
        );
      return { subscription: await readSubscription(db, ctx.deviceId) };
    },
  },

  deleteAccount: {
    description:
      "Deletes the reader's account and all their data: reading progress, bookmarks, narrator preference, and subscription state. This is permanent and cannot be undone.",
    request: z.object({}),
    response: z.object({ ok: z.literal(true) }),
    async handler(db: Db, _args: Record<string, never>, ctx: DeviceContext): Promise<{ ok: true }> {
      // Deletes ONLY this device's data. added_episodes is shared catalog
      // and is untouched — one device deleting its account must not
      // remove episodes for everyone else.
      await db
        .delete(schema.seriesProgress)
        .where(eq(schema.seriesProgress.deviceId, ctx.deviceId));
      await db
        .delete(schema.bookmarks)
        .where(eq(schema.bookmarks.deviceId, ctx.deviceId));
      await db
        .delete(schema.readerSettings)
        .where(eq(schema.readerSettings.deviceId, ctx.deviceId));
      return { ok: true };
    },
  },

  addEpisode: {
    description:
      "Adds a new episode to the end of an existing series (used for the daily new episode). The episode number continues from the series' current length; the new episode is Pro like every episode after the first.",
    request: addEpisodeRequest,
    response: z.object({ episode: addedEpisodeShape }),
    // Shared catalog: the episode is visible to every device
    // (added_episodes has no device_id). The daily cron sends the
    // "system" identity for this; a device calling it directly adds to
    // the same shared catalog — there is no per-device episode.
    async handler(db: Db, args: z.infer<typeof addEpisodeRequest>) {
      const known = KNOWN_SERIES[args.seriesId];
      if (!known) {
        throw new Error(
          `Unknown series "${args.seriesId}". Episodes can only be added to an existing series.`,
        );
      }
      const existing = await db
        .select()
        .from(schema.addedEpisodes)
        .where(eq(schema.addedEpisodes.seriesId, args.seriesId));
      const number = known.launchEpisodes + existing.length + 1;
      const wordCount = args.paragraphs
        .join(" ")
        .split(/\s+/)
        .filter(Boolean).length;
      const readMinutes =
        args.readMinutes ??
        Math.max(1, Math.min(60, Math.round(wordCount / 180)));
      const [row] = await db
        .insert(schema.addedEpisodes)
        .values({
          id: `${known.prefix}-${number}`,
          seriesId: args.seriesId,
          number,
          title: args.title,
          hook: args.hook ?? "",
          readMinutes,
          paragraphs: args.paragraphs,
          cliffhanger: args.cliffhanger,
          createdAt: new Date(),
        })
        .returning();
      if (!row) throw new Error("The episode could not be saved.");
      return { episode: toAddedEpisode(row) };
    },
  },
};

export type ActionName = keyof typeof actionHandlers;
export type Actions = typeof actionHandlers;
