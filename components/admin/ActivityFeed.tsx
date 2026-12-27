"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { Bell } from "@/components/ui/icons/Bell";
import { arrivalLine } from "@/lib/admin/arrivals";
import { trafficUrl } from "@/lib/admin/trafficChart";
import { useLiveData } from "@/lib/admin/useLiveData";
import { useReducedMotion } from "@/lib/ui/motion";
import {
  diffActivity,
  dwellMs,
  type ActivityKind,
  type ActivitySnapshot,
} from "@/lib/admin/activity";
import {
  agoLabel,
  clockLabel,
  getActivity,
  getServerActivity,
  pushActivity,
  subscribeActivity,
  type ActivityRecord,
} from "@/lib/admin/activityStore";
import { setBellSeenAt, useBellSeenAt } from "@/lib/admin/bellSeen";
import { readerRows, type SinceEvent } from "@/lib/admin/since";
import { SENSITIVE } from "@/lib/admin/streamer";
import { newerThan } from "@/lib/admin/timeline";
import { loadOlder, useTimeline } from "@/lib/admin/timelineStore";

/**
 * The activity bar, and the bell that keeps what it dropped.
 *
 * WHAT CHANGED AND WHY. The first version was a bar alone: an event appeared,
 * sat for a few seconds, and was gone forever. That is right for a bar and
 * wrong as the only record. An operator reading Orders when a sale landed had
 * no way to learn it had happened, because the row had already expired and the
 * bar held no history at all. So the toast is now a VIEW over
 * lib/admin/activityStore.ts rather than the thing itself, and the bell opens
 * the rest, with the time each one arrived.
 *
 * VISIBILITY IS DERIVED, NOT STORED. A row is on the strip when its age is
 * under its dwell, which is a pure function of the store and the clock. The
 * previous version kept a `shown` array in component state with a setTimeout
 * per row, so anything that remounted this component threw the live rows away
 * mid-flight. Deriving it means the strip survives a remount, and the bell is
 * correct even if the ticking clock below never runs at all.
 *
 * EVERY ROW IS A REAL CHANGE. lib/admin/activity.ts derives them by diffing
 * consecutive polls of endpoints the panel already reads. Nothing is invented,
 * and a quiet hour shows an empty bar rather than filler.
 *
 * MOTION COMES FROM useReducedMotion, not from a media query. This panel
 * decides motion per surface in JS and deliberately animates through the OS
 * hint; three separate bugs in this codebase came from a media query
 * overriding that, the worst of them killing every transition in the panel
 * with !important. The Motion control in the rail is what turns this off.
 */

type Stats = {
  /* null means the read failed, not that the number is zero. The stats
     route binds its errors and sends null rather than coalescing to 0,
     so a dead database reads as a dash instead of a dead site. */
  liveCount: number | null;
  sessions: { countryCode: string | null; firstSeen?: string; from?: string; on?: string }[];
  today: { visitors: number | null; views: number | null; signups: number | null };
};
type Overview = {
  revenueTodayCents: number | null;
  paidPlus: number;
  paidPro: number;
};
type Traffic = { points: { visitors: number }[] };

/** Per-kind colour. The design IS the kind: an operator should know what a row
 *  is before reading a word of it. */
const LOOK: Record<ActivityKind, { tint: string; ring: string }> = {
  visitor: { tint: "var(--adm-ink-2)", ring: "var(--adm-line-strong)" },
  signup: { tint: "var(--adm-accent)", ring: "var(--adm-accent)" },
  // --adm-good, not --adm-positive. The latter was never defined anywhere:
  // three consumers, zero definitions, so every one of them fell through to
  // the #34d399 literal. That renders at 1.9:1 on the light theme's white
  // card, and this token is used as a TEXT colour for the sale badge, so an
  // incoming order's amount was effectively invisible on the phone toast and
  // in the bell history. The dark theme was fine, which is why nobody saw it.
  //
  // The reserved status vocabulary is good/warn/serious/critical
  // (admin-theme.css:126). --adm-good is #10b981 dark and #047857 light,
  // 5.9:1 on white, and is already covered by the contrast test.
  sale: { tint: "var(--adm-good)", ring: "var(--adm-good)" },
  subscriber: { tint: "var(--adm-warn)", ring: "var(--adm-warn)" },
  milestone: { tint: "var(--adm-accent)", ring: "var(--adm-accent)" },
};

