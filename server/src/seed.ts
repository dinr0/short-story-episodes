// Idempotent seed — `npm run db:seed`.
//
// The launch catalog (4 series x 4 episodes) is FILE-based, not DB-based:
// it ships as server/data/seed/stories.json and the server loads it at
// boot; the client bundle also ships it in client/src/stories.ts. That
// matches the original, where the 16 episodes lived in code and only
// post-launch episodes lived in the store (added_episodes).
//
// So this script does NOT insert catalog rows — there is nothing to
// insert, and a second run must add 0 rows. It validates the seed file
// (4 series / 16 episodes, every paragraph present), verifies the
// database is migrated (the 4 reader-state tables exist), and reports the
// counts. Re-running it is a no-op by design; added episodes are created
// only through the addEpisode action, never by seeding.

import "dotenv/config";
import { catalogCounts, loadCatalog } from "./catalog.js";
import { pool } from "./db.js";

const EXPECTED_TABLES = [
  "series_progress",
  "bookmarks",
  "reader_settings",
  "added_episodes",
];

async function main(): Promise<void> {
  const catalog = loadCatalog();
  const counts = catalogCounts(catalog);
  if (counts.series !== 4 || counts.episodes !== 16) {
    throw new Error(
      `Seed catalog mismatch: expected 4 series / 16 episodes, got ${counts.series} / ${counts.episodes}`,
    );
  }
  for (const series of catalog) {
    if (series.episodes.length !== 4) {
      throw new Error(
        `Series ${series.id} has ${series.episodes.length} episodes, expected 4`,
      );
    }
  }

  const tables = await pool.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'",
  );
  const present = new Set(tables.rows.map((r) => r.table_name as string));
  const missing = EXPECTED_TABLES.filter((t) => !present.has(t));
  if (missing.length > 0) {
    throw new Error(
      `Database is not migrated: missing tables ${missing.join(", ")}. Run \`npm run db:migrate\` first.`,
    );
  }

  const added = await pool.query("SELECT COUNT(*)::int AS n FROM added_episodes");
  console.log(
    `Seed catalog verified: ${counts.series} series, ${counts.episodes} episodes, ${counts.paragraphs} paragraphs (file-based, 0 rows inserted).`,
  );
  console.log(
    `Database: ${EXPECTED_TABLES.length} tables present; added_episodes rows: ${added.rows[0]?.n ?? 0} (seed adds 0 — re-running this script is a no-op).`,
  );
}

main()
  .catch((err) => {
    console.error("Seed failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
