/**
 * Strategy, as he said yes to it on 2026-12-09 (docs/plans/v2.0/admin-review.md, "15. Strategy"):
 * the eras, the goals plainly, the story in two charts, badges and records, and the next update's
 * counter. Pure: the view draws what these say, and lib/admin/__tests__/strategy.test.ts holds each
 * figure and each line to the goals' own numbers (lib/admin/milestones.ts), the minimum every update
 * keeps (lib/release/updateMinimum.ts) and the plan (lib/invest/plan.ts).
 */

import type { KindProgress } from "@/lib/release/updateMinimum";
import { BASELINE, daysBetween, membersTarget, nextCheckpoint, weeklyNetTargetCents, type Checkpoint } from "@/lib/strategy/targets";

import type { DayGoalsData } from "./goalByDay";
import type { GoalStep, GoalStepId, GoalsData } from "./milestones";
import type { Level } from "./level";

const DAY_MS = 86_400_000;
const at = (iso: string) => new Date(`${iso}T12:00:00Z`);
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { ...o, timeZone: "UTC" });
const dayMonth = fmt({ month: "short", day: "numeric" });
const monthOnly = fmt({ month: "short" });
const monthYear = fmt({ month: "short", year: "numeric" });

/** "Jan 5", or "Apr 2027" when it is more than half a year off (as the goals page says days). */
export function dayWords(iso: string, today: string): string {
  return at(iso).getTime() - at(today).getTime() > 182 * DAY_MS ? monthYear.format(at(iso)) : dayMonth.format(at(iso));
}

/** "$70", "$1,500", or "$6.40" under ten dollars (as the goals page says money). */
export function money(cents: number): string {
  const dollars = cents / 100;
  const whole = Math.abs(dollars) >= 10;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(whole ? Math.round(dollars) : dollars);
}

const count = new Intl.NumberFormat("en-US");

// ── The eras ─────────────────────────────────────────────────────────────

export type EraDef = { name: string; from?: string; to?: string | null; opensAt?: string };
export type EraView = { name: string; when: string; state: "lived" | "now" | "ahead" };

/**
 * The eras on one line of time (data/release/eras.json): an era lived has its days; one ahead opens
 * on the day its goal was reached, and ends the one before it. The present is the last one begun.
 */
export function eraLine(defs: EraDef[], steps: GoalStep[], today: string): { eras: EraView[]; head: string } {
  const starts = defs.map((d) => d.from ?? (d.opensAt ? (steps.find((s) => s.id === d.opensAt)?.reachedOn ?? null) : null));
  let current = -1;
  starts.forEach((s, i) => {
    if (s !== null && s <= today) current = i;
  });
  const eras = defs.map((d, i): EraView => {
    if (i > current) return { name: d.name, when: "Ahead", state: "ahead" };
    if (i === current) return { name: d.name, when: "Now", state: "now" };
    const end = starts[i + 1] && (starts[i + 1] as string) <= today ? (starts[i + 1] as string) : (d.to ?? today);
    return { name: d.name, when: `${monthOnly.format(at(starts[i] as string))} to ${monthOnly.format(at(end))}`, state: "lived" };
  });
  const head =
    current < 0
      ? `${defs.length} eras`
      : `Era ${current + 1} of ${defs.length} · ${defs[current].name} · since ${dayMonth.format(at(starts[current] as string))}`;
  return { eras, head };
}

// ── The goals, plainly ───────────────────────────────────────────────────

export type GoalRow = {
  id: GoalStepId;
  name: string;
  amount: string;
  note: string;
  /** How far the number has come towards it, 0 to 100. */
  pct: number;
  reached: boolean;
  next: boolean;
};