/**
 * Pill geometry, in pixels, and it is FIXED on purpose.
 *
 * The arrival animation slides every older card right by exactly the width of
 * the one that just appeared, which it does by animating the new card's own
 * negative left margin back to zero. That distance has to be known before the
 * card has been laid out, and a uniform width is what makes it knowable
 * without measuring anything in a frame callback. It also keeps the strip
 * rhythmic instead of ragged, which is worth having on its own.
 *
 * 300, up from 232. The longest string this feed produces is "Someone just
 * started reading" at 28 characters, which did not fit and was being truncated
 * mid-word: the owner reported the notification cut off, and it was. A width
 * is chosen from the copy rather than the copy from the width, because a
 * notification that cannot show its own sentence is not a notification.
 */
const PILL_W = 300;
const PILL_GAP = 10;

/** How many ride the strip at once. The rest are already in the bell. */
const STRIP_MAX = 3;

/** How long the exit animation needs after a row's dwell has run out. */
const EXIT_MS = 460;

/**
 * A coarse clock that runs only while something is actually on screen.
 *
 * 500ms because the finest thing it drives is a fade boundary; nothing here
 * displays seconds. It re-arms whenever the store changes and stops itself
 * once the last row has aged out, so an admin tab left open overnight is not
 * re-rendering twice a second for no reason.
 *
 * THE CLOCK IS READ IN AN EFFECT, NEVER IN RENDER. Date.now() is impure and a
 * component that calls it while rendering produces a different tree each time
 * React happens to re-render it, which react-hooks/purity rejects and which
 * makes the output depend on how often something unrelated changed. The lazy
 * useState initializer below is the one sanctioned reading.
 *
 * Nothing TRUE depends on this. It decides how long a toast lingers. The store
 * behind it, and therefore the bell, is correct whether or not this ever ticks,
 * which is the same contract the odometer and the chart zoom hold to.
 */
function useCoarseClock(records: ActivityRecord[]): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (records.length === 0) return;
    const live = (t: number) =>
      records.some((r) => t - r.receivedAt < dwellMs(r.kind) + EXIT_MS);
    if (!live(Date.now())) return;
    // No setNow here. Calling setState directly in an effect body is what
    // react-hooks/set-state-in-effect forbids, and the 500ms gap before the
    // first tick is covered by the floor in ActivityFeed: a record cannot be
    // newer than the clock, so the clock is raised to meet it.
    const id = window.setInterval(() => {
      const t = Date.now();
      setNow(t);
      // Self-stopping. The dependency list cannot express "until these rows
      // are old", so the interval retires itself the moment they are.
      if (!live(t)) window.clearInterval(id);
    }, 500);
    return () => window.clearInterval(id);
  }, [records]);
  return now;
}

/**
 * For each country with a live visit, the newest one in a few words: where it
 * came from and what it is on. The feed announces a country once, when its
 * first reader appears, so the newest visit from it is the one being announced.
 */
function newestArrivals(sessions: Stats["sessions"]): Record<string, string> {
  const newest = new Map<string, { at: string; line: string }>();
  for (const s of sessions) {
    if (!s.countryCode || !s.from || !s.on) continue;
    const code = s.countryCode.toLowerCase();
    const at = s.firstSeen ?? "";
    const held = newest.get(code);
    if (!held || at > held.at) newest.set(code, { at, line: arrivalLine({ from: s.from, on: s.on }) });
  }
  return Object.fromEntries([...newest].map(([code, v]) => [code, v.line]));
}

