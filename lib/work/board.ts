/**
 * The work board: every job on Purify, from the request to a week after it went live. His word, 2026-12-23:
 * "build that first prototype of our pipeline system ... the visualizer for the pipeline ... the checklist
 * board, right? Every single thing that gets done goes in ... What's planned for the future."
 *
 * The jobs are data/work/board.json, which each chat keeps as its job moves. The repository is public, so a
 * job never names a reader, a handle or an address, and never gives a private figure
 * (lib/work/__tests__/board.test.ts refuses one that does). The page is components/admin/pipeline.
 *
 * Pure: no window, no reads.
 */

export const STEPS = [
  { id: "inbox", name: "Inbox", state: "Just in", line: "Written down. Not planned yet." },
  { id: "plan", name: "Plan", state: "Planned", line: "Agreed, and waiting for its turn." },
  { id: "build", name: "Build", state: "Being built", line: "One chat is making it." },
  { id: "check", name: "Check", state: "Being checked", line: "A fresh chat goes through its checklist, and a priest reads anything on doctrine." },
  { id: "yes", name: "Your yes", state: "Ready", line: "Made and checked. Waiting for your yes." },
  { id: "live", name: "Live", state: "Live", line: "Readers have it. A week later we look back." },
  { id: "look", name: "Look back", state: "Looking back", line: "Did people use it? We keep it, fix it or remove it." },
] as const;

export type StepId = (typeof STEPS)[number]["id"];

export type Job = {
  id: string;
  title: string;
  /** The section it belongs to, named as readers or the admin name it. */
  area: string;
  /** Where it came from, in a few words ("Your note 1"). */
  from: string;
  step: StepId;
  /** The day it was written down, YYYY-MM-DD. */
  added: string;
  /** The day readers got it, once they have. */
  live?: string;
  /** The update it ships in, when it has one. */
  release?: string;
  /** What he is asked, in one plain line: always at "Your yes", and at any earlier step that cannot move without him. */
  needs?: string;
  /** Doctrine: a priest reads it before his yes. */
  priest?: boolean;
  /** A reader asked for it, so they are told when it is live. */
  asked?: boolean;
};

export type ReleasePart = { name: string; done?: boolean; you?: boolean };
export type Release = {
  version: string;
  name: string;
  state: "out" | "next" | "proposed" | "later";
  on?: string;
  parts: ReleasePart[];
};

export type Board = { note: string; updated: string; jobs: Job[]; releases: Release[] };

const at = (id: StepId) => STEPS.findIndex((s) => s.id === id);

export const jobsAt = (board: Board, step: StepId): Job[] => board.jobs.filter((j) => j.step === step);

/** What waits on him, at whatever step it stands: the nearest to done first. A job that waits is not a job that is made. */
export const needing = (board: Board): Job[] => board.jobs.filter((j) => j.needs).sort((a, b) => at(b.step) - at(a.step));

/** YYYY-MM-DD as "20 Dec". */
export function dayWords(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

/** A week after it went live: the day we look back. */
export function lookBackOn(live: string): string {
  return new Date(Date.parse(`${live}T12:00:00Z`) + 7 * 86_400_000).toISOString().slice(0, 10);
}

export type Tick = { name: string; state: "done" | "now" | "ahead"; when?: string };

/** A job's own checklist: the steps it goes through, what is behind it, where it stands, what is ahead. */
export function ticksOf(job: Job): Tick[] {
  const here = at(job.step);
  const isLive = here >= at("live");
  const past = (step: StepId): Tick["state"] => (here > at(step) || (step === "live" && isLive) ? "done" : here === at(step) ? "now" : "ahead");
  const after: Tick["state"] = job.step === "look" ? "done" : "ahead";
  return [
    { name: "Written down", state: here > 0 ? "done" : "now", when: dayWords(job.added) },
    { name: "Planned", state: past("plan") },
    { name: "Built", state: past("build") },
    { name: "Checked", state: past("check") },
    ...(job.priest ? [{ name: "Read by a priest", state: past("check") } satisfies Tick] : []),
    { name: "Your yes", state: past("yes") },
    { name: "Live", state: past("live"), when: job.live ? dayWords(job.live) : undefined },
    ...(job.asked ? [{ name: "Told the person who asked", state: after } satisfies Tick] : []),
    { name: "Shared in a post", state: after },
    { name: "Looked back", state: job.step === "look" ? "now" : "ahead", when: job.live ? dayWords(lookBackOn(job.live)) : undefined },
  ];
}

/** Done is what readers have; the newest first. */
export const doneJobs = (board: Board): Job[] =>
  board.jobs.filter((j) => at(j.step) >= at("live")).sort((a, b) => (b.live ?? "").localeCompare(a.live ?? ""));

/** Everything still to do: what waits on him first, then the nearest to done. */
export const openJobs = (board: Board): Job[] =>
  board.jobs.filter((j) => at(j.step) < at("live")).sort((a, b) => Number(Boolean(b.needs)) - Number(Boolean(a.needs)) || at(b.step) - at(a.step));