/** Each goal once: its amount a week, one quiet line, how far along; the first not reached is the next. */
export function goalRows(data: GoalsData, eras: EraDef[]): GoalRow[] {
  const nextId = data.steps.find((s) => s.reachedOn === null)?.id ?? null;
  return data.steps.map((s) => {
    const reached = s.reachedOn !== null;
    const opens = eras.findIndex((e) => e.opensAt === s.id);
    const era = opens >= 0 ? `opens era ${opens + 1}` : null;
    const over = !reached && s.weeklyCents <= data.weeklyCents;
    const parts = reached
      ? [`Reached ${dayWords(s.reachedOn as string, data.today)}`]
      : over
        ? [`Held ${s.heldWeeks} of 4 weeks`, s.byPace ? `reached ${dayWords(s.byPace, data.today)} if it holds` : null]
        : [
            s.moreMembers !== null ? `${count.format(s.moreMembers)} more ${s.moreMembers === 1 ? "member" : "members"}` : null,
            s.byPace ? `by ${dayWords(s.byPace, data.today)}` : null,
          ];
    if (era) parts.push(era);
    return {
      id: s.id,
      name: s.name,
      amount: money(s.weeklyCents),
      note: parts.filter(Boolean).join(" · "),
      pct: reached ? 100 : s.weeklyCents > 0 ? Math.min(100, Math.round((data.weeklyCents / s.weeklyCents) * 100)) : 100,
      reached,
      next: s.id === nextId,
    };
  });
}

/** "$61 a week now · 0 of 6 reached". */
export function goalsHead(data: GoalsData): string {
  const reached = data.steps.filter((s) => s.reachedOn !== null).length;
  return `${money(data.weeklyCents)} a week now · ${reached} of ${data.steps.length} reached`;
}

// ── The story ────────────────────────────────────────────────────────────

export type Story = {
  labels: string[];
  /** Plus a week after the stores' share, in dollars, each day. */
  income: number[];
  /** The targets' Plus a week, after the same share, in dollars, each day. */
  incomeTarget: number[];
  paying: number[];
  payingTarget: number[];
  since: string;
};

/**
 * The two charts' lines, or null before two days are kept. The dashed line is his realistic targets
 * (lib/strategy/targets.ts, his yes of 2026-12-12): from the day they were drawn it runs to the
 * month's checkpoint; before that day it is the counted line itself, since the plan starts where he
 * stood. Income is set against the same measure the counted line is: a week, after the stores' share.
 */
export function story(data: GoalsData): Story | null {
  const s = data.series;
  if (!s || s.days.length < 2) return null;
  const income = s.weeklyCents.map((c) => Math.round(c) / 100);
  // Where the counted lines stood the day the targets were set, when the kept days reach back to it.
  const base = s.days.indexOf(BASELINE.by);
  const fromCents = base >= 0 ? s.weeklyCents[base] : undefined;
  const fromMembers = base >= 0 ? s.paying[base] : undefined;
  return {
    labels: s.days.map((d) => dayMonth.format(at(d))),
    income,
    incomeTarget: s.days.map((d, i) => {
      const t = d >= BASELINE.by ? weeklyNetTargetCents(d, fromCents) : null;
      return t === null ? income[i] : Math.round(t) / 100;
    }),
    paying: s.paying,
    payingTarget: s.days.map((d, i) => {
      const t = d >= BASELINE.by ? membersTarget(d, fromMembers) : null;
      return t === null ? s.paying[i] : t;
    }),
    since: dayMonth.format(at(s.days[0])),
  };
}

// ── The targets this month ───────────────────────────────────────────────

export type TargetRow = {
  label: string;
  now: string;
  target: string;
  /** How far towards the target, 0 to 100; null for a figure that should stay under its target. */
  pct: number | null;
  /** For a figure that should stay under: whether it does. */
  within: boolean | null;
};

/** The checkpoint ahead and each figure against it, from the level read (lib/admin/level.server.ts). */
export function targetRows(level: Level, today: string): { head: string; rows: TargetRow[] } | null {
  const c: Checkpoint | null = nextCheckpoint(today);
  if (!c) return null;
  const pct = (now: number, want: number) => (want > 0 ? Math.max(0, Math.min(100, Math.round((now / want) * 100))) : 100);
  const left = daysBetween(today, c.by);
  const head = `By ${dayMonth.format(at(c.by))} · ${left} ${left === 1 ? "day" : "days"} left${c.note ? ` · ${c.note.toLowerCase()}` : ""}`;
  const rows: TargetRow[] = [
    { label: "Paying members", now: count.format(level.paid), target: count.format(c.members), pct: pct(level.paid, c.members), within: null },
  ];
  if (typeof level.mrrCents === "number") {
    rows.push({ label: "MRR", now: money(level.mrrCents), target: money(c.mrrCents), pct: pct(level.mrrCents, c.mrrCents), within: null });
  }
  if (typeof level.new30 === "number") {
    rows.push({ label: "New accounts in 30 days", now: count.format(level.new30), target: count.format(c.newAccounts), pct: pct(level.new30, c.newAccounts), within: null });
  }
  if (level.paid > 0) {
    const share = Math.round((level.cancelling / level.paid) * 100);
    rows.push({ label: "Members set to end", now: `${share}%`, target: `${c.setToEndPct}% or less`, pct: null, within: share <= c.setToEndPct });
  }
  return { head, rows };
}

