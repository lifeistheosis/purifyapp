"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";

import { LineChart, chartColors } from "../charts";
import { Bar, Row } from "../goals/GoalsView";
import { Head, SubHead } from "../money/Head";
import type { StatusTone } from "../primitives";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Lock } from "@/components/ui/icons/Lock";
import { Seal } from "@/components/ui/icons/Seal";

/**
 * The Strategy page as proposed on 2026-12-09, drawn for his yes
 * (docs/plans/v2.0/admin-review.md, "15. Strategy"): eras, goals, the story
 * in two charts, badges and records, the roadmap, and what the plan rests on.
 * One column, phone first, from the admin's own parts.
 *
 * EVERY FIGURE HERE IS MADE UP, as in GoalsPreview: the repository is public
 * and his numbers live in the database. The release names, their days and
 * 2.1's parts are the real ones (data/changelog, docs/plans/v2.1/SCOPE.md).
 */

const ink = { color: "var(--adm-ink)" } as const;
const ink2 = { color: "var(--adm-ink-2)" } as const;
const ink3 = { color: "var(--adm-ink-3)" } as const;

// ── Made-up samples, consistent with one another ─────────────────────────
// $61 a week now, about $1.70 a week a member; the goals' members follow.

type EraState = "lived" | "now" | "ahead";
const ERAS: { name: string; when: string; state: EraState }[] = [
  { name: "The Beta", when: "May to Aug", state: "lived" },
  { name: "1.0 to 1.9", when: "Aug to Dec", state: "lived" },
  { name: "2.0", when: "Now", state: "now" },
  { name: "Era 4", when: "Ahead", state: "ahead" },
  { name: "Era 5", when: "Ahead", state: "ahead" },
];

type Goal = { name: string; amount: string; note: string; pct: number; next?: boolean };
const GOALS: Goal[] = [
  { name: "Pays its own bills", amount: "$70", note: "6 more members · by Jan 5 · opens era 4", pct: 87, next: true },
  { name: "A tenth of the way", amount: "$220", note: "94 more members · by Apr 2027", pct: 28 },
  { name: "A quarter of the way", amount: "$445", note: "226 more members · by Sep 2027", pct: 14 },
  { name: "Halfway", amount: "$820", note: "447 more members · by Mar 2028", pct: 7 },
  { name: "The first mark", amount: "$1,500", note: "847 more members · opens era 5", pct: 4 },
  { name: "The second mark", amount: "$3,000", note: "1,729 more members", pct: 2 },
];

const DAYS = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 10, 10 + i));
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
});
const INCOME = DAYS.map((_, i) => Math.round(14 + 47 * Math.pow(i / 29, 1.2) + Math.sin(i * 1.7) * 1.6 * (i > 0 && i < 29 ? 1 : 0)));
const PLAN = DAYS.map((_, i) => Math.round(118 * Math.pow(152 / 118, i / 29)));
const MEMBERS = DAYS.map((_, i) => Math.round(4 + 32 * Math.pow(i / 29, 1.05) + (i > 0 && i < 29 ? Math.sin(i * 1.3) * 0.8 : 0)));

const BADGES: { name: string; how: string; on: string | null }[] = [
  { name: "Hot streak", how: "Four weeks of growth in a row", on: "Dec 8" },
  { name: "Record week", how: "Beat your best week", on: "Dec 8" },
  { name: "Clean month", how: "A month with no refunds", on: "Dec 1" },
  { name: "First member", how: "Your first paying member", on: "Nov 11" },
  { name: "Perfect week", how: "All four quests in one week", on: null },
  { name: "Monthly first", how: "Monthly is 70% of the number", on: null },
  { name: "Keeper", how: "Under 1% leaving four weeks running", on: null },
  { name: "100 members", how: "100 paying at once", on: null },
  { name: "500 members", how: "500 paying at once", on: null },
];

// The floor every update keeps (his word, 2026-12-09: "a sustainable minimum for every single update",
// then "actually lets do 10-20 saints"): at least 10 new saints, 20 the aim. Counted against the last
// release's own list when built; made up here.
const FLOOR: { name: string; done: number; min: number; aim: number }[] = [{ name: "New saints", done: 4, min: 10, aim: 20 }];

