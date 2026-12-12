"use client";

import { useEffect, useSyncExternalStore } from "react";

import { StrategyView } from "./StrategyView";
import roadmap from "@/data/release/roadmap.json";
import { levelOne } from "@/lib/admin/level";
import type { GoalStep, GoalsData } from "@/lib/admin/milestones";
import type { NextUpdate, RoadmapState } from "@/lib/admin/strategy";
import { minimumProgress, type ContentIds } from "@/lib/release/updateMinimum";

/**
 * Strategy on made-up numbers, for app/admin/strategy-preview: the page he said yes to on
 * 2026-12-09 (docs/plans/v2.0/admin-review.md, "15. Strategy"), drawn by the page's own component
 * (StrategyView), and its states to look at before it reads a real week.
 *
 * EVERY FIGURE HERE IS MADE UP, as in GoalsPreview: the repository is public and his numbers live
 * in the database. The eras, the release names and 2.1's parts are the real ones (data/release).
 */

const step = (s: Partial<GoalStep> & Pick<GoalStep, "id" | "name" | "weeklyCents">): GoalStep => ({
  reachedOn: null,
  heldWeeks: 0,
  moreMembers: null,
  byPace: null,
  byFive: null,
  ...s,
});

// Nov 10 to Dec 30, so the targets' dashed line (from Dec 11) shows beside the counted one.
const DAYS = Array.from({ length: 51 }, (_, i) => new Date(Date.UTC(2026, 10, 10 + i)).toISOString().slice(0, 10));
const LAST = DAYS.length - 1;
const wiggle = (i: number, k: number, a: number) => (i > 0 && i < LAST ? Math.sin(i * k) * a : 0);

const SAMPLE = {
  today: "2026-12-30",
  weeklyCents: 6_100,
  steps: [
    step({ id: "bills", name: "Pays its own bills", weeklyCents: 7_000, moreMembers: 6, byPace: "2027-01-05" }),
    step({ id: "tenth", name: "A tenth of the way", weeklyCents: 22_000, moreMembers: 94, byPace: "2027-04-12" }),
    step({ id: "quarter", name: "A quarter of the way", weeklyCents: 44_500, moreMembers: 226, byPace: "2027-09-06" }),
    step({ id: "half", name: "Halfway", weeklyCents: 82_000, moreMembers: 447, byPace: "2028-03-06" }),
    step({ id: "first", name: "The first mark", weeklyCents: 150_000, moreMembers: 847 }),
    step({ id: "second", name: "The second mark", weeklyCents: 300_000, moreMembers: 1_729 }),
  ],
  badges: [
    { id: "first", name: "First member", how: "Your first paying member", earnedOn: "2026-11-11", tier: 1 },
    { id: "hundred", name: "100 members", how: "100 paying at once", earnedOn: null, tier: 2 },
    { id: "perfect", name: "Perfect week", how: "All four quests in one week", earnedOn: null, tier: 3 },
    { id: "streak", name: "Hot streak", how: "Four weeks of growth in a row", earnedOn: "2026-12-08", tier: 3 },
    { id: "record", name: "Record week", how: "Beat your best week", earnedOn: "2026-12-08", tier: 4 },
    { id: "monthly", name: "Monthly first", how: "Monthly is 70% of the number", earnedOn: null, tier: 2 },
    { id: "keeper", name: "Keeper", how: "Under 1% leaving four weeks running", earnedOn: null, tier: 4 },
    { id: "refunds", name: "Clean month", how: "A month with no refunds", earnedOn: "2026-12-01", tier: 3 },
    { id: "five-hundred", name: "500 members", how: "500 paying at once", earnedOn: null, tier: 5 },
  ],
  records: [
    { name: "Best week", value: 6_100, unit: "money", on: "2026-12-08", isNew: false },
    { name: "Most joined in a week", value: 9, unit: "count", on: "2026-11-17", isNew: false },
    { name: "Longest streak", value: 4, unit: "weeks", on: "2026-12-08", isNew: false },
  ],
  series: {
    days: DAYS,
    weeklyCents: DAYS.map((_, i) => Math.round(1_400 + 4_700 * Math.pow(i / LAST, 1.2) + wiggle(i, 1.7, 160))),
    paying: DAYS.map((_, i) => Math.round(4 + 25 * Math.pow(i / LAST, 1.05) + wiggle(i, 1.3, 0.8))),
  },
  byDay: {
    goals: [{ name: "Free in the bank", cents: 200_000, by: "2027-01-31", extraCents: 128_000, pct: 64, toGoCents: 72_000, daysLeft: 53, aWeekCents: 9_500, reached: false, passed: false }],
    bankCents: 161_840,
    bankNote: null,
    held: { billsCents: 21_240, billsFrom: "bank", ordersCents: 5_498, ordersOpen: 2, boxesCents: 0, boxesOpen: 0 },
    missing: [],
  },
} as unknown as GoalsData;

// 2.1 so far, made up: four saints and one prayer more than 2.0 carried.
const was: ContentIds = { saints: [], chants: [], history: [], prayers: [] };
const SAMPLE_NEXT: NextUpdate = {
  shipped: "2.0",
  version: "2.1",
  day: "2026-12-21",
  progress: minimumProgress(was, { saints: ["a", "b", "c", "d"], chants: [], history: [], prayers: ["p"] }),
  items: roadmap.items.map((i) => ({ ...i, state: i.state as RoadmapState })),
};

// The month's figures for the targets, made up like the rest.
const SAMPLE_LEVEL = levelOne({ netPlusCents: 24_650, costsCents: 34_700, costsFrom: "lines", paid: 29, trials: 2, cancelling: 4, newWeek: 150, newPrevWeek: 120, new30: 610, mrrCents: 29_000 });

const noop = () => () => {};

export function StrategyPreview({ theme, state = "full" }: { theme: "dark" | "light"; state?: "full" | "loading" }) {
  // The charts measure their width in the browser, so the samples are drawn there alone.
  const inBrowser = useSyncExternalStore(noop, () => true, () => false);

  useEffect(() => {
    const h = document.documentElement;
    const wear = () => {
      const mode = h.getAttribute("data-reading-mode");
      h.setAttribute("data-adm-theme", mode === null ? theme : mode === "parchment" ? "light" : "dark");
    };
    wear();
    const watch = new MutationObserver(wear);
    watch.observe(h, { attributes: true, attributeFilter: ["data-reading-mode"] });
    return () => watch.disconnect();
  }, [theme]);

  const full = state === "full";
  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <main className="mx-auto w-full max-w-[720px] px-4 pb-16 pt-6 font-sans" data-strategy-preview>
        <h1 className="font-sans text-[24px] font-[650] leading-[1.15] tracking-[-0.02em] md:text-[28px]" style={{ color: "var(--adm-ink)" }}>
          Strategy
        </h1>
        <p className="mt-1.5 font-sans text-[14px]" style={{ color: "var(--adm-ink-3)" }}>
          Where Purify is, and what comes next.
        </p>
        {inBrowser ? (
          <StrategyView
            goals={{ data: full ? SAMPLE : null, failed: false }}
            next={{ data: full ? SAMPLE_NEXT : null, failed: false }}
            level={{ data: full ? SAMPLE_LEVEL : null, failed: false }}
            doors={{
              counted: { accounts: 1_180, paying: 36 },
              model: { annual: 11_000, scenario: "moderate" },
              markets: { name: "Spanish" },
            }}
          />
        ) : null}
      </main>
    </div>
  );
}
