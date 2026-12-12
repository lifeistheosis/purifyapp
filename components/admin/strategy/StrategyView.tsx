"use client";

import { useEffect, useState, type ReactNode } from "react";

import { LineChart, chartColors } from "../charts";
import { Row } from "../goals/GoalsView";
import { Head, SubHead } from "../money/Head";
import { Skeleton, StatusDot, type StatusTone } from "../primitives";
import eraFile from "@/data/release/eras.json";
import type { Level } from "@/lib/admin/level";
import type { GoalsData } from "@/lib/admin/milestones";
import {
  badgeRows,
  dayGoalRows,
  dayWords,
  eraLine,
  floorNote,
  goalRows,
  goalsHead,
  nextHead,
  recordValue,
  STATE_WORD,
  story,
  targetRows,
  type EraDef,
  type NextUpdate,
  type RoadmapState,
} from "@/lib/admin/strategy";
import { useLiveData } from "@/lib/admin/useLiveData";
import { useReducedMotion } from "@/lib/ui/motion";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Lock } from "@/components/ui/icons/Lock";
import { Seal } from "@/components/ui/icons/Seal";

/**
 * Strategy's first view, as he said yes to it on 2026-12-09 (docs/plans/v2.0/admin-review.md,
 * "15. Strategy"; the drawing was app/admin/strategy-preview): where Purify is and what comes next,
 * one column, phone first. The eras, the goals plainly, the story in two charts, badges and records,
 * the next update with the minimum it keeps (CLAUDE.md, "A minimum for every update"), and the rows
 * to what the plan rests on. Every line is worked out in lib/admin/strategy.ts.
 *
 * Motion, once: the bars and the eras fill when the page opens, at a steady pace with no overshoot;
 * still with the admin's Motion off (lib/ui/motionPreference.ts: the admin follows its own switch).
 */

const ink = { color: "var(--adm-ink)" } as const;
const ink2 = { color: "var(--adm-ink-2)" } as const;
const ink3 = { color: "var(--adm-ink-3)" } as const;

const ERAS = (eraFile as { eras: EraDef[] }).eras;
const ITEMS_SHOWN = 5;

const TONE: Record<RoadmapState, StatusTone> = { waiting: "wait", planned: "idle", building: "good", done: "good", hold: "idle" };

export type StrategyDoors = {
  counted: { accounts: number; paying: number } | null;
  model: { annual: number; scenario: string } | null;
  markets: { name: string } | null;
};

type Loaded<T> = { data: T | null; failed: boolean };

/** Strategy with its two reads: the goals (every five minutes) and the next update. */
export function StrategyLive({ doors }: { doors: StrategyDoors }) {
  const goals = useLiveData<{ data: GoalsData }>("/api/admin/goals", 300_000);
  const next = useLiveData<NextUpdate>("/api/admin/next-update", 600_000);
  const level = useLiveData<Level>("/api/admin/level", 300_000);
  return (
    <StrategyView
      goals={{ data: goals.data?.data ?? null, failed: !goals.loading && !goals.data }}
      next={{ data: next.data, failed: !next.loading && !next.data }}
      level={{ data: level.data, failed: !level.loading && !level.data }}
      doors={doors}
    />
  );
}

