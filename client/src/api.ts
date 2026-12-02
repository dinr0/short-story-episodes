// Typed RPC client — local fetch replacement for the original's
// `createActionClient` from `@hatch/space-sdk/client` (ARCHITECTURE.md §4).
// Same exported `api` object, same method names and argument shapes:
// each `api.<action>(args)` POSTs `{action, args}` to `/actions` and
// returns the typed response JSON. Errors come back as
// `{ error: { code, message } }` and are thrown as Errors carrying the
// server's message (so addEpisode's unknown-series message survives).
//
// `import type { Actions }` is type-only by design in the original; here
// the response types come from server/src/actions.ts (also type-only —
// the client bundle never pulls in any server runtime).

import type {
  AddedEpisode,
  ReadingState,
  Subscription,
} from "../../server/src/actions";
import { getDeviceId } from "./device";

type NarratorVoice = ReadingState["narratorVoice"];

async function callAction<T>(action: string, args: unknown): Promise<T> {
  const res = await fetch("/actions", {
    method: "POST",
    // Per-device isolation (ARCHITECTURE.md §9): this install's anonymous
    // device ID, generated on first launch and stored in localStorage.
    // The server rejects the call without it (400 DEVICE_ID_REQUIRED)
    // rather than sharing state between devices.
    headers: {
      "Content-Type": "application/json",
      "X-Device-Id": getDeviceId(),
    },
    body: JSON.stringify({ action, args }),
  });
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      body && typeof body === "object" && "error" in body
        ? (body as { error?: { message?: string } }).error?.message
        : undefined;
    throw new Error(message ?? `Action ${action} failed (${res.status}).`);
  }
  return body as T;
}

export const api = {
  getReadingState: (args: Record<string, never>): Promise<ReadingState> =>
    callAction<ReadingState>("getReadingState", args),
  setNarratorVoice: (args: { voice: NarratorVoice }): Promise<{ ok: true }> =>
    callAction("setNarratorVoice", args),
  setProgress: (args: {
    seriesId: string;
    position: number;
    finished: boolean;
  }): Promise<{ ok: true }> => callAction("setProgress", args),
  toggleBookmark: (args: { episodeId: string }): Promise<{ bookmarked: boolean }> =>
    callAction("toggleBookmark", args),
  startTrial: (
    args: Record<string, never>,
  ): Promise<{ subscription: Subscription }> => callAction("startTrial", args),
  subscribePro: (args: {
    plan: "monthly" | "yearly";
  }): Promise<{ subscription: Subscription }> => callAction("subscribePro", args),
  cancelSubscription: (
    args: Record<string, never>,
  ): Promise<{ subscription: Subscription }> =>
    callAction("cancelSubscription", args),
  deleteAccount: (args: Record<string, never>): Promise<{ ok: true }> =>
    callAction("deleteAccount", args),
  addEpisode: (args: {
    seriesId: string;
    title: string;
    hook?: string;
    paragraphs: string[];
    cliffhanger: string;
    readMinutes?: number;
  }): Promise<{ episode: AddedEpisode }> => callAction("addEpisode", args),
};

// Re-exported for convenience so client code can do
//
//     import { api, type ApiResponse } from "./api";
//     type ReadingState = ApiResponse<typeof api, "getReadingState">;
//
// (Same shape as the original SDK's ApiResponse / ApiRequest types.)
export type ApiResponse<
  T extends Record<string, (...args: any[]) => unknown>,
  K extends keyof T,
> = T[K] extends (...args: any[]) => Promise<infer R> ? R : never;
export type ApiRequest<
  T extends Record<string, (...args: any[]) => unknown>,
  K extends keyof T,
> = T[K] extends (args: infer A) => Promise<unknown> ? A : never;