const ROADMAP: { name: string; note: string; state: { tone: StatusTone; word: string } }[] = [
  { name: "A big list of chants", note: "Words as sung, timed", state: { tone: "wait", word: "Your list" } },
  { name: "The life of Christ", note: "From the Annunciation to Pentecost", state: { tone: "idle", word: "Planned" } },
  { name: "The History journey on a map", note: "Promised on the 2.0 card", state: { tone: "idle", word: "Planned" } },
  { name: "Community links in the apps", note: "Promised to readers", state: { tone: "idle", word: "Planned" } },
  { name: "Calendars by jurisdiction", note: "With their fasting rules", state: { tone: "idle", word: "Planned" } },
];

const DOORS: { name: string; note: string }[] = [
  { name: "The investor plan", note: "Revenue a year against the plan" },
  { name: "Counted", note: "1,180 accounts · 36 paying" },
  { name: "The model", note: "$11K a year at the base case" },
  { name: "Markets", note: "Spanish would add the most" },
];

// ── The page ─────────────────────────────────────────────────────────────

const noop = () => () => {};

export function StrategyPreview({ theme }: { theme: "dark" | "light" }) {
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

  return (
    <div className="adm adm-page min-h-[100dvh]" style={{ background: "var(--adm-bg)", color: "var(--adm-ink)" }}>
      <main className="mx-auto w-full max-w-[720px] px-4 pb-16 pt-6 font-sans" data-strategy-preview>
        <h1 className="font-sans text-[24px] font-[650] leading-[1.15] tracking-[-0.02em] md:text-[28px]" style={ink}>
          Strategy
        </h1>
        <p className="mt-1.5 font-sans text-[14px]" style={ink3}>
          Where Purify is, and what comes next.
        </p>

        <Section id="eras">
          <Head title="Eras" desc="Era 3 of 5 · 2.0 · since Dec 4" />
          <Eras />
        </Section>

        <Section id="goals">
          <Head title="Goals" desc="$61 a week now · 0 of 6 reached" />
          <ol>
            {GOALS.map((g) => (
              <GoalRow key={g.name} goal={g} />
            ))}
          </ol>
          <SubHead className="mt-5">With a day</SubHead>
          <ol>
            <GoalRow goal={{ name: "$2,000 free in the bank", amount: "Jan 31", note: "$1,280 there now · 53 days left", pct: 64 }} />
          </ol>
        </Section>

        <Section id="income">
          <Head title="Income a week" desc="Plus, after the stores' share · since 1.9" />
          {inBrowser ? (
            <LineChart
              height={200}
              labels={DAYS}
              series={[
                { name: "Counted", color: chartColors.primary, data: INCOME },
                { name: "The plan", color: "var(--adm-ink-3)", data: PLAN },
              ]}
            />
          ) : null}
        </Section>

        <Section id="members">
          <Head title="Paying members" desc="Since 1.9 · 26 monthly · 10 yearly" />
          {inBrowser ? (
            <LineChart height={200} labels={DAYS} series={[{ name: "Paying", color: chartColors.primary, data: MEMBERS }]} />
          ) : null}
        </Section>

        <Section id="badges">
          <Head title="Badges" desc="4 of 9 earned" />
          <ul>
            {BADGES.map((b) => (
              <BadgeRow key={b.name} badge={b} />
            ))}
          </ul>
        </Section>

        <Section id="records">
          <Head title="Records" desc="Your bests since 1.9" />
          <ul>
            <Row name="Best week" nameNote="Dec 8" value="$61 a week" />
            <Row name="Most joined in a week" nameNote="Nov 17" value="9" />
            <Row name="Longest streak" nameNote="Dec 8" value="4 weeks" />
          </ul>
        </Section>

        <Section id="roadmap">
          <Head title="Next update" desc="2.1 · in 12 days · Dec 21" />
          <ul>
            {FLOOR.map((f) => (
              <FloorRow key={f.name} {...f} />
            ))}
          </ul>
          <SubHead className="mt-5">Also in 2.1</SubHead>
          <ul>
            {ROADMAP.map((r) => (
              <Row key={r.name} name={r.name} nameNote={r.note} state={r.state} />
            ))}
          </ul>
          <p className="mt-3 text-[12px]" style={ink3}>
            Nothing is planned after 2.1 yet.
          </p>
        </Section>

        <Section id="rests-on">
          <Head title="What the plan rests on" desc="Counted and assumed" />
          <ul>
            {DOORS.map((d) => (
              <li key={d.name} className="border-t first:border-t-0" style={{ borderColor: "var(--adm-line)" }}>
                <button type="button" className="flex min-h-11 w-full items-center justify-between gap-3 py-3 text-start">
                  <span className="min-w-0">
                    <span className="block text-[15px] leading-snug" style={ink}>
                      {d.name}
                    </span>
                    <span className="mt-0.5 block text-[13px]" style={ink3}>
                      {d.note}
                    </span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 rtl:-scale-x-100" style={ink3} />
                </button>
              </li>
            ))}
          </ul>
        </Section>
      </main>
    </div>
  );
}

