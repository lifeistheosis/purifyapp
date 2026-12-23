"use client";

import { useState } from "react";

import { Head } from "@/components/admin/money/Head";
import { SubTabs } from "@/components/admin/primitives";
import { Check } from "@/components/ui/icons/Check";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { useReducedMotion } from "@/lib/ui/motion";
import {
  STEPS,
  dayWords,
  doneJobs,
  jobsAt,
  lookBackOn,
  needing,
  openJobs,
  ticksOf,
  type Board,
  type Job,
  type Release,
  type StepId,
  type Tick,
} from "@/lib/work/board";

/**
 * The pipeline (his word, 2026-12-23): where every job stands, everything done and to do, and the updates
 * ahead. Three views of one list (data/work/board.json), so nothing is written down twice. The first
 * version, for his yes: docs/plans/v2.1/pipeline/README.md.
 */

const ink = { color: "var(--adm-ink)" };
const ink2 = { color: "var(--adm-ink-2)" };
const ink3 = { color: "var(--adm-ink-3)" };
const line = "1px solid var(--adm-line)";

type View = "now" | "checklist" | "roadmap";

export function PipelineView({ board }: { board: Board }) {
  const [view, setView] = useState<View>("now");
  return (
    <div>
      <div className="mt-5">
        <SubTabs
          tabs={[
            ["now", "Now"],
            ["checklist", "Checklist"],
            ["roadmap", "Roadmap"],
          ]}
          active={view}
          onChange={setView}
        />
      </div>
      <div key={view} className="adm-panel-enter mt-7">
        {view === "now" ? <Now board={board} /> : view === "checklist" ? <Checklist board={board} /> : <Roadmap board={board} />}
      </div>
    </div>
  );
}

// ── Now: the pipeline ─────────────────────────────────────────────────────

function Now({ board }: { board: Board }) {
  // No step chosen is where the page opens: what waits on him, whatever step it stands at.
  const [step, setStep] = useState<StepId | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const now = STEPS.find((s) => s.id === step);
  const jobs = step ? jobsAt(board, step) : needing(board);
  const choose = (s: StepId | null) => {
    setStep(s);
    setOpen(null);
  };
  // On a phone a job opens in its place. A computer has the room to show the chosen job's steps beside the list.
  const shown = jobs.find((j) => j.id === open) ?? jobs[0];
  return (
    <>
      <Track board={board} step={step} onStep={(s) => choose(s === step ? null : s)} />
      <section key={step ?? "needs"} className="adm-panel-enter mt-8">
        <Head
          title={now?.name ?? "Needs you"}
          desc={now?.line ?? "Your answer moves these."}
          action={
            step ? (
              <button
                type="button"
                onClick={() => choose(null)}
                className="adm-control -my-3 min-h-11 shrink-0 font-sans text-[12.5px] underline underline-offset-4"
                style={{ ...ink2, "--_bg": "transparent", "--_bg-hover": "transparent" } as React.CSSProperties}
              >
                What needs you
              </button>
            ) : null
          }
        />
        {shown ? (
          <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-14">
            <ul>
              {jobs.map((j) => (
                <JobRow key={j.id} job={j} open={open === j.id} shown={shown.id === j.id} at={step ? null : STEPS.find((s) => s.id === j.step)!.state} onToggle={() => setOpen(open === j.id ? null : j.id)} />
              ))}
            </ul>
            <aside key={shown.id} className="adm-panel-enter hidden self-start pt-3.5 lg:sticky lg:top-6 lg:block">
              <Head title={shown.title} desc="Its steps, and where it stands." />
              <Steps job={shown} />
            </aside>
          </div>
        ) : (
          <p className="py-4 font-sans text-[13px]" style={{ ...ink3, borderTop: line }}>
            Nothing here right now.
          </p>
        )}
      </section>
    </>
  );
}

