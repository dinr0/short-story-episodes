import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type ApiResponse } from "./api";
import {
allSeries,
episodeLocked,
findEpisodeIn,
findSeriesIn,
seriesMinutes,
type Episode,
type Series,
} from "./stories";
import { NARRATION, VOICES, type VoiceId } from "./narration";

type ReadingState = ApiResponse<typeof api, "getReadingState">;
type ProgressRow = ReadingState["progress"][number];
type Subscription = ReadingState["subscription"];

type Route =
  | { name: "home" }
  | { name: "series"; seriesId: string }
  | { name: "reader"; seriesId: string; episodeId: string }
  | { name: "bookmarks" }
  | { name: "settings" }
  | { name: "pro"; returnTo: Route };

function progressFor(
  state: ReadingState | undefined,
  seriesId: string,
): ProgressRow | undefined {
  return state?.progress.find((p) => p.seriesId === seriesId);
}

/** Episodes fully read in a series: position points at the next unread one. */
function readCount(series: Series, row: ProgressRow | undefined): number {
  if (!row) return 0;
  if (row.finished) return series.episodes.length;
  return Math.min(row.position - 1, series.episodes.length);
}

export function App() {
  const [route, setRoute] = useState<Route>({ name: "home" });

  const state = useQuery({
    queryKey: ["reading-state"],
    queryFn: () => api.getReadingState({}),
  });

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [route]);

  const goHome = () => setRoute({ name: "home" });

  // The catalog is the launch series plus any episodes added since,
  // merged in by the server state. Until state loads, the launch catalog
  // stands on its own and nothing is treated as unlocked.
  const catalog = useMemo(
    () => allSeries(state.data?.addedEpisodes),
    [state.data?.addedEpisodes],
  );
  const proAccess = state.data?.subscription.proAccess ?? false;
  const openPro = (returnTo: Route) => setRoute({ name: "pro", returnTo });

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {route.name === "home" && (
        <Home
          state={state.data}
          catalog={catalog}
          loading={state.isPending}
          error={state.isError}
          onRetry={() => state.refetch()}
          onOpenSeries={(seriesId) => setRoute({ name: "series", seriesId })}
          onResume={(seriesId, episodeId) =>
            setRoute({ name: "reader", seriesId, episodeId })
          }
          onOpenBookmarks={() => setRoute({ name: "bookmarks" })}
          onOpenSettings={() => setRoute({ name: "settings" })}
          onOpenPro={() => openPro({ name: "home" })}
        />
      )}
      {route.name === "series" && (
        <SeriesPage
          seriesId={route.seriesId}
          state={state.data}
          catalog={catalog}
          onBack={goHome}
          onRead={(seriesId, episodeId) =>
            setRoute({ name: "reader", seriesId, episodeId })
          }
          onOpenPro={() =>
            openPro({ name: "series", seriesId: route.seriesId })
          }
        />
      )}
      {route.name === "reader" && (
        <Reader
          seriesId={route.seriesId}
          episodeId={route.episodeId}
          state={state.data}
          catalog={catalog}
          onBack={() => setRoute({ name: "series", seriesId: route.seriesId })}
          onOpenEpisode={(seriesId, episodeId) =>
            setRoute({ name: "reader", seriesId, episodeId })
          }
          onOpenSeries={(seriesId) => setRoute({ name: "series", seriesId })}
          onHome={goHome}
          onOpenPro={() =>
            openPro({
              name: "reader",
              seriesId: route.seriesId,
              episodeId: route.episodeId,
            })
          }
        />
      )}
      {route.name === "bookmarks" && (
        <BookmarksPage
          state={state.data}
          catalog={catalog}
          proAccess={proAccess}
          onBack={goHome}
          onRead={(seriesId, episodeId) =>
            setRoute({ name: "reader", seriesId, episodeId })
          }
          onOpenPro={() => openPro({ name: "bookmarks" })}
        />
      )}
      {route.name === "settings" && (
        <SettingsPage onBack={goHome} onDeleted={goHome} />
      )}
      {route.name === "pro" && (
        <ProPage
          subscription={state.data?.subscription}
          onBack={() => setRoute(route.returnTo)}
          onDone={() => setRoute(route.returnTo)}
        />
      )}
    </div>
  );
}

/* ---------------------------------- Home --------------------------------- */

