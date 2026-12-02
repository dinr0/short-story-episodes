# Short Story Episodes — standalone rebuild

Standalone Node 20+ + Postgres + Vite rebuild of the Short Story Episodes
app, re-platformed from the Muse-runtime fullstack artifact (which cannot
be exported — see `~/workspace/apps-launch/export-answer.md` §2/§3). Same
features, same copy, same prices, same `POST /actions` RPC contract.

## What it is

- **4 series × 4 episodes** — Echoes of Olympus, Kingdoms & Prophets,
  The Hollow Street Files, Tales After Midnight. Every paragraph and
  cliffhanger verbatim from the original catalog.
- **4 narrator voices** — Aria (warm American), Helio (gentle American),
  Isabella (soothing British), Magnus (deep regal British) — with the
  **64 pre-recorded mp3s** (16 episodes × 4 voices) bundled with the
  client, plus 4 covers (`.webp`) and 4 animated series videos (`.mp4`).
- **Listen panel** (play/pause/seek), progress + bookmarks saved
  server-side, animated series videos in the reader and series headers.
- **Pro: $4.99/mo or $39.99/yr, 7-day free trial.** First episode of
  every series is free; later episodes need Pro. **TEST MODE** — no
  payment is processed; real billing (RevenueCat / App Store / Google
  Play) connects at launch.
- **Daily episodes:** `addEpisode` adds a numbered episode to an
  existing series (continues after the 4 launch episodes — #5, #6, …).
  New episodes are **text-only until narration is recorded** (see below).

## Stack

Node 20+ (Node 24 on this VM), TypeScript, Express 5 server serving the
Vite-built client + API on one origin (`PORT`, default 3000),
Postgres via Drizzle ORM (`drizzle-orm/pg-core` + `pg`), zod validation.
No `@hatch/space-sdk` anywhere — the client uses a plain fetch RPC
client (`client/src/api.ts`).

## Repo layout

```
package.json            # one package.json: server + client deps, all scripts
server/src/
  index.ts              # Express bootstrap: static client, /actions, /blobs, /health, /webhooks
  actions.ts            # 9 action handlers (same names/shapes as the original)
  schema.ts             # Drizzle pg-core schema (converted from sqlite-core)
  db.ts                 # pg pool + drizzle instance from DATABASE_URL
  catalog.ts            # loads the launch catalog (seed JSON) at boot
  blobs.ts              # blob adapter (local | s3) — launch media is bundled, not blobbed
  ai.ts                 # AI/TTS adapter — stubs returning NOT_CONFIGURED without a key
  billing.ts            # RevenueCat webhook stub + entitlement mapping
  seed.ts               # idempotent seed check (`npm run db:seed`)
  migrate.ts            # applies migrations, tracks them in a `migrations` table
  migrations/0001_init.sql
server/data/seed/
  stories.json          # the 16 episodes, extracted from the original stories.ts
client/
  index.html            # Vite entry
  vite.config.ts
  src/                  # copied from the original client/src, SDK coupling replaced (§4)
  src/assets/           # 64 mp3s, 4 covers, 4 videos — copied verbatim
scripts/
  extract-stories.mjs   # extracts stories.json from the original stories.ts
```

## Seed-data choice (documented)

The launch catalog is **file-based, not DB-based** — exactly like the
original, where the 16 episodes lived in `client/src/stories.ts` and only
post-launch episodes lived in the store (`added_episodes`). The catalog
ships twice: as `server/data/seed/stories.json` (extracted verbatim by
`scripts/extract-stories.mjs`, which the server loads at boot) and in the
client bundle (`client/src/stories.ts`, unchanged), so the UI renders the
launch episodes even before server state loads. `getReadingState` merges
`added_episodes` from Postgres, exactly as the original did.

`npm run db:seed` therefore inserts **0 rows** — it validates the seed
file (4 series / 16 episodes / 97 paragraphs) and that the 4 tables
exist, and reports the counts. Re-running it is a no-op by design.
Added episodes are created only through the `addEpisode` action, never
by seeding.

## Media

No blob adapter is needed beyond serving the bundled media via the
client build: the 64 mp3s, 4 covers and 4 videos are Vite assets under
`client/src/assets/` and are served with the client (hashed filenames in
`client/dist/assets/`). `server/src/blobs.ts` + `GET /blobs/:key` exist
for future episode media only.

## TTS for future episodes

`server/src/ai.ts` exposes `synthesizeNarration()` behind
`TTS_PROVIDER` / `OPENAI_API_KEY`. **Without a key it returns
`TTS_NOT_CONFIGURED`** — the 64 launch recordings always play from
bundled assets and never call it. New daily episodes are text-only until
narration is recorded and bundled with the client build, the same way
the 64 launch mp3s were made.

## Billing

Test-mode `startTrial` / `subscribePro` / `cancelSubscription` are kept
exactly as in the original (they only write `reader_settings` rows).
`POST /webhooks/revenuecat` is a stub: without
`REVENUECAT_WEBHOOK_SECRET` it returns 503 `BILLING_NOT_CONFIGURED`;
with one it verifies the bearer token and acknowledges the event.
Real store billing replaces test mode at launch.

## Run locally

```sh
cp .env.example .env        # set DATABASE_URL (local: postgres://postgres@localhost:5432/stories_dev)
npm ci
npm run build               # server tsc + Vite client build
npm run db:migrate          # applies server/src/migrations/0001_init.sql
npm run db:seed             # validates the catalog: 4 series, 16 episodes (adds 0 rows)
npm start                   # serves the app on $PORT (default 3000)
curl localhost:3000/health  # {"ok":true,"db":"ok"}
```

Dev (server only, client needs a build first for the UI):

```sh
npm run dev                 # tsx watch server/src/index.ts
```

## API

`POST /actions` with `{ "action": "<name>", "args": {...} }`.
Success returns the action's response object; errors return
`{ "error": { "code", "message" } }` (400 validation, 404 unknown
action, 503 not-configured). **Every call must carry the
`X-Device-Id` header** — the install's anonymous device ID (see
"Per-device isolation" below). Without a valid device ID the server
answers `400 DEVICE_ID_REQUIRED` and never shares state between
devices. The 9 actions, unchanged from the
original: `getReadingState`, `setNarratorVoice`, `setProgress`,
`toggleBookmark`, `startTrial`, `subscribePro`, `cancelSubscription`,
`deleteAccount`, `addEpisode` (numbers new episodes after the 4 launch
episodes per series; unknown series → `Unknown series "<id>". Episodes
can only be added to an existing series.`).

