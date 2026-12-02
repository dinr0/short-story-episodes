// Extract the launch story catalog from the original client source
// (client/src/stories.ts in the Muse-runtime app) into
// server/data/seed/stories.json.
//
// The catalog lives in code in the original, not in its database, so it is
// extracted — never hand-copied — by this script: it strips the asset
// import lines, replaces the cover/video import identifiers with their
// asset paths, evaluates the SERIES array literal, and writes JSON.
//
// Usage: node scripts/extract-stories.mjs [stories.ts path] [out path]
// Defaults point at the read-only original and server/data/seed/stories.json.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");
const srcPath =
  process.argv[2] ??
  resolve(
    process.env.HOME ?? "~",
    "workspace/ts-spaces/short-story-episodes/client/src/stories.ts",
  );
const outPath =
  process.argv[3] ?? resolve(repoRoot, "server/data/seed/stories.json");

const ASSET_PATHS = {
  coverOlympus: "./assets/cover-olympus.webp",
  coverKingdoms: "./assets/cover-kingdoms.webp",
  coverHollowStreet: "./assets/cover-hollow-street.webp",
  coverMidnightTales: "./assets/cover-midnight-tales.webp",
  videoOlympus: "./assets/video-olympus.mp4",
  videoKingdoms: "./assets/video-kingdoms.mp4",
  videoHollowStreet: "./assets/video-hollow-street.mp4",
  videoMidnightTales: "./assets/video-midnight-tales.mp4",
};

const src = readFileSync(srcPath, "utf8");

// 1. Drop the import lines (asset imports + nothing else is imported).
const noImports = src
  .split("\n")
  .filter((line) => !line.trimStart().startsWith("import "))
  .join("\n");

// 2. Take only the SERIES array literal, up to the closing "];" that ends
//    it (the first occurrence of "\n];" after the declaration).
const start = noImports.indexOf("export const SERIES");
if (start === -1) throw new Error("SERIES declaration not found in stories.ts");
const arrayStart = noImports.indexOf("[", start);
const arrayEnd = noImports.indexOf("\n];", arrayStart);
if (arrayStart === -1 || arrayEnd === -1) {
  throw new Error("Could not find the end of the SERIES array literal");
}
let literal = noImports.slice(arrayStart, arrayEnd + 2); // through the closing "]"

// 3. Replace each asset identifier with its quoted asset path.
for (const [ident, path] of Object.entries(ASSET_PATHS)) {
  literal = literal.replaceAll(new RegExp(`\\b${ident}\\b`, "g"), JSON.stringify(path));
}

// 4. Evaluate the literal in isolation (it contains only string literals,
//    numbers, arrays and objects — no function calls or identifiers left).
const SERIES = new Function(`return (${literal});`)();

// 5. Verify against the source before writing anything.
const seriesCount = SERIES.length;
const episodeCount = SERIES.reduce((n, s) => n + s.episodes.length, 0);
const paragraphCounts = {};
for (const s of SERIES) {
  for (const e of s.episodes) paragraphCounts[e.id] = e.paragraphs.length;
}
if (seriesCount !== 4) throw new Error(`Expected 4 series, got ${seriesCount}`);
if (episodeCount !== 16) throw new Error(`Expected 16 episodes, got ${episodeCount}`);
for (const s of SERIES) {
  if (!s.id || !s.title || !s.cover || !s.video) {
    throw new Error(`Series missing fields: ${JSON.stringify(s).slice(0, 120)}`);
  }
  for (const e of s.episodes) {
    if (!e.id || !e.title || !Array.isArray(e.paragraphs) || e.paragraphs.length === 0 || !e.cliffhanger) {
      throw new Error(`Episode missing fields: ${e.id ?? JSON.stringify(e).slice(0, 120)}`);
    }
  }
}

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, JSON.stringify(SERIES, null, 2) + "\n", "utf8");

console.log(`Wrote ${outPath}`);
console.log(`Series: ${seriesCount}, episodes: ${episodeCount}`);
for (const s of SERIES) {
  console.log(
    `  ${s.id}: ${s.episodes.length} episodes ` +
      s.episodes.map((e) => `${e.id}=${e.paragraphs.length}p`).join(" "),
  );
}
console.log("Paragraph counts per episode:", JSON.stringify(paragraphCounts));
