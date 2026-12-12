/**
 * The realistic targets, his plan on Strategy (his yes of 2026-12-12, "yes to all", to the targets
 * drawn from Purify's own numbers the day before; docs/plans/v2.1/keep-and-convert.md).
 *
 * Where he stood on 2026-12-11 and where each month should end, to May 2027, one year after launch:
 * paying members, MRR (members times their plan's price a month, before the stores' share), new
 * accounts a month, and the share of paying members set to end. February is the month Plus pays the
 * app's own bills (about 40 members); May adds a half-month cushion. They replace the investor
 * plan's hypotheticals on Strategy alone: the investor page (lib/invest/plan.ts) is his to change.
 *
 * Pure: lib/strategy/__tests__/targets.test.ts holds each figure and the line between them.
 */

export type Checkpoint = {
  /** The month's last day, YYYY-MM-DD. */
  by: string;
  members: number;
  /** MRR in cents, before the stores' share. */
  mrrCents: number;
  /** New accounts in a month. */
  newAccounts: number;
  /** The most of paying members set to end, in percent. */
  setToEndPct: number;
  /** What the month means, when it means something. */
  note?: string;
};

/** Where he stood the day the targets were drawn. */
export const BASELINE: Checkpoint = { by: "2026-12-11", members: 25, mrrCents: 25_500, newAccounts: 580, setToEndPct: 17 };

export const TARGETS: Checkpoint[] = [
  { by: "2027-01-31", members: 31, mrrCents: 31_500, newAccounts: 640, setToEndPct: 14 },
  { by: "2027-02-28", members: 40, mrrCents: 41_000, newAccounts: 700, setToEndPct: 10, note: "Pays its own bills" },
  { by: "2027-03-31", members: 46, mrrCents: 47_000, newAccounts: 770, setToEndPct: 10 },
  { by: "2027-04-30", members: 53, mrrCents: 54_000, newAccounts: 850, setToEndPct: 9 },
  { by: "2027-05-31", members: 60, mrrCents: 61_000, newAccounts: 930, setToEndPct: 8, note: "Bills and a cushion" },
];

/** The stores' share, as the admin counts it everywhere (lib/admin/money.ts, STORE_CUT). */
const STORE_SHARE = 0.15;
const DAY_MS = 86_400_000;
const at = (iso: string) => Date.parse(`${iso}T12:00:00Z`);

/** The checkpoint a day is working towards: the first not yet passed, or null after May. */
export function nextCheckpoint(today: string): Checkpoint | null {
  return TARGETS.find((t) => t.by >= today) ?? null;
}

/**
 * A figure on the straight line between checkpoints; null before the baseline or after the last.
 * `from` starts the first stretch where the counted line really stood on the baseline day, so the
 * dashed line leaves the counted one without a jump and still meets every checkpoint.
 */
function along(day: string, pick: (c: Checkpoint) => number, from?: number): number | null {
  const points = [BASELINE, ...TARGETS];
  const t = at(day);
  if (t < at(points[0].by) || t > at(points[points.length - 1].by)) return null;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (t <= at(b.by)) {
      const start = i === 1 && typeof from === "number" ? from : pick(a);
      const f = (t - at(a.by)) / (at(b.by) - at(a.by));
      return start + (pick(b) - start) * f;
    }
  }
  return null;
}

const weekly = (mrrCents: number) => ((mrrCents * 12) / 52) * (1 - STORE_SHARE);

/** The members the plan expects on a day; `from`, the members counted on the baseline day. */
export function membersTarget(day: string, from?: number): number | null {
  const v = along(day, (c) => c.members, from);
  return v === null ? null : Math.round(v * 10) / 10;
}

/**
 * The plan's Plus a week after the stores' share, in cents: the measure Strategy's income chart
 * counts. `fromCents`, that measure as counted on the baseline day.
 */
export function weeklyNetTargetCents(day: string, fromCents?: number): number | null {
  const v = along(day, (c) => weekly(c.mrrCents), fromCents);
  return v === null ? null : Math.round(v);
}

/** Days from one day to another, for "by Jan 31 · 50 days". */
export function daysBetween(from: string, to: string): number {
  return Math.round((at(to) - at(from)) / DAY_MS);
}