function Home(props: {
  state: ReadingState | undefined;
  catalog: Series[];
  loading: boolean;
  error: boolean;
  onRetry: () => void;
  onOpenSeries: (seriesId: string) => void;
  onResume: (seriesId: string, episodeId: string) => void;
  onOpenBookmarks: () => void;
  onOpenSettings: () => void;
  onOpenPro: () => void;
}) {
  const { state } = props;

  // Most recently touched, unfinished series drives the resume card.
  const resume = useMemo(() => {
    if (!state) return undefined;
    for (const row of state.progress) {
      if (row.finished) continue;
      const series = findSeriesIn(props.catalog, row.seriesId);
      if (!series) continue;
      const episode =
        series.episodes.find((e) => e.number === row.position) ??
        series.episodes[series.episodes.length - 1];
      if (episode) return { series, episode, row };
    }
    return undefined;
  }, [state, props.catalog]);

  const finishedCount = state
    ? state.progress.filter((p) => p.finished).length
    : 0;
  const bookmarkCount = state?.bookmarks.length ?? 0;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-10 pt-safe">
      <header className="pb-2 pt-6">
        <p className="font-[family-name:var(--font-reading)] text-sm italic text-[var(--dim)]">
          Stories in short episodes — every one ends on a cliffhanger.
        </p>
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-4xl font-black leading-tight">
          Tonight's serials
        </h1>
      </header>

      {props.error && (
        <div className="mt-4 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
          <p className="text-sm">
            Your place in the stories couldn't be loaded.
          </p>
          <button
            type="button"
            onClick={props.onRetry}
            className="mt-2 min-h-9 rounded-full bg-[var(--accent)] px-4 text-sm font-semibold text-[#171207]"
          >
            Try again
          </button>
        </div>
      )}

      {resume && (
        <section aria-label="Continue reading" className="mt-4">
          <button
            type="button"
            onClick={() => props.onResume(resume.series.id, resume.episode.id)}
            className="block w-full overflow-hidden rounded-[var(--radius)] bg-[#171410] text-left text-[#f0e7d3] shadow-lg"
          >
            <div className="relative">
              <img
                src={resume.series.cover}
                alt={resume.series.coverAlt}
                className="h-44 w-full object-cover object-[center_30%] opacity-80"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#171410] via-[#171410cc] to-transparent p-4 pt-10">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d9a441]">
                  Continue the story
                </p>
                <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold leading-snug">
                  {resume.series.title}
                </p>
                <p className="mt-1 text-sm text-[#cfc3a8]">
                  Episode {resume.episode.number}: {resume.episode.title} ·{" "}
                  {resume.episode.readMinutes} min
                </p>
              </div>
            </div>
            <div className="px-4 pb-4">
              <ProgressBar
                done={readCount(resume.series, resume.row)}
                total={resume.series.episodes.length}
              />
            </div>
          </button>
        </section>
      )}

      {!props.loading && !props.error && !resume && (
        <p className="mt-4 rounded-[var(--radius)] border border-dashed border-[var(--border)] p-4 font-[family-name:var(--font-reading)] text-[15px] italic leading-relaxed text-[var(--dim)]">
          Four serials — myths, Bible stories, a mystery, and the old fairy
          tales told dark — with a new episode added every day. The first
          episode of each is free; Pro opens the rest. Pick one below; each
          episode takes about the length of a coffee, and stops exactly
          where you won't want it to. Open an episode to read it yourself,
          or press listen and pick a narrator — the story is read aloud
          while its scene plays.
        </p>
      )}

      {state?.subscription && (
        <ProBanner
          subscription={state.subscription}
          onOpenPro={props.onOpenPro}
        />
      )}

      <div className="mt-5 flex items-center gap-3">
        <button
          type="button"
          onClick={props.onOpenBookmarks}
          className="min-h-10 flex-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold"
          aria-label={`My bookmarks, ${bookmarkCount} saved`}
        >
          🔖 My bookmarks{bookmarkCount > 0 ? ` · ${bookmarkCount}` : ""}
        </button>
        <button
          type="button"
          onClick={props.onOpenSettings}
          className="min-h-10 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-semibold"
          aria-label="Open settings"
        >
          ⚙ Settings
        </button>
        {finishedCount > 0 && (
          <p className="text-sm text-[var(--dim)]">
            {finishedCount} {finishedCount === 1 ? "serial" : "serials"}{" "}
            finished
          </p>
        )}
      </div>

      <section aria-label="All series" className="mt-6">
        <div className="grid grid-cols-2 gap-4 sm:gap-5">
          {props.catalog.map((series) => (
            <SeriesCard
              key={series.id}
              series={series}
              row={progressFor(state, series.id)}
              onOpen={() => props.onOpenSeries(series.id)}
            />
          ))}
        </div>
      </section>
    </main>
  );
}

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString(undefined, {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

/** Home-screen Pro strip: pitch when free, status line when subscribed. */
function ProBanner(props: {
  subscription: Subscription;
  onOpenPro: () => void;
}) {
  const { subscription } = props;
  if (subscription.proAccess) {
    return (
      <section
        aria-label="Your Pro subscription"
        className="mt-4 flex items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--accent)] bg-[var(--surface)] p-4"
      >
        <p className="text-sm font-semibold">
          {subscription.status === "trial"
            ? `✦ Pro free trial — every episode unlocked until ${subscription.trialEndsAt ? formatDate(subscription.trialEndsAt) : ""}.`
            : `✦ Pro is on — every episode unlocked${subscription.plan ? ` (${subscription.plan === "monthly" ? "$4.99/month" : "$39.99/year"})` : ""}.`}
        </p>
        <button
          type="button"
          onClick={props.onOpenPro}
          className="min-h-9 shrink-0 rounded-full border border-[var(--border)] px-4 text-sm font-semibold"
        >
          Manage
        </button>
      </section>
    );
  }
  return (
    <section
      aria-label="Short Story Episodes Pro"
      className="mt-4 overflow-hidden rounded-[var(--radius)] bg-[#171410] p-4 text-[#f0e7d3] shadow-lg"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#d9a441]">
        Short Story Episodes Pro
      </p>
      <p className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold leading-snug">
        Every episode, every cliffhanger resolved
      </p>
      <p className="mt-1 text-sm leading-relaxed text-[#cfc3a8]">
        The first episode of each serial is free. Pro unlocks all the rest —
        including the new episode added every day. $4.99 a month or $39.99 a
        year, with a 7-day free trial.
      </p>
      <button
        type="button"
        onClick={props.onOpenPro}
        className="mt-3 min-h-11 w-full rounded-full bg-[#d9a441] px-5 font-[family-name:var(--font-display)] text-base font-bold text-[#171207]"
      >
        Start the 7-day free trial
      </button>
    </section>
  );
}

function ProgressBar(props: { done: number; total: number }) {
  const pct = props.total === 0 ? 0 : (props.done / props.total) * 100;
  return (
    <div
      className="h-1.5 w-full overflow-hidden rounded-full bg-[#ffffff2b]"
      role="progressbar"
      aria-valuenow={props.done}
      aria-valuemin={0}
      aria-valuemax={props.total}
      aria-label={`${props.done} of ${props.total} episodes read`}
    >
      <div
        className="h-full rounded-full bg-[#d9a441]"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function SeriesCard(props: {
  series: Series;
  row: ProgressRow | undefined;
  onOpen: () => void;
}) {
  const { series, row } = props;
  const done = readCount(series, row);
  const status = !row
    ? "Not started"
    : row.finished
      ? "Finished"
      : `Episode ${Math.min(row.position, series.episodes.length)} of ${series.episodes.length}`;
  return (
    <button
      type="button"
      onClick={props.onOpen}
      className="group block text-left"
      aria-label={`${series.title}, ${series.genre}. ${status}. Open series.`}
    >
      <span className="block overflow-hidden rounded-[var(--radius)] shadow-md">
        <img
          src={series.cover}
          alt={series.coverAlt}
          className="aspect-[2/3] w-full object-cover"
          loading="lazy"
        />
      </span>
      <span className="mt-2 block font-[family-name:var(--font-display)] text-lg font-bold leading-tight">
        {series.title}
      </span>
      <span className="mt-0.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-ink)]">
        {series.genre}
      </span>
      <span className="mt-1 block text-sm text-[var(--dim)]">
        {series.episodes.length} episodes · {seriesMinutes(series)} min ·{" "}
        {status}
      </span>
      {row && (
        <span className="mt-2 block pr-1">
          <span className="block h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)]">
            <span
              className="block h-full rounded-full bg-[var(--accent)]"
              style={{
                width: `${(done / series.episodes.length) * 100}%`,
              }}
            />
          </span>
        </span>
      )}
    </button>
  );
}

/* -------------------------------- Series page ----------------------------- */

function SeriesPage(props: {
  seriesId: string;
  state: ReadingState | undefined;
  catalog: Series[];
  onBack: () => void;
  onRead: (seriesId: string, episodeId: string) => void;
  onOpenPro: () => void;
}) {
  const series = findSeriesIn(props.catalog, props.seriesId);
  const proAccess = props.state?.subscription.proAccess ?? false;
  if (!series) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 pt-safe">
        <BackButton label="All series" onClick={props.onBack} />
        <p className="py-10 text-center text-[var(--dim)]">
          That series couldn't be found.
        </p>
      </main>
    );
  }
  const row = progressFor(props.state, series.id);
  const done = readCount(series, row);
  const resumeEpisode = row?.finished
    ? undefined
    : series.episodes.find((e) => e.number === (row?.position ?? 1));

  return (
    <main className="mx-auto w-full max-w-3xl pb-10 pt-safe">
      <div className="px-4">
        <BackButton label="All series" onClick={props.onBack} />
      </div>
      <div className="relative mt-2">
        <video
          src={series.video}
          poster={series.cover}
          autoPlay
          muted
          loop
          playsInline
          aria-label={series.coverAlt}
          className="h-64 w-full object-cover object-[center_25%] sm:h-80"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--bg)] via-[var(--bg)]/70 to-transparent px-4 pb-1 pt-16">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-ink)]">
            {series.genre} · {series.episodes.length} episodes ·{" "}
            {seriesMinutes(series)} min total
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-4xl font-black leading-tight">
            {series.title}
          </h1>
        </div>
      </div>
      <div className="px-4">
        <p className="mt-3 font-[family-name:var(--font-reading)] text-[17px] italic leading-relaxed">
          {series.tagline}
        </p>
        <p className="mt-2 text-sm text-[var(--dim)]">{series.sourceNote}</p>

        {resumeEpisode && !episodeLocked(resumeEpisode, proAccess) && (
          <button
            type="button"
            onClick={() => props.onRead(series.id, resumeEpisode.id)}
            className="mt-5 min-h-12 w-full rounded-full bg-[var(--accent)] px-5 font-[family-name:var(--font-display)] text-lg font-bold text-[#171207]"
          >
            {done === 0
              ? "Begin Episode 1"
              : `Continue — Episode ${resumeEpisode.number}`}
          </button>
        )}
        {resumeEpisode && episodeLocked(resumeEpisode, proAccess) && (
          <button
            type="button"
            onClick={props.onOpenPro}
            className="mt-5 min-h-12 w-full rounded-full bg-[var(--accent)] px-5 font-[family-name:var(--font-display)] text-lg font-bold text-[#171207]"
          >
            🔒 Unlock Episode {resumeEpisode.number} with Pro
          </button>
        )}
        {row?.finished && (
          <p className="mt-5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3 text-center text-sm font-semibold">
            ✓ Serial finished — read any episode again below.
          </p>
        )}

        <h2 className="mt-7 font-[family-name:var(--font-display)] text-xl font-bold">
          Episodes
        </h2>
        <ol className="mt-3 divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {series.episodes.map((episode) => {
            const isRead = episode.number <= done;
            const isNext =
              !row?.finished && episode.number === (row?.position ?? 1);
            const locked = episodeLocked(episode, proAccess);
            return (
              <li key={episode.id}>
                <button
                  type="button"
                  onClick={() =>
                    locked
                      ? props.onOpenPro()
                      : props.onRead(series.id, episode.id)
                  }
                  className="flex w-full items-start gap-3 py-4 text-left"
                  aria-label={
                    locked
                      ? `Episode ${episode.number}: ${episode.title}. Locked — Pro only. ${episode.readMinutes} minutes.`
                      : `Episode ${episode.number}: ${episode.title}${isRead ? ", read" : ""}. ${episode.readMinutes} minutes.`
                  }
                >
                  <span
                    className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-[family-name:var(--font-display)] text-base font-bold ${
                      isRead
                        ? "bg-[var(--surface-2)] text-[var(--dim)]"
                        : isNext && !locked
                          ? "bg-[var(--accent)] text-[#171207]"
                          : "border border-[var(--border)] text-[var(--dim)]"
                    }`}
                  >
                    {isRead ? "✓" : locked ? "🔒" : episode.number}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-[family-name:var(--font-display)] text-lg font-bold leading-snug">
                      {episode.title}
                    </span>
                    <span className="mt-0.5 block text-sm leading-snug text-[var(--dim)]">
                      {episode.hook}
                    </span>
                    <span className="mt-1 block text-xs font-semibold uppercase tracking-wide text-[var(--dim)]">
                      {episode.readMinutes} min read
                      {locked
                        ? " · Pro"
                        : isRead
                          ? " · Read"
                          : isNext
                            ? " · Up next"
                            : episode.number === 1
                              ? " · Free"
                              : ""}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </main>
  );
}

/* --------------------------------- Reader --------------------------------- */

function Reader(props: {
  seriesId: string;
  episodeId: string;
  state: ReadingState | undefined;
  catalog: Series[];
  onBack: () => void;
  onOpenEpisode: (seriesId: string, episodeId: string) => void;
  onOpenSeries: (seriesId: string) => void;
  onHome: () => void;
  onOpenPro: () => void;
}) {
  const found = findEpisodeIn(props.catalog, props.episodeId);
  const proAccess = props.state?.subscription.proAccess ?? false;
  const locked = found ? episodeLocked(found.episode, proAccess) : false;
  const queryClient = useQueryClient();
  const [saveError, setSaveError] = useState<string | null>(null);

  const setProgress = useMutation({
    mutationFn: (args: {
      seriesId: string;
      position: number;
      finished: boolean;
    }) => api.setProgress(args),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["reading-state"] }),
    onError: (error) =>
      setSaveError(
        error instanceof Error ? error.message : "Your place wasn't saved.",
      ),
  });

  const toggleBookmark = useMutation({
    mutationFn: (episodeId: string) => api.toggleBookmark({ episodeId }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["reading-state"] }),
    onError: (error) =>
      setSaveError(
        error instanceof Error ? error.message : "Bookmark wasn't saved.",
      ),
  });

  const setVoice = useMutation({
    mutationFn: async (voice: VoiceId) => await api.setNarratorVoice({ voice }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["reading-state"] }),
    onError: (error) =>
      setSaveError(
        error instanceof Error ? error.message : "Voice choice wasn't saved.",
      ),
  });

  // Opening an episode at or beyond the resume point advances the reader's
  // place to the next unread episode (or marks the series finished).
  useEffect(() => {
    if (!found || !props.state || locked) return;
    const { series, episode } = found;
    const row = progressFor(props.state, series.id);
    if (row?.finished) return;
    const current = row?.position ?? 1;
    if (episode.number >= current) {
      const isLast = episode.number >= series.episodes.length;
      setProgress.mutate({
        seriesId: series.id,
        position: isLast ? series.episodes.length : episode.number + 1,
        finished: isLast,
      });
    }
    // Run once per episode open, not on every state refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.episodeId]);

  if (!found) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 pt-safe">
        <BackButton label="Back" onClick={props.onBack} />
        <p className="py-10 text-center text-[var(--dim)]">
          That episode couldn't be found.
        </p>
      </main>
    );
  }

  const { series, episode } = found;

  if (locked) {
    return (
      <main className="min-h-screen bg-[var(--reader-bg)] pb-12 pt-safe">
        <div className="mx-auto w-full max-w-2xl px-4">
          <div className="py-3">
            <BackButton
              label={series.title}
              onClick={() => props.onOpenSeries(series.id)}
            />
          </div>
          <p className="mt-6 text-center text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-ink)]">
            {series.title} · Episode {episode.number} of{" "}
            {series.episodes.length}
          </p>
          <h1 className="mt-2 text-center font-[family-name:var(--font-display)] text-3xl font-black leading-tight sm:text-4xl">
            {episode.title}
          </h1>
          <p className="mx-auto mt-4 max-w-md text-center font-[family-name:var(--font-reading)] text-[17px] italic leading-relaxed text-[var(--dim)]">
            {episode.hook}
          </p>
          <div className="mt-8 rounded-[var(--radius)] border border-[var(--accent)] bg-[var(--surface)] p-5 text-center">
            <p className="text-3xl" aria-hidden="true">
              🔒
            </p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold">
              This episode is Pro
            </p>
            <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-[var(--dim)]">
              The first episode of every series is free. Pro unlocks this
              one and all the rest — $4.99 a month or $39.99 a year, free
              for the first 7 days.
            </p>
            <button
              type="button"
              onClick={props.onOpenPro}
              className="mt-4 min-h-12 w-full rounded-full bg-[var(--accent)] px-5 font-[family-name:var(--font-display)] text-lg font-bold text-[#171207]"
            >
              Start the 7-day free trial
            </button>
          </div>
        </div>
      </main>
    );
  }

  const bookmarked = props.state?.bookmarks.includes(episode.id) ?? false;
  const next =
    series.episodes.find((e) => e.number === episode.number + 1) ?? undefined;
  const prev =
    series.episodes.find((e) => e.number === episode.number - 1) ?? undefined;

  return (
    <main className="min-h-screen bg-[var(--reader-bg)] pb-12 pt-safe">
      <div className="mx-auto w-full max-w-2xl px-4">
        <div className="flex items-center justify-between gap-2 py-3">
          <BackButton
            label={series.title}
            onClick={() => props.onOpenSeries(series.id)}
          />
          <button
            type="button"
            onClick={() => toggleBookmark.mutate(episode.id)}
            aria-pressed={bookmarked}
            aria-label={
              bookmarked
                ? `Remove bookmark from Episode ${episode.number}: ${episode.title}`
                : `Bookmark Episode ${episode.number}: ${episode.title}`
            }
            className={`min-h-10 rounded-full px-4 text-sm font-semibold ${
              bookmarked
                ? "bg-[var(--accent)] text-[#171207]"
                : "border border-[var(--border)]"
            }`}
          >
            {bookmarked ? "🔖 Bookmarked" : "🔖 Bookmark"}
          </button>
        </div>

        <p className="mt-4 text-center text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-ink)]">
          {series.title} · Episode {episode.number} of{" "}
          {series.episodes.length}
        </p>
        <h1 className="mt-2 text-center font-[family-name:var(--font-display)] text-3xl font-black leading-tight sm:text-4xl">
          {episode.title}
        </h1>
        <p className="mt-2 text-center text-sm text-[var(--dim)]">
          {episode.readMinutes} minute read
        </p>
        <div
          aria-hidden="true"
          className="mx-auto mt-5 h-px w-24 bg-[var(--accent)]"
        />

        <ListenPanel
          series={series}
          episode={episode}
          voice={props.state?.narratorVoice ?? "aria"}
          onVoiceChange={(voice) => setVoice.mutate(voice)}
          onEnded={
            next
              ? () => props.onOpenEpisode(series.id, next.id)
              : undefined
          }
        />

        <article className="mt-7 font-[family-name:var(--font-reading)] text-[19px] leading-[1.85]">
          {episode.paragraphs.map((paragraph, i) => (
            <p key={i} className={i === 0 ? "" : "mt-6"}>
              {i === 0 ? (
                <>
                  <span className="float-left mr-2 mt-1 font-[family-name:var(--font-display)] text-[52px] font-black leading-[0.8] text-[var(--accent-ink)]">
                    {paragraph.charAt(0)}
                  </span>
                  {paragraph.slice(1)}
                </>
              ) : (
                paragraph
              )}
            </p>
          ))}
          <aside className="mt-9 border-y-2 border-[var(--accent)] py-5 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-ink)]">
              {next ? "The cliffhanger" : "The final word"}
            </p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold italic leading-relaxed">
              {episode.cliffhanger}
            </p>
          </aside>
        </article>

        {saveError && (
          <p role="alert" className="mt-4 text-center text-sm text-red-700 dark:text-red-400">
            {saveError}
          </p>
        )}

        <nav aria-label="Episode navigation" className="mt-9 space-y-3">
          {next ? (
            <button
              type="button"
              onClick={() => props.onOpenEpisode(series.id, next.id)}
              className="min-h-14 w-full rounded-[var(--radius)] bg-[var(--accent)] px-5 py-3 text-left text-[#171207]"
            >
              <span className="block text-xs font-semibold uppercase tracking-[0.16em]">
                Next episode
              </span>
              <span className="block font-[family-name:var(--font-display)] text-xl font-bold leading-snug">
                Episode {next.number}: {next.title}
              </span>
            </button>
          ) : (
            <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-5 text-center">
              <p className="font-[family-name:var(--font-display)] text-xl font-bold">
                You've finished {series.title}.
              </p>
              <p className="mt-1 text-sm text-[var(--dim)]">
                {props.catalog
                  .filter((s) => s.id !== series.id)
                  .map((s) => s.title)
                  .join(" · ")}{" "}
                — your next serial is waiting.
              </p>
              <button
                type="button"
                onClick={props.onHome}
                className="mt-4 min-h-11 rounded-full bg-[var(--accent)] px-6 font-semibold text-[#171207]"
              >
                Browse all series
              </button>
            </div>
          )}
          <div className="flex gap-3">
            {prev && (
              <button
                type="button"
                onClick={() => props.onOpenEpisode(series.id, prev.id)}
                className="min-h-11 flex-1 rounded-full border border-[var(--border)] px-4 text-sm font-semibold"
              >
                ← Episode {prev.number}
              </button>
            )}
            <button
              type="button"
              onClick={() => props.onOpenSeries(series.id)}
              className="min-h-11 flex-1 rounded-full border border-[var(--border)] px-4 text-sm font-semibold"
            >
              All episodes
            </button>
          </div>
        </nav>
      </div>
    </main>
  );
}

/* ------------------------------ Listen panel ------------------------------ */

function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/**
 * Watch & listen: the series' animated scene plays while the chosen
 * narrator voice reads the episode aloud. The recording is per voice, so
 * switching voices restarts the episode in the new voice.
 */
function ListenPanel(props: {
  series: Series;
  episode: Episode;
  voice: VoiceId;
  onVoiceChange: (voice: VoiceId) => void;
  onEnded?: () => void;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  const src = NARRATION[props.episode.id]?.[props.voice];

  // A new episode or a new voice starts the telling from the top.
  useEffect(() => {
    setPlaying(false);
    setCurrent(0);
    setDuration(0);
  }, [props.episode.id, props.voice]);

  const syncVideo = (_play: boolean) => {
    const video = videoRef.current;
    if (!video) return;
    // The animated scene keeps playing even for text-only episodes and
    // while narration is paused.
    void video.play().catch(() => {});
  };

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio || !src) return;
    if (audio.paused) {
      void audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  };

  return (
    <section
      aria-label="Watch and listen to this episode"
      className="mt-6 overflow-hidden rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]"
    >
      <div className="relative">
        <video
          ref={videoRef}
          src={props.series.video}
          poster={props.series.cover}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          className="aspect-video w-full object-cover"
        />
        <p className="absolute bottom-2 left-3 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-[#f0e7d3]">
          {playing
            ? "Now telling the story"
            : src
              ? "The scene plays as the story is told"
              : "Animated scene"}
        </p>
      </div>

      <div className="p-4">
        {!src && (
          <p className="mb-3 text-sm italic text-[var(--dim)]">
            This episode is new — its narration hasn't been recorded yet, so
            for now it's one to read.
          </p>
        )}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggle}
            disabled={!src}
            aria-label={
              playing
                ? `Pause narration of Episode ${props.episode.number}: ${props.episode.title}`
                : `Listen to Episode ${props.episode.number}: ${props.episode.title} read aloud`
            }
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-xl text-[#171207] disabled:opacity-50"
          >
            {playing ? "⏸" : "▶"}
          </button>
          <div className="min-w-0 flex-1">
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={Math.min(current, duration || 0)}
              disabled={!src || duration === 0}
              onChange={(e) => {
                const audio = audioRef.current;
                const value = Number(e.target.value);
                if (audio) audio.currentTime = value;
                setCurrent(value);
              }}
              aria-label="Narration progress — drag to skip through the story"
              className="w-full accent-[var(--accent)]"
            />
            <div className="mt-0.5 flex justify-between text-xs text-[var(--dim)]">
              <span>{formatClock(current)}</span>
              <span>{duration ? formatClock(duration) : "—"}</span>
            </div>
          </div>
        </div>

        <div className="mt-3">
          <p
            id="voice-picker-label"
            className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--dim)]"
          >
            Narrator voice
          </p>
          <div
            role="radiogroup"
            aria-labelledby="voice-picker-label"
            className="mt-2 grid grid-cols-2 gap-2"
          >
            {VOICES.map((voice) => {
              const selected = voice.id === props.voice;
              return (
                <button
                  key={voice.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => props.onVoiceChange(voice.id)}
                  className={`rounded-[var(--radius)] border px-3 py-2 text-left ${
                    selected
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[#171207]"
                      : "border-[var(--border)] bg-[var(--surface-2)]"
                  }`}
                >
                  <span className="block font-[family-name:var(--font-display)] text-base font-bold leading-tight">
                    {voice.name}
                  </span>
                  <span
                    className={`block text-xs ${selected ? "text-[#171207]/75" : "text-[var(--dim)]"}`}
                  >
                    {voice.style}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {src && (
        <audio
          ref={audioRef}
          src={src}
          preload="metadata"
          onPlay={() => {
            setPlaying(true);
            syncVideo(true);
          }}
          onPause={() => {
            setPlaying(false);
            syncVideo(false);
          }}
          onEnded={() => {
            setPlaying(false);
            syncVideo(false);
            props.onEnded?.();
          }}
          onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) =>
            setDuration(e.currentTarget.duration || 0)
          }
        />
      )}
    </section>
  );
}

/* -------------------------------- Bookmarks ------------------------------- */

function BookmarksPage(props: {
  state: ReadingState | undefined;
  catalog: Series[];
  proAccess: boolean;
  onBack: () => void;
  onRead: (seriesId: string, episodeId: string) => void;
  onOpenPro: () => void;
}) {
  const queryClient = useQueryClient();
  const toggleBookmark = useMutation({
    mutationFn: (episodeId: string) => api.toggleBookmark({ episodeId }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ["reading-state"] }),
  });

  const saved = (props.state?.bookmarks ?? [])
    .map((id) => findEpisodeIn(props.catalog, id))
    .filter((x): x is { series: Series; episode: Episode } => x != null);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-10 pt-safe">
      <BackButton label="All series" onClick={props.onBack} />
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-black">
        My bookmarks
      </h1>
      {saved.length === 0 ? (
        <p className="mt-6 rounded-[var(--radius)] border border-dashed border-[var(--border)] p-5 font-[family-name:var(--font-reading)] text-[16px] italic leading-relaxed text-[var(--dim)]">
          Nothing saved yet. When an episode grabs you, tap{" "}
          <span className="not-italic">🔖 Bookmark</span> while reading and it
          will wait for you here.
        </p>
      ) : (
        <ul className="mt-5 space-y-3">
          {saved.map(({ series, episode }) => {
            const locked = episodeLocked(episode, props.proAccess);
            return (
            <li
              key={episode.id}
              className="flex items-stretch gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3"
            >
              <img
                src={series.cover}
                alt=""
                className="w-12 shrink-0 rounded-md object-cover"
              />
              <button
                type="button"
                onClick={() =>
                  locked
                    ? props.onOpenPro()
                    : props.onRead(series.id, episode.id)
                }
                className="min-w-0 flex-1 text-left"
                aria-label={
                  locked
                    ? `${series.title}, Episode ${episode.number}: ${episode.title}. Locked — Pro only.`
                    : `Read ${series.title}, Episode ${episode.number}: ${episode.title}`
                }
              >
                <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-ink)]">
                  {series.title} · Episode {episode.number}
                  {locked ? " · 🔒 Pro" : ""}
                </span>
                <span className="mt-0.5 block font-[family-name:var(--font-display)] text-lg font-bold leading-snug">
                  {episode.title}
                </span>
                <span className="mt-0.5 line-clamp-2 block text-sm text-[var(--dim)]">
                  {episode.hook}
                </span>
              </button>
              <button
                type="button"
                onClick={() => toggleBookmark.mutate(episode.id)}
                aria-label={`Remove bookmark from ${episode.title}`}
                className="min-h-10 shrink-0 self-center rounded-full border border-[var(--border)] px-3 text-sm font-semibold"
              >
                Remove
              </button>
            </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}

/* -------------------------------- Settings -------------------------------- */

function SettingsPage(props: {
  onBack: () => void;
  onDeleted: () => void;
}) {
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleted, setDeleted] = useState(false);

  const deleteAccount = useMutation({
    mutationFn: async () => await api.deleteAccount({}),
    onSuccess: () => {
      setDeleted(true);
      void queryClient.invalidateQueries({ queryKey: ["reading-state"] });
      // Give the reader a moment to see the confirmation, then return home
      // to a fresh, empty library.
      setTimeout(() => props.onDeleted(), 1200);
    },
    onError: (e) =>
      setError(
        e instanceof Error
          ? e.message
          : "Your account couldn't be deleted — try again.",
      ),
  });

  const busy = deleteAccount.isPending;

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-12 pt-safe">
      <BackButton label="All series" onClick={props.onBack} />
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-black">
        Settings
      </h1>

      <section aria-label="Account" className="mt-6">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
          Account
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
          Your reading progress, bookmarks, narrator voice choice, and Pro
          subscription are saved for this account. You can delete your
          account and all of that data at any time from here.
        </p>
      </section>

      <section
        aria-label="Delete account"
        className="mt-8 rounded-[var(--radius)] border border-red-300 bg-[var(--surface)] p-5 dark:border-red-900"
      >
        <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-red-800 dark:text-red-300">
          Delete account
        </h2>

        {deleted ? (
          <div role="status" className="mt-3">
            <p className="text-sm font-semibold">
              ✓ Your account and all your data have been deleted.
            </p>
            <p className="mt-1 text-sm text-[var(--dim)]">
              Taking you back to the library…
            </p>
          </div>
        ) : !confirming ? (
          <>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              Deleting your account permanently removes all your data from
              this app, including:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-[var(--dim)]">
              <li>Reading progress in every series</li>
              <li>All bookmarks</li>
              <li>Your narrator voice preference</li>
              <li>Your Pro trial / subscription state</li>
            </ul>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              This cannot be undone. The stories themselves stay in the
              library — only your account data is erased.
            </p>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setConfirming(true);
              }}
              className="mt-4 min-h-11 w-full rounded-full bg-red-700 px-5 font-semibold text-white"
              aria-label="Delete account"
            >
              Delete account
            </button>
          </>
        ) : (
          <>
            <p className="mt-2 font-[family-name:var(--font-reading)] text-[16px] font-semibold leading-relaxed">
              Are you sure you want to delete your account?
            </p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
              All your reading progress, bookmarks, narrator preference, and
              subscription state will be permanently deleted. This action
              cannot be undone.
            </p>
            <div className="mt-4 space-y-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => deleteAccount.mutate()}
                className="min-h-12 w-full rounded-full bg-red-700 px-5 font-[family-name:var(--font-display)] text-base font-bold text-white disabled:opacity-50"
                aria-label="Confirm — permanently delete my account and all my data"
              >
                {busy
                  ? "Deleting…"
                  : "Yes, permanently delete my account"}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirming(false)}
                className="min-h-11 w-full rounded-full border border-[var(--border)] px-5 text-sm font-semibold disabled:opacity-50"
                aria-label="Cancel account deletion"
              >
                Cancel — keep my account
              </button>
            </div>
          </>
        )}

        {error && (
          <p role="alert" className="mt-4 text-sm text-red-700 dark:text-red-400">
            {error}
          </p>
        )}
      </section>

      <p className="mt-6 text-center text-xs leading-relaxed text-[var(--dim)]">
        If you delete your account and later return, you'll start again from
        Episode 1 with no bookmarks and no Pro access.
      </p>
    </main>
  );
}

/* --------------------------------- Pro page -------------------------------- */

type ProPlan = "monthly" | "yearly";

const PLANS: {
  id: ProPlan;
  name: string;
  price: string;
  per: string;
  note: string;
}[] = [
  {
    id: "monthly",
    name: "Monthly",
    price: "$4.99",
    per: "per month",
    note: "Flexibility first — cancel anytime.",
  },
  {
    id: "yearly",
    name: "Yearly",
    price: "$39.99",
    per: "per year",
    note: "Two months free next to paying monthly.",
  },
];

/**
 * The Pro paywall: 7-day free trial, then $4.99/month or $39.99/year.
 * Subscribing runs in test mode — no payment is taken — until real
 * billing connects at App Store / Google Play launch.
 */
function ProPage(props: {
  subscription: Subscription | undefined;
  onBack: () => void;
  onDone: () => void;
}) {
  const queryClient = useQueryClient();
  const [plan, setPlan] = useState<ProPlan>("yearly");
  const [error, setError] = useState<string | null>(null);
  const subscription = props.subscription;
  const proAccess = subscription?.proAccess ?? false;
  const trialRunning =
    subscription?.status === "trial" && proAccess;
  const trialUsed = subscription != null && subscription.status !== "none";

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["reading-state"] });
  const fail = (e: unknown) =>
    setError(
      e instanceof Error ? e.message : "That didn't go through — try again.",
    );

  const startTrial = useMutation({
    mutationFn: async () => await api.startTrial({}),
    onSuccess: () => {
      void invalidate();
      props.onDone();
    },
    onError: fail,
  });

  const subscribe = useMutation({
    mutationFn: async (p: ProPlan) => await api.subscribePro({ plan: p }),
    onSuccess: () => {
      void invalidate();
      props.onDone();
    },
    onError: fail,
  });

  const cancel = useMutation({
    mutationFn: async () => await api.cancelSubscription({}),
    onSuccess: () => {
      void invalidate();
    },
    onError: fail,
  });

  const busy =
    startTrial.isPending || subscribe.isPending || cancel.isPending;

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-12 pt-safe">
      <BackButton label="Back" onClick={props.onBack} />
      <p className="mt-2 text-center text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-ink)]">
        Short Story Episodes Pro
      </p>
      <h1 className="mt-2 text-center font-[family-name:var(--font-display)] text-3xl font-black leading-tight sm:text-4xl">
        Don't stop at the cliffhanger
      </h1>
      <p className="mx-auto mt-3 max-w-md text-center text-[15px] leading-relaxed text-[var(--dim)]">
        The first episode of every series is free. Pro unlocks every other
        episode in all four serials — plus the new episode added every day —
        to read and to hear in any narrator voice.
      </p>

      {proAccess && subscription && (
        <div className="mt-6 rounded-[var(--radius)] border border-[var(--accent)] bg-[var(--surface)] p-5 text-center">
          <p className="font-[family-name:var(--font-display)] text-xl font-bold">
            {subscription.status === "trial"
              ? "Your free trial is running"
              : "You're Pro"}
          </p>
          <p className="mt-1 text-sm text-[var(--dim)]">
            {subscription.status === "trial"
              ? `Every episode is unlocked until ${subscription.trialEndsAt ? formatDate(subscription.trialEndsAt) : ""}. Subscribe before then to keep them.`
              : `Plan: ${subscription.plan === "yearly" ? "$39.99/year" : "$4.99/month"} · since ${subscription.startedAt ? formatDate(subscription.startedAt) : ""}. Test mode — no payment was taken.`}
          </p>
          {subscription.status === "pro" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => cancel.mutate()}
              className="mt-4 min-h-10 rounded-full border border-[var(--border)] px-5 text-sm font-semibold disabled:opacity-50"
            >
              Cancel subscription
            </button>
          )}
        </div>
      )}

      {!trialUsed && (
        <div className="mt-6 rounded-[var(--radius)] bg-[#171410] p-5 text-center text-[#f0e7d3]">
          <p className="font-[family-name:var(--font-display)] text-xl font-bold">
            7 days free, every episode open
          </p>
          <p className="mt-1 text-sm text-[#cfc3a8]">
            No card, no charge — the trial just opens the library for a week.
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => startTrial.mutate()}
            className="mt-4 min-h-12 w-full rounded-full bg-[#d9a441] px-5 font-[family-name:var(--font-display)] text-lg font-bold text-[#171207] disabled:opacity-50"
          >
            Start free trial
          </button>
        </div>
      )}

      <div
        role="radiogroup"
        aria-label="Choose a Pro plan"
        className="mt-6 grid gap-3 sm:grid-cols-2"
      >
        {PLANS.map((option) => {
          const selected = plan === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setPlan(option.id)}
              className={`rounded-[var(--radius)] border p-4 text-left ${
                selected
                  ? "border-[var(--accent)] bg-[var(--accent)] text-[#171207]"
                  : "border-[var(--border)] bg-[var(--surface)]"
              }`}
            >
              <span className="block text-xs font-semibold uppercase tracking-[0.14em]">
                {option.name}
                {option.id === "yearly" ? " · Best value" : ""}
              </span>
              <span className="mt-1 block font-[family-name:var(--font-display)] text-3xl font-black">
                {option.price}
                <span className="ml-1 text-sm font-bold">{option.per}</span>
              </span>
              <span
                className={`mt-1 block text-sm ${selected ? "text-[#171207]/75" : "text-[var(--dim)]"}`}
              >
                {option.note}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        disabled={busy}
        onClick={() => subscribe.mutate(plan)}
        className="mt-4 min-h-13 w-full rounded-full bg-[var(--accent)] px-5 py-3 font-[family-name:var(--font-display)] text-lg font-bold text-[#171207] disabled:opacity-50"
      >
        {trialRunning
          ? `Subscribe — ${plan === "yearly" ? "$39.99/year" : "$4.99/month"}`
          : `Go Pro — ${plan === "yearly" ? "$39.99/year" : "$4.99/month"}`}
      </button>
      <p className="mt-3 text-center text-xs leading-relaxed text-[var(--dim)]">
        {trialUsed
          ? "Renews at the price above until cancelled."
          : "After the 7-day free trial, Pro is $4.99/month or $39.99/year until cancelled."}{" "}
        Test mode: subscribing here takes no payment — real billing starts
        when the app launches in the App Store and Google Play.
      </p>

      {error && (
        <p role="alert" className="mt-4 text-center text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </main>
  );
}

/* --------------------------------- Shared --------------------------------- */

function BackButton(props: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      className="min-h-10 py-2 pr-3 text-left text-sm font-semibold text-[var(--accent-ink)]"
      aria-label={`Back to ${props.label}`}
    >
      ← {props.label}
    </button>
  );
}
