// AI adapter (ARCHITECTURE.md §1/§6).
//
// The original app's narration was pre-recorded into 64 owned mp3s that
// ship with the client, so the launch catalog needs no AI at runtime.
// This adapter exists for FUTURE episodes: narration (TTS) for a daily
// episode added via addEpisode, plus text completion / vision if a later
// feature needs them.
//
// Default provider is OpenAI behind OPENAI_API_KEY. Without a key every
// AI call returns a structured NOT_CONFIGURED error — never crash, never
// call a paid API, never invent a key. New daily episodes are text-only
// until narration is recorded (see README).

export type AiError = {
  code: "AI_NOT_CONFIGURED" | "TTS_NOT_CONFIGURED";
  message: string;
};

export type AiResult<T> = { ok: true; data: T } | { ok: false; error: AiError };

function notConfigured(provider: string): AiError {
  return {
    code: "AI_NOT_CONFIGURED",
    message:
      `AI provider "${provider}" is not configured: set OPENAI_API_KEY to enable AI features. ` +
      "The app works without it; AI features return this error instead of calling a paid API.",
  };
}

export function aiConfigured(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

export function ttsConfigured(): boolean {
  return (
    (process.env.TTS_PROVIDER ?? "openai") === "openai" &&
    Boolean(process.env.OPENAI_API_KEY)
  );
}

export async function completeText(
  prompt: string,
  _opts?: { model?: string },
): Promise<AiResult<string>> {
  void prompt;
  if (!aiConfigured()) return { ok: false, error: notConfigured("openai") };
  // No text-completion feature ships in this app yet; the adapter is the
  // seam for one. Returning NOT_CONFIGURED keeps the surface honest until
  // a caller exists.
  return { ok: false, error: notConfigured("openai") };
}

/**
 * Synthesize narration audio (mp3 bytes) for a future episode's text.
 * Without OPENAI_API_KEY returns TTS_NOT_CONFIGURED. The 64 launch
 * recordings always play from the bundled client assets and never call
 * this function.
 */
export async function synthesizeNarration(
  text: string,
  _opts?: { voice?: string; model?: string },
): Promise<AiResult<Buffer>> {
  void text;
  if (!ttsConfigured()) {
    return {
      ok: false,
      error: {
        code: "TTS_NOT_CONFIGURED",
        message:
          "Narration is not configured: set OPENAI_API_KEY (and optionally OPENAI_TTS_MODEL / OPENAI_TTS_VOICE) to synthesize narration for new episodes. " +
          "New episodes are text-only until narration is recorded.",
      },
    };
  }
  // Key present but no synthesis pipeline is wired yet: the daily-episode
  // workflow records narration as a file and ships it with the client
  // build (same as the 64 launch mp3s). Refuse rather than half-synthesize.
  return {
    ok: false,
    error: {
      code: "TTS_NOT_CONFIGURED",
      message:
        "TTS synthesis is not wired for this deployment yet: narration for new episodes is recorded and bundled with the client build, like the 64 launch recordings.",
    },
  };
}