/** The seven steps on one line, each with how many jobs stand at it. A tap shows them, and a second tap goes back. */
function Track({ board, step, onStep }: { board: Board; step: StepId | null; onStep: (s: StepId) => void }) {
  const still = useReducedMotion();
  return (
    <div className="relative" role="group" aria-label="The steps, and how many jobs stand at each">
      <span aria-hidden className="absolute top-[21px] h-px overflow-hidden" style={{ insetInline: `${100 / (STEPS.length * 2)}%`, background: "var(--adm-line-strong)" }}>
        {still ? null : <span className="adm-pipe-light block h-full w-full" />}
      </span>
      <ul className="relative grid" style={{ gridTemplateColumns: `repeat(${STEPS.length}, minmax(0, 1fr))` }}>
        {STEPS.map((s) => {
          const jobs = jobsAt(board, s.id);
          const count = jobs.length;
          const on = s.id === step;
          // A bright ring: something at this step waits on him.
          const calls = !on && jobs.some((j) => j.needs);
          return (
            <li key={s.id} className="grid justify-items-center">
              <button
                type="button"
                aria-pressed={on}
                aria-label={`${s.name}: ${count} ${count === 1 ? "job" : "jobs"}${jobs.some((j) => j.needs) ? ", waiting on you" : ""}`}
                onClick={() => onStep(s.id)}
                className="adm-control grid min-h-[76px] w-full min-w-11 content-start justify-items-center gap-2 rounded-[10px]"
                style={{ "--_bg": "transparent", "--_bg-hover": "transparent" } as React.CSSProperties}
              >
                <span
                  className="grid size-[42px] place-items-center rounded-full font-sans text-[16px] font-[650] tabular-nums transition-[background-color,color,box-shadow] duration-200"
                  style={{
                    background: on ? "var(--adm-accent)" : "var(--adm-sheet)",
                    color: on ? "var(--adm-on-accent)" : count ? "var(--adm-ink)" : "var(--adm-ink-3)",
                    boxShadow: on || calls ? "inset 0 0 0 1.5px var(--adm-accent)" : "inset 0 0 0 1px var(--adm-line-strong)",
                  }}
                >
                  {count}
                </span>
                <span className="text-balance px-0.5 text-center font-sans text-[12px] leading-[15px]" style={on ? { ...ink, fontWeight: 600 } : ink3}>
                  {s.name}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function JobRow({ job, open, shown, at, onToggle }: { job: Job; open: boolean; shown: boolean; at: string | null; onToggle: () => void }) {
  const facts = [job.area, at ?? job.from, job.release ? `For ${job.release}` : null, job.live ? `Since ${dayWords(job.live)}` : null].filter(Boolean).join(" · ");
  return (
    <li data-shown={shown} style={{ borderTop: line }} className="lg:-mx-3 lg:px-3 lg:data-[shown=true]:rounded-[10px] lg:data-[shown=true]:!border-t-transparent lg:data-[shown=true]:bg-[var(--adm-panel-2)] lg:[&[data-shown=true]+li]:!border-t-transparent">
      <button
        type="button"
        aria-expanded={open}
        onClick={onToggle}
        className="adm-control grid min-h-14 w-full grid-cols-[minmax(0,1fr)_18px] items-start gap-3 py-3.5 text-start"
        style={{ "--_bg": "transparent", "--_bg-hover": "transparent" } as React.CSSProperties}
      >
        <span className="min-w-0">
          <span className="block font-sans text-[15px] font-medium leading-5" style={ink}>
            {job.title}
          </span>
          {job.needs ? (
            <span className="mt-1 block font-sans text-[13.5px] leading-[19px]" style={ink2}>
              {job.needs}
            </span>
          ) : null}
          <span className="mt-1 block font-sans text-[12px] leading-4" style={ink3}>
            {facts}
          </span>
        </span>
        <ChevronDown size={18} aria-hidden className={`mt-px transition-transform duration-200 lg:hidden ${open ? "rotate-180" : ""}`} style={ink3} />
      </button>
      {open ? (
        <div className="adm-panel-enter mb-5 mt-1 ps-0.5 lg:hidden">
          <Steps job={job} />
        </div>
      ) : null}
    </li>
  );
}

/** A job's own checklist, in the order it goes through. */
function Steps({ job }: { job: Job }) {
  return (
    <ol className="grid gap-3" aria-label={`${job.title}: its checklist`}>
      {ticksOf(job).map((t) => (
        <TickRow key={t.name} tick={t} />
      ))}
    </ol>
  );
}

function TickRow({ tick }: { tick: Tick }) {
  return (
    <li className="grid grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-3">
      <Mark state={tick.state} />
      <span className="font-sans text-[13.5px] leading-5" style={tick.state === "now" ? { ...ink, fontWeight: 600 } : tick.state === "done" ? ink2 : ink3}>
        {tick.name}
        {tick.state === "now" ? <span className="sr-only"> (now)</span> : null}
      </span>
      {tick.when ? (
        <span className="font-sans text-[12px] tabular-nums" style={ink3}>
          {tick.when}
        </span>
      ) : null}
    </li>
  );
}

/** Done is solid with its tick, now is a ring with its centre lit, ahead is an empty ring. */
function Mark({ state }: { state: Tick["state"] }) {
  return (
    <span
      aria-hidden
      className="grid size-5 place-items-center rounded-full"
      style={{
        background: state === "done" ? "var(--adm-accent)" : "transparent",
        color: "var(--adm-on-accent)",
        boxShadow: state === "done" ? "none" : state === "now" ? "inset 0 0 0 1.5px var(--adm-accent)" : "inset 0 0 0 1px var(--adm-line-strong)",
      }}
    >
      {state === "done" ? <Check size={13} /> : state === "now" ? <span className="size-2 rounded-full" style={{ background: "var(--adm-accent)" }} /> : null}
    </span>
  );
}

// ── The checklist ───────────────────────────────────────────────────────

function Checklist({ board }: { board: Board }) {
  const done = doneJobs(board);
  const todo = openJobs(board);
  return (
    <div className="grid gap-10 md:grid-cols-2 md:gap-12">
      <section>
        <Head title={`To do, ${todo.length}`} desc="What needs you first, then the nearest to done." />
        <ul>
          {todo.map((j) => (
            <ListRow key={j.id} job={j} />
          ))}
        </ul>
      </section>
      <section>
        <Head title={`Done, ${done.length}`} desc="Everything readers have, the newest first." />
        <ul>
          {done.map((j) => (
            <ListRow key={j.id} job={j} />
          ))}
        </ul>
      </section>
    </div>
  );
}

function ListRow({ job }: { job: Job }) {
  const step = STEPS.find((s) => s.id === job.step)!;
  return (
    <li className="grid grid-cols-[20px_minmax(0,1fr)_auto] items-start gap-3 py-3" style={{ borderTop: line }}>
      <Mark state={job.live ? "done" : "ahead"} />
      <span className="min-w-0">
        <span className="block font-sans text-[14px] font-medium leading-5" style={ink}>
          {job.title}
        </span>
        <span className="mt-0.5 block font-sans text-[12px] leading-4" style={ink3}>
          {job.live ? `${job.area} · Look back ${dayWords(lookBackOn(job.live))}` : job.area}
        </span>
      </span>
      <span className="pt-0.5 font-sans text-[12px] tabular-nums" style={job.needs ? ink : ink3}>
        {job.live ? dayWords(job.live) : job.needs ? "Needs you" : step.name}
      </span>
    </li>
  );
}

// ── The roadmap ─────────────────────────────────────────────────────────

const STATE_WORDS: Record<Release["state"], string> = { out: "Out", next: "Next", proposed: "Proposed", later: "" };

function Roadmap({ board }: { board: Board }) {
  return (
    <ol className="relative">
      <span aria-hidden className="absolute bottom-6 start-[5px] top-3 w-px" style={{ background: "var(--adm-line-strong)" }} />
      {board.releases.map((r) => (
        <ReleaseRow key={r.version} release={r} />
      ))}
    </ol>
  );
}

function ReleaseRow({ release: r }: { release: Release }) {
  const done = r.parts.filter((p) => p.done).length;
  const next = r.state === "next";
  return (
    <li className="relative pb-10 ps-7 last:pb-2">
      <span
        aria-hidden
        className="absolute start-0 top-[9px] size-[11px] rounded-full"
        style={{ background: r.state === "out" || next ? "var(--adm-accent)" : "var(--adm-bg)", boxShadow: r.state === "out" || next ? "0 0 0 4px var(--adm-bg)" : "inset 0 0 0 1.5px var(--adm-ink-3), 0 0 0 4px var(--adm-bg)" }}
      />
      <div className="flex min-w-0 items-baseline gap-3">
        <h2 className="font-sans text-[20px] font-[650] leading-7 tracking-[-0.01em] tabular-nums" style={ink}>
          {r.version}
        </h2>
        <span className="font-sans text-[12.5px]" style={next ? ink2 : ink3}>
          {r.on ? `${STATE_WORDS[r.state]} since ${dayWords(r.on)}` : STATE_WORDS[r.state]}
        </span>
      </div>
      <p className="font-sans text-[14px] leading-5" style={ink2}>
        {r.name}
      </p>
      {next ? (
        <div className="mt-4 grid max-w-[420px] grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <span className="block h-1 overflow-hidden rounded-full" style={{ background: "var(--adm-line-strong)" }} role="img" aria-label={`${done} of ${r.parts.length} done`}>
            <span className="block h-full rounded-full" style={{ width: `${(done / r.parts.length) * 100}%`, background: "var(--adm-accent)" }} />
          </span>
          <span className="font-sans text-[12.5px] tabular-nums" style={ink2}>
            {done} of {r.parts.length}
          </span>
        </div>
      ) : null}
      {r.parts.length ? (
        <ul className="mt-4 grid max-w-[520px] gap-3">
          {r.parts.map((p) => (
            <li key={p.name} className="grid grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-3">
              <Mark state={p.done ? "done" : "ahead"} />
              <span className="font-sans text-[14px] leading-5" style={p.done ? ink3 : ink}>
                {p.name}
              </span>
              {p.you ? (
                <span className="font-sans text-[12px]" style={ink2}>
                  Needs you
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}