/** bar: in the phone's own bar (PhoneFrame.tsx), where the bell is the app's bell. */
export function ActivityFeed({ strip: showStrip = true, bar = false }: { strip?: boolean; bar?: boolean } = {}) {
  const reduced = useReducedMotion();
  const stats = useLiveData<Stats>("/api/admin/stats", 20_000);
  const overview = useLiveData<Overview>("/api/admin/overview", 30_000);
  const traffic = useLiveData<Traffic>(trafficUrl(), 300_000);

  const records = useSyncExternalStore(
    subscribeActivity,
    getActivity,
    getServerActivity,
  );

  const prevSnap = useRef<ActivitySnapshot | null>(null);
  const seq = useRef(0);

  // Derive events whenever a poll lands, and hand them to the store. The store
  // dedupes by id, so an effect that runs twice cannot double an event.
  //
  // A DEGRADED POLL IS NEVER DIFFED. The stats route now sends null for a read
  // it could not perform, and this effect used to coalesce that to 0 and diff
  // against it. The recovery poll then read as a burst of arrivals: a visitor
  // pill per country and "N new accounts" for the whole day's signups, each
  // one stamped and kept for 24 hours in the bell, on a component whose own
  // header promises nothing is invented.
  //
  // Two shapes of the same problem are caught below. An explicit null is a
  // read that failed. A within-day counter that has gone BACKWARDS is a read
  // that lied, or the UTC midnight rollover, and neither is an event. In both
  // cases the snapshot is replaced without being diffed, so the next poll
  // compares like with like and one cycle of silence is the whole cost.
  useEffect(() => {
    if (!stats.data || !overview.data) return;

    const todayVisitors = stats.data.today?.visitors;
    const todaySignups = stats.data.today?.signups;
    const revenueToday = overview.data.revenueTodayCents;
    // Revenue counts as degraded too. The overview route now sends null when
    // the shop_orders read failed, and without this the recovery poll would
    // see revenue jump from a coalesced 0 to the whole day's takings and fire
    // "An order came in" badged with all of it.
    const degraded =
      todayVisitors === null ||
      todayVisitors === undefined ||
      todaySignups === null ||
      todaySignups === undefined ||
      revenueToday === null ||
      revenueToday === undefined;

    const pts = traffic.data?.points ?? [];
    const snap: ActivitySnapshot = {
      todayVisitors: todayVisitors ?? 0,
      todaySignups: todaySignups ?? 0,
      // The last complete bucket. points is oldest-first and the last entry is
      // today, so yesterday is the one before it.
      yesterdayVisitors: pts.length > 1 ? (pts[pts.length - 2]?.visitors ?? 0) : 0,
      revenueTodayCents: revenueToday ?? 0,
      paidPlus: overview.data.paidPlus ?? 0,
      paidPro: overview.data.paidPro ?? 0,
      countries: (stats.data.sessions ?? [])
        .map((s) => s.countryCode)
        .filter((c): c is string => Boolean(c))
        .map((c) => c.toLowerCase()),
      arrivals: newestArrivals(stats.data.sessions ?? []),
    };
    // Backwards is impossible for a within-day counter that is working.
    const went_back =
      prevSnap.current !== null &&
      (snap.todayVisitors < prevSnap.current.todayVisitors ||
        snap.todaySignups < prevSnap.current.todaySignups);

    if (degraded || went_back) {
      prevSnap.current = degraded ? prevSnap.current : snap;
      return;
    }

    seq.current += 1;
    const fresh = diffActivity(prevSnap.current, snap, seq.current);
    prevSnap.current = snap;
    if (fresh.length > 0) pushActivity(fresh);
  }, [stats.data, overview.data, traffic.data]);

  const clock = useCoarseClock(records);

  // FLOORED BY THE NEWEST RECORD, and this is what makes the strip correct
  // without reading the wall clock during render.
  //
  // The clock stops when the last toast ages out, so it can be minutes stale
  // by the time the next event lands. Left alone, that stale value would make
  // every long-dead record look young again, because `staleNow - receivedAt`
  // is small for all of them, and the strip would refill with history.
  // Raising it to the newest arrival fixes both ends at once: the new row is
  // age zero and shows immediately, and everything older is aged against the
  // same instant. records is newest-first, guaranteed by prune().
  const now = Math.max(clock, records[0]?.receivedAt ?? 0);

  const strip = records
    .filter((r) => now - r.receivedAt < dwellMs(r.kind) + EXIT_MS)
    .slice(0, STRIP_MAX);

  return (
    // FLEXES ONLY WHERE THE STRIP EXISTS, which is md and up.
    //
    // This carried a bare flex-1, and TabSearch beside it carries
    // `min-w-0 flex-1 lg:flex-none`, so below lg there were TWO flex-1
    // siblings and the free space split evenly between them. On a phone the
    // strip inside here is `hidden`, so half the bar was an empty box with a
    // 44px bell pinned to its left edge and a wide gap before the search
    // field. The bar's own comment says search is the one that flexes; this
    // was quietly making that false.
    <div className={showStrip ? "flex items-center gap-2 md:min-w-0 md:flex-1" : "flex items-center gap-2"}>
      {/* The strip's viewport. LEFT-anchored, which is what makes older pills
          travel right as a new one arrives: the container's left edge is
          fixed, so a pill inserted at the head displaces everything after it.
          overflow-hidden is what the arrival slides in from, and what the
          fourth pill leaves through. */}
      {/* The 1.8 admin keeps the top bar to the bell: the strip is off there,
          and what it showed is in the bell. */}
      {showStrip ? (
      <div
        aria-live="polite"
        aria-label="Recent activity"
        className="relative hidden h-11 min-w-0 flex-1 overflow-hidden md:block"
      >
        <div
          className="absolute left-0 top-0 flex h-full items-center"
          style={{ gap: PILL_GAP }}
        >
          {strip.map((r) => {
            const age = now - r.receivedAt;
            const leaving = age >= dwellMs(r.kind);
            return (
              <ActivityPill
                key={r.id}
                record={r}
                leaving={leaving}
                reduced={reduced}
              />
            );
          })}
        </div>
      </div>
      ) : null}
      <ActivityBell reduced={reduced} bar={bar} />

      {/* ── The phone ────────────────────────────────────────────────────
          The strip above is md and up, because a 232px pill cannot sit in a
          375px bar next to a search field. That left the bell as the only
          trace of activity on a phone, which is the surface the owner
          actually uses: they reported seeing notifications nowhere but the
          bell, and that is exactly right.

          So mobile gets a real toast instead of a squeezed strip. ONE at a
          time, not three: a phone has room for one line of news, and a stack
          of three covers the screen someone is trying to work in. It is the
          newest, it sits under the top bar rather than over it, and it leaves
          on the same dwell as everything else. */}
      <MobileToast record={strip[0] ?? null} now={now} reduced={reduced} />
    </div>
  );
}

