// The launch story catalog.
//
// The catalog is fixed authored content. It ships as
// server/data/seed/stories.json (extracted verbatim from the original
// client/src/stories.ts by scripts/extract-stories.mjs — 4 series x 4
// episodes) and is loaded at boot. The client bundle ALSO ships the same
// catalog in client/src/stories.ts (unchanged from the original), so the
// UI renders the launch episodes even before any server state loads.
// Episodes added after launch live in Postgres (added_episodes) and are
// merged in by getReadingState, exactly as the original did.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export interface CatalogEpisode {
  id: string;
  number: number;
  title: string;
  hook: string;
  readMinutes: number;
  paragraphs: string[];
  cliffhanger: string;
}

export interface CatalogSeries {
  id: string;
  title: string;
  genre: string;
  tagline: string;
  sourceNote: string;
  cover: string;
  coverAlt: string;
  video: string;
  episodes: CatalogEpisode[];
}

let cached: CatalogSeries[] | null = null;

export function loadCatalog(): CatalogSeries[] {
  if (cached) return cached;
  const here = dirname(fileURLToPath(import.meta.url));
  // Compiled (dist/server/catalog.js, build copies server/data alongside):
  //   dist/server/data/seed/stories.json
  // Source run via tsx (server/src/catalog.ts):
  //   server/data/seed/stories.json
  const candidates = [
    join(here, "data/seed/stories.json"),
    join(here, "../data/seed/stories.json"),
  ];
  let lastError: unknown = null;
  for (const path of candidates) {
    try {
      const parsed: unknown = JSON.parse(readFileSync(path, "utf8"));
      if (!Array.isArray(parsed)) throw new Error("catalog is not an array");
      cached = parsed as CatalogSeries[];
      return cached;
    } catch (err) {
      lastError = err;
    }
  }
  throw new Error(
    `Could not load the story catalog (server/data/seed/stories.json): ${lastError instanceof Error ? lastError.message : String(lastError)}`,
  );
}

export function catalogCounts(catalog: CatalogSeries[]): {
  series: number;
  episodes: number;
  paragraphs: number;
} {
  return {
    series: catalog.length,
    episodes: catalog.reduce((n, s) => n + s.episodes.length, 0),
    paragraphs: catalog.reduce(
      (n, s) => n + s.episodes.reduce((m, e) => m + e.paragraphs.length, 0),
      0,
    ),
  };
}
