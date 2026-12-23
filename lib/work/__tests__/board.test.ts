import { describe, expect, it } from "vitest";

import raw from "@/data/work/board.json";
import { STEPS, doneJobs, lookBackOn, needing, openJobs, ticksOf, type Board } from "@/lib/work/board";

const board = raw as Board;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

describe("the work board (his word, 2026-12-23)", () => {
  it("gives every job one id, a step the pipeline has, and real days", () => {
    const ids = board.jobs.map((j) => j.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const j of board.jobs) {
      expect(STEPS.some((s) => s.id === j.step), j.id).toBe(true);
      expect(j.added, j.id).toMatch(DAY);
      if (j.live) expect(j.live >= j.added, `${j.id} went live before it was written down`).toBe(true);
    }
  });

  it("always says what it asks of him at Your yes, and asks nothing of what readers have", () => {
    for (const j of board.jobs) {
      if (j.step === "yes") expect(j.needs, j.id).toBeTruthy();
      if (j.step === "live" || j.step === "look") expect(j.needs, j.id).toBeUndefined();
    }
  });

  it("has a day for everything readers have, and none for what they do not", () => {
    for (const j of doneJobs(board)) expect(j.live, j.id).toMatch(DAY);
    for (const j of openJobs(board)) expect(j.live, j.id).toBeUndefined();
  });

  it("puts a job in an update the roadmap names", () => {
    const versions = board.releases.map((r) => r.version);
    for (const j of board.jobs) if (j.release) expect(versions, j.id).toContain(j.release);
  });

  it("names no reader, no address and no money, since the repository is public", () => {
    const words = JSON.stringify({ jobs: board.jobs, releases: board.releases });
    expect(words).not.toMatch(/@/);
    expect(words).not.toMatch(/[$€£]\s?\d/);
    expect(words).not.toMatch(/\u2014/);
  });

  it("ticks a job's steps in order, and never calls a job made because it waits on him", () => {
    const job = { id: "x", title: "x", area: "x", from: "x", added: "2026-12-01" };
    const check = ticksOf({ ...job, step: "check", priest: true });
    expect(check.map((t) => t.state)).toEqual(["done", "done", "done", "now", "now", "ahead", "ahead", "ahead", "ahead"]);
    const live = ticksOf({ ...job, step: "live", live: "2026-12-20", asked: true });
    expect(live.find((t) => t.name === "Live")?.state).toBe("done");
    expect(live.find((t) => t.name === "Told the person who asked")?.state).toBe("ahead");
    const waits = ticksOf({ ...job, step: "plan", needs: "Pick two." });
    expect(waits.find((t) => t.name === "Built")?.state).toBe("ahead");
    expect(needing({ note: "", updated: "", releases: [], jobs: [{ ...job, step: "plan", needs: "Pick two." }, { ...job, id: "y", step: "build" }] }).map((j) => j.id)).toEqual(["x"]);
    expect(lookBackOn("2026-12-28")).toBe("2027-01-04");
  });
});