export function StrategyView({
  goals,
  next,
  level = { data: null, failed: false },
  doors,
  eras = ERAS,
}: {
  goals: Loaded<GoalsData>;
  next: Loaded<NextUpdate>;
  level?: Loaded<Level>;
  doors: StrategyDoors;
  eras?: EraDef[];
}) {
  const g = goals.data;
  const line = g ? eraLine(eras, g.steps, g.today) : null;
  const rows = g ? goalRows(g, eras) : [];
  const told = g ? story(g) : null;

  return (
    <div className="font-sans" data-strategy>
      <Section id="eras">
        <Head title="Eras" desc={line?.head} />
        {line ? <EraStrip eras={line.eras} /> : <Waiting failed={goals.failed} what="The eras" />}
      </Section>

      <Section id="goals">
        <Head
          title="Goals"
          desc={g ? goalsHead(g) : undefined}
          action={
            <a href="#tab=goals" className="inline-flex min-h-11 min-w-11 items-center justify-end text-[13px] underline underline-offset-[3px]" style={ink2}>
              In full
            </a>
          }
        />
        {g ? (
          <ol>
            {rows.map((r) => (
              <GoalLine key={r.id} name={r.name} amount={r.amount} note={r.note} pct={r.pct} next={r.next} reached={r.reached} />
            ))}
          </ol>
        ) : (
          <Waiting failed={goals.failed} what="The goals" />
        )}
        {g?.byDay && g.byDay.goals.length > 0 ? (
          <>
            <SubHead className="mt-5">With a day</SubHead>
            <ol>
              {dayGoalRows(g.byDay, g.today).map((d, i) => (
                <GoalLine key={i} name={d.name} amount={d.amount} note={d.note} pct={d.pct} next={false} reached={d.reached} />
              ))}
            </ol>
          </>
        ) : null}
      </Section>

      <Section id="targets">
        <TargetsBody level={level} today={g?.today ?? new Date().toISOString().slice(0, 10)} />
      </Section>

      <Section id="income">
        <Head title="Income a week" desc={told ? `Plus, after the stores' share · since ${told.since} · the target dashed` : "Plus, after the stores' share"} />
        {told ? (
          <LineChart
            height={200}
            labels={told.labels}
            series={[
              { name: "Counted", color: chartColors.primary, data: told.income },
              { name: "Target", color: "var(--adm-ink-3)", data: told.incomeTarget },
            ]}
          />
        ) : (
          <Waiting failed={goals.failed} what="The chart" early={g !== null} />
        )}
      </Section>

      <Section id="members">
        <Head title="Paying members" desc={told ? `Since ${told.since} · the target dashed` : undefined} />
        {told ? (
          <LineChart
            height={200}
            labels={told.labels}
            series={[
              { name: "Paying", color: chartColors.primary, data: told.paying },
              { name: "Target", color: "var(--adm-ink-3)", data: told.payingTarget },
            ]}
          />
        ) : (
          <Waiting failed={goals.failed} what="The chart" early={g !== null} />
        )}
      </Section>

      <Section id="badges">
        <Head title="Badges" desc={g ? `${g.badges.filter((b) => b.earnedOn !== null).length} of ${g.badges.length} earned` : undefined} />
        {g ? (
          <ul>
            {badgeRows(g).map((b) => (
              <BadgeLine key={b.name} {...b} />
            ))}
          </ul>
        ) : (
          <Waiting failed={goals.failed} what="The badges" />
        )}
      </Section>

      {g && g.records.length > 0 ? (
        <Section id="records">
          <Head title="Records" desc="Your bests since the events began" />
          <ul>
            {g.records.map((r) => (
              <Row key={r.name} name={r.name} nameNote={r.isNew ? "New this week" : r.on ? dayWords(r.on, g.today) : undefined} value={recordValue(r)} />
            ))}
          </ul>
        </Section>
      ) : null}

      <Section id="roadmap">
        <Head title="Next update" desc={next.data && g ? nextHead(next.data, g.today) : next.data ? nextHead(next.data, new Date().toISOString().slice(0, 10)) : undefined} />
        {next.data ? <NextUpdateBody next={next.data} /> : <Waiting failed={next.failed} what="The next update" />}
      </Section>

      <Section id="rests-on">
        <Head title="What the plan rests on" desc="Counted and assumed" />
        <ul>
          <Door href="#tab=owner-plan" name="The investor plan" note="Revenue a year against the plan" />
          <Door
            href="#tab=owner-today"
            name="Counted"
            note={doors.counted ? `${doors.counted.accounts.toLocaleString("en-US")} accounts · ${doors.counted.paying.toLocaleString("en-US")} paying` : "Accounts and paying members"}
          />
          <Door
            href="#tab=owner-model"
            name="The model"
            note={doors.model ? `${shortUsd(doors.model.annual)} a year at the ${doors.model.scenario} case` : "What the assumptions say"}
          />
          <Door href="#tab=owner-markets" name="Markets" note={doors.markets ? `${doors.markets.name} would add the most` : "Where the reach could come from"} />
        </ul>
      </Section>
    </div>
  );
}

