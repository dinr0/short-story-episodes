// Blob adapter (ARCHITECTURE.md §1/§6).
//
// This app needs no blob storage beyond the media bundled with the client
// build: the 64 narration mp3s, 4 covers and 4 videos ship as Vite assets
// and are served with the client. The adapter below exists for the shared
// contract (and for future episode media): `local` disk (default,
// BLOB_DIR, default ./data/blobs) or `s3` (S3-compatible, env-configured).
// Files are served at GET /blobs/:key. Without S3 env vars, s3 mode
// returns a clean BLOB_NOT_CONFIGURED error instead of failing obscurely.

import { createReadStream, existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";

export type BlobStorage = "local" | "s3";

export function blobStorage(): BlobStorage {
  return process.env.BLOB_STORAGE === "s3" ? "s3" : "local";
}

export function blobDir(): string {
  return resolve(process.env.BLOB_DIR ?? "./data/blobs");
}

export function blobConfigured(): boolean {
  if (blobStorage() === "local") return true;
  return Boolean(
    process.env.S3_BUCKET &&
      process.env.S3_ACCESS_KEY_ID &&
      process.env.S3_SECRET_ACCESS_KEY,
  );
}

function safeKey(key: string): string {
  // Reject absolute paths and parent-directory escapes.
  const cleaned = key.replace(/^\/+/, "");
  const resolved = resolve(blobDir(), cleaned);
  if (!resolved.startsWith(blobDir() + "/") && resolved !== blobDir()) {
    throw new Error(`Invalid blob key: ${key}`);
  }
  return resolved;
}

export async function putBlob(key: string, data: Buffer): Promise<string> {
  if (blobStorage() === "s3") {
    throw new Error(
      "BLOB_NOT_CONFIGURED: S3 blob storage is not wired in this build; set BLOB_STORAGE=local or provide S3 env vars and an S3 client.",
    );
  }
  const path = safeKey(key);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, data);
  return key;
}

export function blobExists(key: string): boolean {
  if (blobStorage() !== "local") return false;
  try {
    return existsSync(safeKey(key));
  } catch {
    return false;
  }
}

export function blobReadStream(key: string) {
  return createReadStream(safeKey(key));
}

export function blobUrl(key: string): string {
  return `/blobs/${key}`;
}
