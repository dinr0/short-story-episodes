// Express bootstrap: serves the Vite-built client + POST /actions RPC +
// GET /health + GET /blobs/:key + POST /webhooks/revenuecat, on one origin.
// Listens on PORT (default 3000).

import "dotenv/config";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { z } from "zod";
import { actionHandlers, type ActionName } from "./actions.js";
import { blobExists, blobReadStream, blobUrl } from "./blobs.js";
import {
  billingConfigured,
  revenueCatEventToStatus,
  verifyRevenueCatWebhook,
} from "./billing.js";
import { catalogCounts, loadCatalog } from "./catalog.js";
import { db, pingDb } from "./db.js";
import { parseDeviceId, type DeviceContext } from "./device.js";

const app = express();
app.use(express.json({ limit: "2mb" }));

// Fail fast in production without a session secret (ARCHITECTURE.md §6).
if (process.env.NODE_ENV === "production" && !process.env.SESSION_SECRET) {
  throw new Error(
    "SESSION_SECRET is required when NODE_ENV=production. Set it in the environment (see .env.example).",
  );
}

app.get("/health", async (_req: Request, res: Response) => {
  const dbOk = await pingDb();
  if (!dbOk) {
    res.status(503).json({ ok: false, db: "down" });
    return;
  }
  res.json({ ok: true, db: "ok" });
});

// Blob serving (local adapter; see blobs.ts). Media for the launch
// catalog is bundled with the client build, so this route is for future
// episode media and uploads, not for the 64 mp3s.
app.get("/blobs/:key", (req: Request, res: Response) => {
  const key = req.params.key as string;
  if (!blobExists(key)) {
    res.status(404).json({ error: { code: "NOT_FOUND", message: `No blob: ${key}` } });
    return;
  }
  res.setHeader("Content-Type", "application/octet-stream");
  blobReadStream(key).pipe(res);
});

// RevenueCat webhook stub (billing.ts). Without a configured secret the
// endpoint reports BILLING_NOT_CONFIGURED; with one it verifies the
// bearer token and acknowledges known event types. No subscription state
// is written from webhooks yet — test-mode actions own that until real
// store billing is wired at launch.
app.post("/webhooks/revenuecat", (req: Request, res: Response) => {
  if (!billingConfigured()) {
    res.status(503).json({
      error: {
        code: "BILLING_NOT_CONFIGURED",
        message:
          "RevenueCat billing is not configured: set REVENUECAT_WEBHOOK_SECRET to enable the webhook.",
      },
    });
    return;
  }
  if (!verifyRevenueCatWebhook(req.headers.authorization)) {
    res.status(401).json({
      error: { code: "UNAUTHORIZED", message: "Invalid webhook signature." },
    });
    return;
  }
  const eventType =
    typeof req.body?.type === "string" ? req.body.type : "unknown";
  const status = revenueCatEventToStatus(eventType);
  res.json({ ok: true, eventType, mappedStatus: status });
});

// POST /actions — the RPC contract from the original (ARCHITECTURE.md §3):
// body { action, args }; success returns the action's response object;
// errors return { error: { code, message } } with 400 validation,
// 404 unknown action, 503 not-configured.
app.post("/actions", async (req: Request, res: Response) => {
  const body: unknown = req.body;
  if (!body || typeof body !== "object") {
    res.status(400).json({
      error: { code: "VALIDATION_ERROR", message: "Request body must be a JSON object." },
    });
    return;
  }
  const { action, args } = body as { action?: unknown; args?: unknown };
  if (typeof action !== "string" || !(action in actionHandlers)) {
    res.status(404).json({
      error: {
        code: "UNKNOWN_ACTION",
        message: `Unknown action: ${String(action)}`,
      },
    });
    return;
  }
  // Per-device isolation (ARCHITECTURE.md §9): every /actions call must
  // carry X-Device-Id. A missing or malformed ID is rejected (400
  // DEVICE_ID_REQUIRED) — the server never silently shares state between
  // devices, and never invents an account for a caller that failed to
  // persist its own ID.
  const device = parseDeviceId(req);
  if (!device) {
    res.status(400).json({
      error: {
        code: "DEVICE_ID_REQUIRED",
        message:
          "Send your anonymous device ID in the X-Device-Id header: a UUID generated on first launch and stored on the device. Requests without a valid device ID are rejected so devices never share state.",
      },
    });
    return;
  }
  const handler = actionHandlers[action as ActionName];
  let parsedArgs: unknown;
  try {
    parsedArgs = handler.request.parse(args ?? {});
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({
        error: {
          code: "VALIDATION_ERROR",
          message: err.issues
            .map((i) => `${i.path.join(".") || "args"}: ${i.message}`)
            .join("; "),
        },
      });
      return;
    }
    throw err;
  }
  try {
    const result = await (
      handler.handler as (
        database: typeof db,
        args: never,
        ctx: DeviceContext,
      ) => Promise<unknown>
    )(db, parsedArgs as never, device);
    // Validate the response shape before sending (mirrors the original's
    // response zod schemas).
    const validated = handler.response.parse(result);
    res.json(validated);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Action failed.";
    // Known domain errors (e.g. addEpisode's unknown-series message) are
    // client errors; anything else is a server error.
    const isClientError =
      message.startsWith("Unknown series ") ||
      message === "The episode could not be saved.";
    res.status(isClientError ? 400 : 500).json({
      error: {
        code: isClientError ? "VALIDATION_ERROR" : "ACTION_FAILED",
        message,
      },
    });
  }
});

// Static client (Vite build output). In dev (tsx) the client may not be
// built yet — the API above still works; the UI needs `npm run build`.
const here = dirname(fileURLToPath(import.meta.url));
const clientDist = join(here, "../../client/dist");
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get("/{*splat}", (_req: Request, res: Response) => {
    res.sendFile(join(clientDist, "index.html"));
  });
} else {
  console.warn(
    `Client build not found at ${clientDist} — run \`npm run build:client\` to serve the UI. API routes still work.`,
  );
}

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: err.message || "Internal error." },
  });
});

const port = Number(process.env.PORT ?? 3000);
const catalog = loadCatalog();
const counts = catalogCounts(catalog);
app.listen(port, () => {
  console.log(
    `Short Story Episodes listening on :${port} — catalog: ${counts.series} series, ${counts.episodes} episodes, ${counts.paragraphs} paragraphs. GET /health, POST /actions.`,
  );
  console.log(`Blob URL helper (unused by launch media): ${blobUrl("<key>")}`);
});