const shortUsd = (n: number) => (n >= 1000 ? `$${Math.round(n / 1000).toLocaleString("en-US")}K` : `$${Math.round(n).toLocaleString("en-US")}`);

function Section({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section data-section={id} className="mt-9 first:mt-2">
      {children}
    </section>
  );
}

function Waiting({ failed, what, early = false }: { failed: boolean; what: string; early?: boolean }) {
  if (early) {
    return (
      <p className="text-[13px]" style={ink3}>
        The chart draws once two days are kept.
      </p>
    );
  }
  return failed ? (
    <p className="text-[13px]" style={ink3}>
      {what} did not load. Reloading tells you whether it was the network or the server.
    </p>
  ) : (
    <Skeleton w="100%" h={56} />
  );
}

/** A width that starts at 0 and moves to its value once, when the page opens; still under reduced motion. */
function useFill(target: number): { width: string; transition: string | undefined } {
  const still = useReducedMotion();
  const [shown, setShown] = useState(still ? target : 0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(target));
    return () => cancelAnimationFrame(id);
  }, [target]);
  return { width: `${still ? target : shown}%`, transition: still ? undefined : "width 700ms cubic-bezier(0.2, 0, 0, 1)" };
}

/** The eras on one line of time: the lived ones in the third ink, the present lit, the ones ahead faint. */
function EraStrip({ eras }: { eras: { name: string; when: string; state: "lived" | "now" | "ahead" }[] }) {
  return (
    <ol className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${eras.length}, minmax(0, 1fr))` }}>
      {eras.map((e) => (
        <li key={e.name} aria-current={e.state === "now" ? "step" : undefined}>
          <span aria-hidden className="block h-1.5 overflow-hidden rounded-full" style={{ background: "var(--adm-line)" }}>
            <EraFill state={e.state} />
          </span>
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

function EraFill({ state }: { state: "lived" | "now" | "ahead" }) {
  const fill = useFill(state === "ahead" ? 0 : 100);
  return (
    <span
      className="block h-full rounded-full"
      style={{ ...fill, background: state === "now" ? "var(--adm-accent)" : "var(--adm-ink-3)" }}
    />
  );
}

/** A thin bar of how far the number has come; the next goal's is thicker. */
function FillBar({ pct, label, thick }: { pct: number; label: string; thick?: boolean }) {
  const fill = useFill(pct);
  return (
    <span
      className={(thick ? "mt-3 h-2" : "mt-2 h-1") + " block w-full overflow-hidden rounded-full"}
      style={{ background: "var(--adm-line)" }}
      role="img"
      aria-label={`${pct}% of the way to ${label}`}
    >
      <span className="block h-full rounded-full" style={{ ...fill, background: thick ? "var(--adm-accent)" : "var(--adm-ink-2)" }} />
    </span>
  );
}

/** His realistic targets (lib/strategy/targets.ts): the checkpoint ahead, and each figure against it. */
function TargetsBody({ level, today }: { level: Loaded<Level>; today: string }) {
  const t = level.data ? targetRows(level.data, today) : null;
  return (
    <>
      <Head title="Targets" desc={t?.head} />
      {t ? (
        <ul>
          {t.rows.map((r) => (
            <li key={r.label} className="border-t py-3 first:border-t-0" style={{ borderColor: "var(--adm-line)" }}>
              <span className="flex items-baseline justify-between gap-3">
                <span className="text-[15px] leading-snug" style={ink}>
                  {r.label}
                </span>
                <span className="shrink-0 text-[14px] tabular-nums" style={ink2}>
                  <span style={ink}>{r.now}</span> {r.pct !== null ? "of" : "· aim"} {r.target}
                </span>
              </span>
              {r.pct !== null ? (
                <FillBar pct={r.pct} label={r.label.toLowerCase()} />
              ) : (
                <span className="mt-1 inline-flex items-center gap-2 text-[13px]" style={ink3}>
                  <StatusDot tone={r.within ? "good" : "wait"} />
                  {r.within ? "Within the target" : "Above the target"}
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : level.data ? (
        <p className="text-[13px]" style={ink3}>
          The targets run to May 2027.
        </p>
      ) : (
        <Waiting failed={level.failed} what="The targets" />
      )}
    </>
  );
}

/** A goal, plainly: its name and amount, one quiet line, and how far the number has come. */
function GoalLine({ name, amount, note, pct, next, reached }: { name: string; amount: string; note: string; pct: number; next: boolean; reached: boolean }) {
  return (
    <li className="border-t py-3 first:border-t-0" style={{ borderColor: "var(--adm-line)" }} aria-current={next ? "step" : undefined}>
      <span className="flex items-baseline justify-between gap-3">
        <span className={"min-w-0 text-[15px] leading-snug" + (next ? " font-semibold" : "")} style={next || reached ? ink : ink2}>
          {name}
        </span>
        <span className="shrink-0 text-[14px] tabular-nums" style={next ? ink : ink3}>
          {amount}
        </span>
      </span>
      {note ? (
        <span className="mt-1 block text-[13px]" style={ink3}>
          {note}
        </span>
      ) : null}
      <FillBar pct={pct} label={name} thick={next} />
    </li>
  );
}

/** A badge, plainly: earned ones in the ink with their day, the rest quiet with what earns them. */
function BadgeLine({ name, how, on }: { name: string; how: string; on: string | null }) {
  const earned = on !== null;
  return (
    <li className="flex items-start gap-3 border-t py-3 first:border-t-0" style={{ borderColor: "var(--adm-line)" }}>
      <span className="mt-0.5 grid size-6 shrink-0 place-items-center">
        {earned ? <Seal size={22} style={ink} /> : <Lock size={17} style={ink3} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] leading-snug" style={earned ? ink : ink2}>
          {name}
        </span>
        <span className="mt-0.5 block text-[13px]" style={ink3}>
          {how}
        </span>
      </span>
      <span className="shrink-0 text-[13px] tabular-nums" style={earned ? ink2 : ink3}>
        {earned ? on : "Not yet"}
      </span>
    </li>
  );
}

/** The minimum's counters, then the update's parts: the first five, the rest a tap away. */
function NextUpdateBody({ next }: { next: NextUpdate }) {
  const [all, setAll] = useState(false);
  const shown = all ? next.items : next.items.slice(0, ITEMS_SHOWN);
  const more = next.items.length - shown.length;
  return (
    <>
      <ul>
        {next.progress.map((p) => (
          <li key={p.kind} className="py-3">
            <span className="flex items-baseline justify-between gap-3">
              <span className="text-[15px] font-semibold leading-snug" style={ink}>
                {p.label}
              </span>
              <span className="shrink-0 text-[15px] font-semibold tabular-nums" style={ink}>
                {p.added} of {p.min}
              </span>
            </span>
            <span className="mt-1 block text-[13px]" style={ink3}>
              {floorNote(p)}
            </span>
            <FillBar pct={Math.min(100, Math.round((p.added / p.min) * 100))} label={`the minimum of ${p.min}`} thick />
          </li>
        ))}
      </ul>
      {next.items.length > 0 ? (
        <>
          <SubHead className="mt-5">Also in {next.version}</SubHead>
          <ul>
            {shown.map((i) => (
              <Row key={i.name} name={i.name} nameNote={i.note} state={{ tone: TONE[i.state], word: STATE_WORD[i.state] }} />
            ))}
          </ul>
          {more > 0 ? (
            <button type="button" onClick={() => setAll(true)} className="mt-1 inline-flex min-h-11 items-center text-[13px] underline underline-offset-[3px]" style={ink2}>
              Show {more} more
            </button>
          ) : null}
        </>
      ) : null}
    </>
  );
}

function Door({ href, name, note }: { href: string; name: string; note: string }) {
  return (
    <li className="border-t first:border-t-0" style={{ borderColor: "var(--adm-line)" }}>
      <a href={href} className="flex min-h-11 w-full items-center justify-between gap-3 py-3 text-start">
        <span className="min-w-0">
          <span className="block text-[15px] leading-snug" style={ink}>
            {name}
          </span>
          <span className="mt-0.5 block text-[13px]" style={ink3}>
            {note}
          </span>
        </span>
        <ChevronRight size={18} className="shrink-0 rtl:-scale-x-100" style={ink3} />
      </a>
    </li>
  );
}
