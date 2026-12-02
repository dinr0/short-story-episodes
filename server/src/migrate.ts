// Applies SQL migrations in server/src/migrations/*.sql, in filename
// order, tracking applied files in a `migrations` table so re-runs are
// no-ops. `npm run db:migrate`.
//
// Run from the repo root (tsx server/src/migrate.ts) or from the compiled
// build (node dist/server/migrate.js).

import "dotenv/config";
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { pool } from "./db.js";

async function main(): Promise<void> {
  const here = dirname(fileURLToPath(import.meta.url));
  const dir = join(here, "migrations");
  const files = readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort();
  if (files.length === 0) {
    console.log("No migrations found.");
    return;
  }
  await pool.query(`
    CREATE TABLE IF NOT EXISTS migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMP NOT NULL DEFAULT NOW()
    )
  `);
  for (const file of files) {
    const already = await pool.query(
      "SELECT 1 FROM migrations WHERE name = $1",
      [file],
    );
    if (already.rowCount && already.rowCount > 0) {
      console.log(`Skipped (already applied): ${file}`);
      continue;
    }
    const sql = readFileSync(join(dir, file), "utf8");
    await pool.query(sql);
    await pool.query("INSERT INTO migrations (name) VALUES ($1)", [file]);
    console.log(`Applied: ${file}`);
  }
  console.log("Migrations up to date.");
}

main()
  .catch((err) => {
    console.error("Migration failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