/**
 * One notification, on a phone.
 *
 * FIXED, not in the bar's flow. The top bar is a flex row that is already full
 * at 375px, so anything added inside it squeezes the search field. Positioned
 * under the bar instead, spanning the width, out of everyone's way.
 *
 * pointer-events-none, because it covers content the operator may be reading
 * or tapping and it has no controls of its own. The bell is where you go to
 * interact with these; this is only for noticing.
 */
function MobileToast({
  record,
  now,
  reduced,
}: {
  record: ActivityRecord | null;
  now: number;
  reduced: boolean;
}) {
  if (!record) return null;
  const look = LOOK[record.kind];
  const leaving = now - record.receivedAt >= dwellMs(record.kind);
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-[calc(var(--adm-topbar-h,69px)+8px)] z-[45] flex justify-center px-3 md:hidden"
    >
      <div
        className="flex max-w-[min(94vw,420px)] items-center gap-3 overflow-hidden rounded-[var(--adm-radius-sm)] border py-2.5 pl-2.5 pr-3.5"
        style={{
          background: "var(--adm-sheet)",
          borderColor: "var(--adm-line)",
          boxShadow: `0 10px 28px -10px color-mix(in oklab, ${look.ring}, transparent 40%)`,
          opacity: leaving ? 0 : 1,
          transform: reduced ? "none" : leaving ? "translateY(-10px)" : "translateY(0)",
          transition: reduced
            ? "none"
            : `opacity ${EXIT_MS}ms ease, transform ${EXIT_MS}ms cubic-bezier(0.4,0,1,1)`,
          animation: reduced
            ? undefined
            : "adm-activity-in 460ms cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        <span
          className="grid h-7 min-w-7 shrink-0 place-items-center rounded-[var(--adm-radius-sm)] px-1.5 font-sans text-[13px] font-semibold tabular-nums"
          style={{
            background: `color-mix(in oklab, ${look.ring}, transparent 84%)`,
            color: look.tint,
          }}
        >
          {record.badge}
        </span>
        {/* The phone wraps rather than truncates. There is no fixed width to
            fit the sentence into here, so a second line is the honest answer
            and a cut-off word is not. */}
        <span className="min-w-0" data-adm-live>
          <span className="block font-sans text-[13px] font-medium leading-snug" style={{ color: "var(--adm-ink)" }}>
            {record.text}
          </span>
          {record.detail && (
            <span className="mt-0.5 block font-sans text-[11.5px] leading-snug" style={{ color: "var(--adm-ink-3)" }}>
              {record.detail}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}

/**
 * One pill on the strip.
 *
 * TWO ANIMATIONS, ON TWO ELEMENTS, doing two different jobs. The outer slot
 * animates its own negative margin back to zero, which is what pushes every
 * older pill to the right by exactly one pill's width. The inner card fades in
 * while rising, which is the arrival itself. Splitting them matters: putting
 * the rise on the same element as the margin would make the pill grow into
 * place AND move, and it reads as a stutter.
 *
 * Both are @keyframes with only a `from` and no fill-mode, so the rest state
 * is the plain, correct layout. A run that is skipped or throttled leaves the
 * strip looking exactly right, which is the same rule the odometer and the
 * chart zoom follow.
 */
function ActivityPill({
  record,
  leaving,
  reduced,
}: {
  record: ActivityRecord;
  leaving: boolean;
  reduced: boolean;
}) {
  const look = LOOK[record.kind];
  return (
    <div
      style={{
        width: PILL_W,
        ...(reduced
          ? null
          : {
              ["--adm-pill-shift" as string]: `${PILL_W + PILL_GAP}px`,
              animation: "adm-activity-slot 460ms cubic-bezier(0.22, 0.9, 0.24, 1)",
            }),
      }}
    >
      {/* A RECTANGLE, not a pill. A pill reads as a tag, something that
          labels another object; a card with square corners reads as a notice
          in its own right, which is what this is. It also gives the sentence
          its full width back instead of spending it on two round ends.

          The kind's colour is in the badge's tint and the card's soft lift,
          never a stripe down its edge (his word, 2026-11-24: "that vertical
          line, is actually a vibe coded design"; lib/ui/__tests__/
          noStripeBars.test.ts). A ring in the kind's colour around every card
          made four of them look like four errors. */}
      <div
        className="flex items-stretch gap-3 overflow-hidden rounded-[var(--adm-radius-sm)] border py-0 pl-2.5 pr-3.5"
        style={{
          background: "var(--adm-panel)",
          borderColor: "var(--adm-line)",
          // A tinted lift rather than the flat card shadow. These are meant to
          // be noticed from across a desk, and a card that shares the panel's
          // own shadow reads as another piece of chrome.
          boxShadow: `0 6px 20px -8px color-mix(in oklab, ${look.ring}, transparent 55%)`,
          opacity: leaving ? 0 : 1,
          transform: reduced ? "none" : leaving ? "translateY(-8px)" : "translateY(0)",
          transition: reduced
            ? "none"
            : `opacity ${EXIT_MS}ms ease, transform ${EXIT_MS}ms cubic-bezier(0.4,0,1,1)`,
          animation: reduced
            ? undefined
            : "adm-activity-in 460ms cubic-bezier(0.16,1,0.3,1)",
        }}
      >
        <span
          aria-hidden
          className="my-2.5 grid h-7 min-w-7 shrink-0 place-items-center rounded-[var(--adm-radius-sm)] px-1.5 font-sans text-[13px] font-semibold tabular-nums"
          style={{
            background: `color-mix(in oklab, ${look.ring}, transparent 84%)`,
            color: look.tint,
          }}
        >
          {record.badge}
        </span>
        {/* NO truncate. PILL_W is chosen to fit the longest sentence this feed
            can produce, so a cut-off word would mean the copy has outgrown the
            measurement, and the fix for that is the width, not an ellipsis. */}
        <span className="min-w-0 flex-1 self-center" data-adm-live>
          <span className="block whitespace-nowrap font-sans text-[13px] font-medium leading-tight" style={{ color: "var(--adm-ink)" }}>
            {record.text}
          </span>
          {/* The second line may be cut: a host name can be any length, and
              the sentence above it is the part that must never be. */}
          {record.detail && (
            <span className="mt-0.5 block truncate font-sans text-[11.5px] leading-tight" style={{ color: "var(--adm-ink-3)" }}>
              {record.detail}
            </span>
          )}
        </span>
      </div>
    </div>
  );
}

/** A card opens its page the way every link in the panel does: by the #tab= hash. */
function openTab(tab: string) {
  window.location.hash = `tab=${tab}`;
}

/**
 * The bell, and the log behind it.
 *
 * It reads the admin's timeline (lib/admin/timelineStore.ts, the same log as
 * Home's), not the strip's own history. The owner, 2026-11-04, of the
 * notifications: "I want it to be accurate. I don't want it to jump from 11
 * hours to right now ... I want it to just continue." The strip's history
 * only knew what happened while the admin was open, stamped with when the
 * panel noticed it, kept 40 at most for a day, and could be cleared; so a
 * visit after a night showed last evening and then now, with the night
 * missing. The timeline is read from the tables, so every order, reader,
 * member, ticket and request is there at the time it happened, whether the
 * admin was open or not, and older weeks are one press away. Nothing in it
 * can be cleared. The strip's toasts stay as they were: they are the live
 * arrivals, which the log does not keep one by one.
 *
 * The badge counts what is newer than the last time the bell was opened in
 * this browser (lib/admin/bellSeen.ts); before the first time, newer than
 * where he last looked at the admin.
 *
 * The panel scrolls HORIZONTALLY. Vertically it would be a notifications list,
 * which invites being read as a queue with an obligation attached; laid along
 * one axis with the newest at the left it reads as a timeline, which is what
 * it is. It is also the shape that fits under a top bar without covering the
 * screen the operator is working on.
 */
function ActivityBell({ reduced, bar }: { reduced: boolean; bar: boolean }) {
  const [open, setOpen] = useState(false);
  const tl = useTimeline();
  const seenAt = useBellSeenAt();
  // What was new when the panel opened, kept lit while it stays open: the
  // mark moves to now as it opens, and the cards should not go out under him.
  const [openedFrom, setOpenedFrom] = useState<string | null>(null);

  // Its own clock, and a slow one: a minute is the finest thing agoLabel
  // prints, so 30s keeps every card honest, and it runs only while open.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!open) return;
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, [open]);

  const ready = tl.status === "ready";
  const items: SinceEvent[] = ready
    ? [...tl.events, ...readerRows(tl.readerTimes, new Date(now))].sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    : [];
  const countFrom = seenAt ?? tl.line?.at ?? null;
  const unseen = newerThan(items, countFrom);
  const litFrom = open ? openedFrom : countFrom;
  // While open, what was new as it opened; the badge itself has gone to 0.
  const newHere = newerThan(items, litFrom);

  const toggle = () => {
    if (!open) {
      setOpenedFrom(countFrom);
      setBellSeenAt(new Date().toISOString());
    }
    setOpen(!open);
    // Stamped here rather than in the effect that starts the interval: this is
    // an event handler, where setState is allowed, and it means the ages are
    // right on the frame the panel opens instead of up to 30 seconds stale.
    setNow(Date.now());
  };

  // Escape closes it, matching every other transient surface in the panel.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (tab: string) => {
    setOpen(false);
    openTab(tab);
  };

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={unseen > 0 ? `Activity, ${unseen} new` : "Activity"}
        title="Activity"
        // 44px square, matching the search field's h-11 beside it. It was 36,
        // which sat visibly short against the field and is under the touch
        // target this panel holds itself to elsewhere: admin-theme.css gives
        // .adm-toolbtn a 44px floor under `pointer: coarse` for exactly this
        // reason, and this button is not a toolbtn so it never got it.
        className="adm-control relative flex h-11 w-11 items-center justify-center rounded-[var(--adm-radius-sm)]"
        style={
          {
            color: unseen > 0 ? "var(--adm-accent)" : "var(--adm-ink-2)",
            "--_bg": "transparent",
            "--_bg-hover": "var(--adm-hover)",
          } as React.CSSProperties
        }
      >
        {bar ? (
          <Bell size={24} filled={unseen > 0} />
        ) : (
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path
              d="M10 3a4.6 4.6 0 0 0-4.6 4.6c0 3.2-1.1 4.3-1.6 4.9-.2.2 0 .6.3.6h11.8c.3 0 .5-.4.3-.6-.5-.6-1.6-1.7-1.6-4.9A4.6 4.6 0 0 0 10 3Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path d="M8.3 15.4a1.8 1.8 0 0 0 3.4 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        )}
        {unseen > 0 && (
          <span
            aria-hidden
            // On the phone it stands on the bell's own shoulder, as in the app, parted from it by the ground.
            className={`absolute ${bar ? "end-[3px] top-[5px]" : "-right-0.5 -top-0.5"} grid h-4 min-w-4 place-items-center rounded-[var(--adm-radius-pill)] px-1 font-sans text-[10px] font-bold tabular-nums`}
            style={{
              background: "var(--adm-accent)",
              color: "var(--adm-bg)",
              boxShadow: bar ? "0 0 0 2px var(--adm-bg)" : undefined,
              // Only on arrival, and only once: a badge that pulses forever is
              // a thing operators learn to stop seeing.
              animation: reduced ? undefined : "adm-badge-pop 420ms cubic-bezier(0.16,1,0.3,1)",
            }}
          >
            {unseen > 9 ? "9+" : unseen}
          </span>
        )}
      </button>

      {open && (
        <>
          {/* Click-away. Below the panel, above everything else, and a button
              so it is reachable without a pointer. */}
          <button
            type="button"
            aria-label="Close activity"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[45] cursor-default"
          />
          <div
            role="dialog"
            aria-label="Activity"
            /* FIXED ON A PHONE, ANCHORED ON A DESKTOP.
             *
             * `absolute right-0` positions against the bell's own 44px
             * wrapper. Below lg, TabSearch is flex-1 and absorbs every spare
             * pixel, which pins the bell to the bar's LEFT edge, so a panel
             * hung from it ran off the left of a 375px screen. Below lg it is
             * a fixed sheet inset from both edges instead. THE BREAKPOINT IS
             * lg BECAUSE TabSearch's IS (TabSearch.tsx: flex-1 lg:flex-none):
             * any change here has to move with that class. */
            className="fixed inset-x-3 top-[calc(var(--adm-topbar-h,69px)+8px)] z-[46] w-auto rounded-[var(--adm-radius)] border p-3 lg:absolute lg:inset-x-auto lg:right-0 lg:top-[calc(100%+8px)] lg:w-[min(92vw,560px)]"
            style={{
              background: "var(--adm-sheet)",
              borderColor: "var(--adm-line)",
              boxShadow: "var(--adm-shadow-card)",
              animation: reduced ? undefined : "adm-activity-in 260ms cubic-bezier(0.16,1,0.3,1)",
            }}
          >
            <div className="mb-2 flex items-baseline justify-between gap-3 px-1">
              <p className="font-sans text-[12px] font-semibold" style={{ color: "var(--adm-ink)" }}>
                Activity
              </p>
              <p className="truncate font-sans text-[11.5px]" style={{ color: "var(--adm-ink-3)" }}>
                {newHere > 0 ? `${newHere} new since you last opened this` : "Everything, newest first"}
              </p>
            </div>

            {!ready ? (
              <p className="px-1 py-6 text-center font-sans text-[12.5px]" style={{ color: "var(--adm-ink-3)" }}>
                {tl.status === "failed" ? "The activity could not be read just now." : "Reading the activity."}
              </p>
            ) : (
              <ActivityList
                items={items}
                litFrom={litFrom}
                now={now}
                onOpen={(e) => go(e.tab)}
                foot={
                  <>
                    <span className="font-sans text-[12px] leading-snug" style={{ color: "var(--adm-ink-3)" }}>
                      {tl.loadingMore
                        ? "Reading the week before."
                        : tl.moreFailed
                          ? "The week before could not be read."
                          : tl.more && tl.oldest
                            ? `Back to ${new Date(tl.oldest).toLocaleDateString("en-US", { month: "short", day: "numeric" })}.`
                            : "That is everything."}
                    </span>
                    {tl.more && !tl.loadingMore ? (
                      <button
                        type="button"
                        onClick={loadOlder}
                        className="adm-control -my-2 min-h-11 font-sans text-[12.5px] underline underline-offset-4"
                        style={{ color: "var(--adm-ink-2)", "--_bg": "transparent", "--_bg-hover": "transparent" } as React.CSSProperties}
                      >
                        {tl.moreFailed ? "Try again" : "Show older"}
                      </button>
                    ) : null}
                  </>
                }
              />
            )}
          </div>
        </>
      )}
    </div>
  );
}

/**
 * What happened, newest first, down the page. It was a strip of 200px cards that scrolled sideways, and an
 * address longer than its card ran over the next one (his picture of 2026-12-23). A row is as tall as its words.
 */
export function ActivityList({
  items,
  litFrom,
  now,
  onOpen,
  foot,
}: {
  items: SinceEvent[];
  /** Everything after this is new since he last looked. */
  litFrom: string | null;
  now: number;
  onOpen: (e: SinceEvent) => void;
  foot?: React.ReactNode;
}) {
  return (
    <div className="-mx-1 max-h-[min(62dvh,520px)] overflow-y-auto overscroll-contain px-1">
      {items.length === 0 ? (
        <p className="py-6 font-sans text-[13px]" style={{ color: "var(--adm-ink-3)" }}>
          Nothing has happened this week yet.
        </p>
      ) : (
        <ul>
          {items.map((e, i) => {
            const at = Date.parse(e.at);
            const isNew = litFrom !== null && at > Date.parse(litFrom);
            return (
              <li key={`${e.kind}-${e.at}-${i}`} style={i ? { borderTop: "1px solid var(--adm-line)" } : undefined}>
                <button
                  type="button"
                  onClick={() => onOpen(e)}
                  className="adm-control grid min-h-14 w-full grid-cols-[8px_minmax(0,1fr)_auto] items-start gap-x-3 rounded-[var(--adm-radius-sm)] px-1.5 py-3 text-start"
                  style={{ "--_bg": "transparent", "--_bg-hover": "var(--adm-hover)" } as React.CSSProperties}
                >
                  <span aria-hidden className="mt-[7px] size-1.5 rounded-full" style={{ background: isNew ? "var(--adm-accent)" : "transparent" }} />
                  <span className="min-w-0">
                    <span className={"block font-sans text-[14px] font-medium leading-5 " + (e.money ? SENSITIVE : "")} style={{ color: "var(--adm-ink)" }}>
                      {e.title}
                      {isNew ? <span className="sr-only"> (new)</span> : null}
                    </span>
                    {e.detail ? (
                      <span
                        className={"mt-0.5 block font-sans text-[12.5px] leading-[18px] [overflow-wrap:anywhere] " + (e.sensitive ? SENSITIVE : "")}
                        style={{ color: "var(--adm-ink-2)" }}
                      >
                        {e.detail}
                      </span>
                    ) : null}
                  </span>
                  {/* Both ways: how long ago is what he reads, the clock is what he needs beside another system. */}
                  <span className="pt-0.5 text-end font-sans text-[12px] leading-[17px] tabular-nums" style={{ color: "var(--adm-ink-3)" }}>
                    {agoLabel(at, now)}
                    <span className="block">{clockLabel(at)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {foot ? (
        <div className="flex items-center justify-between gap-3 px-1.5 pb-1 pt-3" style={{ borderTop: "1px solid var(--adm-line)" }}>
          {foot}
        </div>
      ) : null}
    </div>
  );
}