// ── Badges and records ───────────────────────────────────────────────────

/** Earned first, the newest first; then the rest in their own order. */
export function badgeRows(data: GoalsData): { name: string; how: string; on: string | null }[] {
  const earned = data.badges
    .filter((b) => b.earnedOn !== null)
    .sort((a, b) => (b.earnedOn as string).localeCompare(a.earnedOn as string));
  const rest = data.badges.filter((b) => b.earnedOn === null);
  return [...earned, ...rest].map((b) => ({ name: b.name, how: b.how, on: b.earnedOn ? dayWords(b.earnedOn, data.today) : null }));
}

export function recordValue(r: GoalsData["records"][number]): string {
  if (r.unit === "money") return `${money(r.value)} a week`;
  if (r.unit === "share") return `${Math.round(r.value * 1000) / 10}%`;
  if (r.unit === "weeks") return `${count.format(r.value)} ${r.value === 1 ? "week" : "weeks"}`;
  return count.format(r.value);
}

// ── The next update ──────────────────────────────────────────────────────

export type RoadmapState = "waiting" | "planned" | "building" | "done" | "hold";
export type RoadmapItem = { name: string; note: string; state: RoadmapState };

/** What app/api/admin/next-update answers. */
export type NextUpdate = {
  /** The last store build's version. */
  shipped: string;
  /** The update being made. */
  version: string;
  /** Its drop day, as 2026-12-21, once one is set. */
  day: string | null;
  progress: KindProgress[];
  items: RoadmapItem[];
};

export const STATE_WORD: Record<RoadmapState, string> = {
  waiting: "Waits on you",
  planned: "Planned",
  building: "Building",
  done: "Done",
  hold: "On hold",
};

/** "2.1 · in 12 days · Dec 21", "2.1 · drop day not set". */
export function nextHead(next: NextUpdate, today: string): string {
  if (!next.day) return `${next.version} · drop day not set`;
  const days = Math.round((at(next.day).getTime() - at(today).getTime()) / DAY_MS);
  const when = days > 1 ? `in ${days} days` : days === 1 ? "tomorrow" : days === 0 ? "today" : `${-days} ${days === -1 ? "day" : "days"} past`;
  return `${next.version} · ${when} · ${dayMonth.format(at(next.day))}`;
}

/** "6 more to the minimum · aim 20", "The minimum is met". */
export function floorNote(p: KindProgress): string {
  const aim = p.aim !== null ? ` · aim ${p.aim}` : "";
  return p.met ? `The minimum is met${aim}` : `${p.min - p.added} more to the minimum${aim}`;
}

// ── His goals with a day ─────────────────────────────────────────────────

/** A goal with a day, plainly: the amount, by when, and how far the extra in the bank has come. */
export function dayGoalRows(byDay: DayGoalsData, today: string): { name: string; amount: string; note: string; pct: number; reached: boolean }[] {
  return byDay.goals.map((g) => ({
    name: g.name,
    amount: money(g.cents),
    note:
      g.extraCents === null
        ? (byDay.bankNote ?? "Counted once the bank can be read")
        : g.passed
          ? g.reached
            ? `Its day, ${dayWords(g.by, today)}, has passed · reached`
            : `Its day, ${dayWords(g.by, today)}, has passed`
          : g.reached
            ? `Reached · by ${dayWords(g.by, today)}`
            : `By ${dayWords(g.by, today)} · ${count.format(g.daysLeft)} ${g.daysLeft === 1 ? "day" : "days"} left`,
    pct: Math.max(0, Math.min(100, Math.round(g.pct))),
    reached: g.reached,
  }));
}