function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section data-section={id} className="mt-9">
      {children}
    </section>
  );
}

/** The eras on one line of time: the lived ones in the second ink, the present lit, the ones ahead faint. */
function Eras() {
  return (
    <ol className="grid grid-cols-5 gap-1.5">
      {ERAS.map((e) => (
        <li key={e.name} aria-current={e.state === "now" ? "step" : undefined}>
          <span
            aria-hidden
            className="block h-1.5 rounded-full"
            style={{ background: e.state === "now" ? "var(--adm-accent)" : e.state === "lived" ? "var(--adm-ink-3)" : "var(--adm-line)" }}
          />
          <span className={"mt-2 block text-[12px] leading-4" + (e.state === "now" ? " font-medium" : "")} style={e.state === "ahead" ? ink3 : e.state === "now" ? ink : ink2}>
            {e.name}
          </span>
          <span className="block text-[12px] leading-4" style={ink3}>
            {e.when}
          </span>
        </li>
      ))}
    </ol>
  );
}

/** A goal, plainly: its name and amount, one quiet line, and how far the number has come. */
function GoalRow({ goal }: { goal: Goal }) {
  return (
    <li className="border-t first:border-t-0" style={{ borderColor: "var(--adm-line)" }}>
      <button type="button" className="block min-h-11 w-full py-3 text-start" aria-current={goal.next ? "step" : undefined}>
        <span className="flex items-baseline justify-between gap-3">
          <span className={"text-[15px] leading-snug" + (goal.next ? " font-semibold" : "")} style={goal.next ? ink : ink2}>
            {goal.name}
          </span>
          <span className="shrink-0 text-[14px] tabular-nums" style={goal.next ? ink : ink3}>
            {goal.amount}
          </span>
        </span>
        <span className="mt-1 block text-[13px]" style={ink3}>
          {goal.note}
        </span>
        <Bar pct={goal.pct} label={goal.name} thick={goal.next} />
      </button>
    </li>
  );
}

/** The floor's counter: what the next update has added so far against its minimum, and the aim. */
function FloorRow({ name, done, min, aim }: { name: string; done: number; min: number; aim: number }) {
  const met = done >= min;
  return (
    <li className="py-3">
      <span className="flex items-baseline justify-between gap-3">
        <span className="text-[15px] font-semibold leading-snug" style={ink}>
          {name}
        </span>
        <span className="shrink-0 text-[15px] font-semibold tabular-nums" style={ink}>
          {done} of {min}
        </span>
      </span>
      <span className="mt-1 block text-[13px]" style={ink3}>
        {met ? `The minimum is met · aim ${aim}` : `${min - done} more to the minimum · aim ${aim}`}
      </span>
      <Bar pct={Math.min(100, Math.round((done / min) * 100))} label={`the minimum of ${min}`} thick />
    </li>
  );
}

/** A badge, plainly: earned ones in the ink with their day, the rest quiet with what earns them. */
function BadgeRow({ badge }: { badge: { name: string; how: string; on: string | null } }) {
  const earned = badge.on !== null;
  return (
    <li className="flex items-start gap-3 border-t py-3 first:border-t-0" style={{ borderColor: "var(--adm-line)" }}>
      <span className="mt-0.5 grid size-6 shrink-0 place-items-center">
        {earned ? <Seal size={22} style={ink} /> : <Lock size={17} style={ink3} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-snug" style={earned ? ink : ink2}>
          {badge.name}
        </span>
        <span className="mt-0.5 block text-[13px]" style={ink3}>
          {badge.how}
        </span>
      </span>
      <span className="shrink-0 text-[13px] tabular-nums" style={earned ? ink2 : ink3}>
        {earned ? badge.on : "Not yet"}
      </span>
    </li>
  );
}