## Per-device isolation (Dec 1, 2026 — ARCHITECTURE.md §9)

Every install gets an anonymous device ID (`crypto.randomUUID`,
stored in `localStorage` as `short-story-episodes-device-id`, sent as
the `X-Device-Id` header on every `/actions` call). The server scopes
all reader-owned data by it: progress, bookmarks, narrator voice, Pro
subscription. Two installs never see each other's data; a reinstall
(fresh ID) starts with a fresh, empty account — there is no sign-in
and no recovery of a previous install's data.

The story catalog stays shared: the 16 launch episodes plus episodes
added later via `addEpisode` are visible to every device
(`added_episodes` has no `device_id`). The daily `addEpisode` cron
sends `X-Device-Id: system`. `deleteAccount` deletes only that
device's progress/bookmarks/settings and leaves the shared episodes
intact.

## Deploy

```sh
docker build -t short-story-episodes .
docker run -e DATABASE_URL=... -e SESSION_SECRET=... -p 3000:3000 short-story-episodes
```

Or Render via `render.yaml` (web service + Postgres; set
`SESSION_SECRET` in the dashboard — it is generated there, never in
the file). The start command runs migrations + seed before `npm start`.

### Deploy (Render free tier) — `render.free.yaml`

Same blueprint with `plan: free` for the web service and Postgres ($0).
What changed and why:

- **Only the plans changed** (starter → free) plus `healthCheckPath:
  /health` was added (the base file omits it; the endpoint exists).
  The start command is unchanged: migrate + seed on every boot.
- **One free Postgres per Render workspace.** Deploy this app in its own
  workspace, or share one Postgres instance between the two apps — see
  `~/workspace/apps-launch/free-deploy-runbook.md` §3 (the two apps must
  NOT share a single database as-is: both migrate scripts use a
  `migrations` table and the same `0001_init.sql` filename).
- **Free Postgres expires 30 days after creation** (14-day grace to
  upgrade, then Render deletes it with all data). Free web services sleep
  after 15 min idle (~1 min cold start) and share 750 free instance
  hours/month per workspace. The 64 mp3s / 4 covers / 4 videos are bundled
  in the client build, so they survive restarts; only database rows
  (progress, bookmarks, added episodes) live in Postgres. Full limits +
  verification commands: `~/workspace/apps-launch/free-deploy-runbook.md`.
- **`.gitignore` fix (Dec 1):** the old unanchored `data/` pattern also
  ignored `server/data/seed/stories.json` — the seed catalog would never
  have reached GitHub and `db:seed` would have failed on Render. It is now
  `/data/` (repo-root runtime blob dir only).

## Verification (ARCHITECTURE.md §7)

1. `npm ci && npm run build` — passes (server `tsc`, client `vite build`).
2. `npm run db:migrate && npm run db:seed` — 4 series / 16 episodes;
   second seed run adds 0.
3. `npm start`; `GET /health` → `{"ok":true,"db":"ok"}`.
4. `POST /actions` smoke tests (every call needs an `X-Device-Id`
   header — see "Per-device isolation" above; without one the server
   answers 400 `DEVICE_ID_REQUIRED`): `getReadingState`,
   `setProgress`, `toggleBookmark`, `setNarratorVoice`, `startTrial`
   (trial state + `trialEndsAt`), `addEpisode` (creates episode #5),
   `deleteAccount` (clears state).
5. Client loads from the built bundle; no `@hatch/space-sdk` import
   remains anywhere in the repo.
6. `docker build` succeeds.

## Store identity (decided Dec 1 ~21:40, Play Console)

- **Package name: `com.dinr0.shortstoryepisodes`** — approved by Dinero,
  anchored to his Play developer name "Dinr0" (the `simmerandstory.com`
  domain is not yet owned, so the package is NOT domain-derived). The Play
  Console app is being created with this package name; it is permanent and
  must match the Capacitor `appId` and the RevenueCat Android app exactly.
  The domain is still needed for hosting subdomains + privacy-policy URLs,
  but it does not change this package name.

Verified results for this build are in the build report delivered with
this repo (see the parent agent's handoff); re-run the steps above to
re-verify on a fresh checkout.
