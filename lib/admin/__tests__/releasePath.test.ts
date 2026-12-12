import { describe, expect, it } from "vitest";

import { DROPS } from "@/lib/drop/current";
import type { Drop } from "@/lib/drop/kit";

import { FOCUS_MOMENT, checkLine, openingStep, pathSteps, releaseStanding, standing, stepRight, stepTitle, type LiveState } from "../releasePath";

/**
 * Releases, his pick A on r3-17 (2026-10-30): one path in the drop's order,
 * the step that waits on him open with its tool, every old tab landing on
 * its step. Run over the app's own 1.8 drop file; the marks are made up.
 */

const DROP = DROPS["1.8"] as Drop;
const NOW = Date.parse("2026-10-30T18:00:00Z");

const live = (over: Partial<LiveState> = {}): LiveState => ({
  plan: { moments: {}, done: {}, stores: {}, upcoming: [] },
  notes: [{ version: "1.8", published: false }],
  ...over,
});

const proposal = { version: "1.8", author: "claude", created_at: "2026-10-30T16:00:00Z", status: "pending" };

describe("the path", () => {
  it("is the drop's six moments in order", () => {
    const steps = pathSteps(DROP, live(), [], NOW);
    expect(steps.map((s) => s.moment)).toEqual(["ready", "submit", "web", "stores", "after", "numbers"]);
    expect(steps.map((s) => s.title)).toEqual([
      "The 1.8 note",
      "Store texts, then submit both builds",
      "The board message, Discord, our post in Community",
      "The release email, the update prompt, the cards",
      "A notification",
      "The first week's numbers",
    ]);
    expect(steps[0].eyebrow).toBe("1 · Before anything goes out");
    expect(steps.reduce((n, s) => n + s.pieces.length, 0)).toBe(DROP.pieces.length);
  });

  it("lights the note when Claude's change waits on him, and says who and when", () => {
    const steps = pathSteps(DROP, live(), [proposal], NOW);
    expect(steps[0]).toMatchObject({ state: "current", waitsOnYou: true, meta: "A change from Claude, 2 h ago" });
    expect(stepRight(steps[0])).toBe("Waits on you");
    expect(steps.slice(1).every((s) => s.state === "later" && !s.waitsOnYou)).toBe(true);
    expect(stepRight(steps[1])).toMatch(/^\d+ to go$/);
  });

  it("moves on once a step is done", () => {
    const done = Object.fromEntries(
      DROP.pieces.filter((p) => p.moment === "ready").map((p) => [p.id, { on: "2026-10-30", notes: null }]),
    );
    const steps = pathSteps(DROP, live({ plan: { moments: {}, done, stores: {}, upcoming: [] }, notes: [{ version: "1.8", published: true }] }), [], NOW);
    expect(steps[0].state).toBe("done");
    expect(stepRight(steps[0])).toBe("Done");
    expect(steps[1].state).toBe("current");
  });

  it("opens the step that waits, or the one an old link lands on", () => {
    const steps = pathSteps(DROP, live(), [proposal], NOW);
    expect(openingStep(steps, null)).toBe("ready");
    expect(openingStep(steps, "note")).toBe("ready");
    expect(openingStep(steps, "email")).toBe("stores");
    expect(openingStep(steps, "push")).toBe("after");
    expect(FOCUS_MOMENT).toEqual({ note: "ready", email: "stores", push: "after" });
  });

  it("reads a piece's state from the file with his marks over it", () => {
    const note = DROP.pieces.find((p) => p.channel === "note")!;
    expect(standing(DROP, note, live()).label).toBe("Not filed yet");
    expect(standing(DROP, note, live({ notes: [{ version: "1.8", published: true }] })).tone).toBe("emerald");
    const board = DROP.pieces.find((p) => p.channel === "board")!;
    const marked = live({ plan: { moments: {}, done: { [board.id]: { on: "2026-11-12", notes: null } }, stores: {}, upcoming: [] } });
    expect(standing(DROP, board, marked)).toEqual({ label: "Sent Thu 12 Nov", tone: "emerald" });
  });

  it("names each step the same way for any release", () => {
    expect(stepTitle("ready", "1.9")).toBe("The 1.9 note");
  });

  it("says what the check found in one line", () => {
    expect(checkLine(DROP, [])).toEqual({
      passes: true,
      title: "The check passes",
      line: `${DROP.pieces.length} pieces, none refused. ${DROP.never.length === 1 ? "One word waits until it is true." : `${DROP.never.length} words wait until they are true.`}`,
    });
    const refused = checkLine(DROP, [{ level: "error" }, { level: "warn" }]);
    expect(refused.passes).toBe(false);
    expect(refused.title).toBe("The check refuses one piece");
  });
});

describe("where a release stands", () => {
  // His word, 2026-12-12, a week after both stores had 2.0: "i need the admin panel to have better context
  // modules. v2.0 is already out and this isnt cleared". The page said "No drop day yet" and "No phone walk".
  const unserved: Drop = { ...DROP, builds: { android: { ...DROP.builds.android, served: null }, ios: { ...DROP.builds.ios, served: null } } };
  const open = unserved.pieces.filter((p) => p.channel !== "note" && !p.sent);
  const showing = unserved.covers.map((version) => ({ version, published: true }));
  const every = Object.fromEntries(open.map((p) => [p.id, { on: "2026-11-04", notes: null }]));

  it("is not out until a store serves the build, however much is ticked", () => {
    const s = releaseStanding(unserved, live({ plan: { moments: {}, done: every, stores: {}, upcoming: [] }, notes: showing }), []);
    expect(s.out).toBeNull();
    expect(s.cleared).toBe(false);
  });

  it("is out from the first day a store serves it, and counts what is left", () => {
    const s = releaseStanding(unserved, live({ plan: { moments: {}, done: {}, stores: { ios: "2026-11-03", android: "2026-11-02" }, upcoming: [] }, notes: showing }), []);
    expect(s.out).toBe("2026-11-02");
    expect(s.left).toBe(open.length);
    expect(s.cleared).toBe(false);
  });

  it("clears once each piece is sent, done or skipped and nothing is refused; a warning never holds it open", () => {
    const [skip, ...rest] = open;
    const plan = {
      moments: {},
      done: Object.fromEntries(rest.map((p) => [p.id, { on: "2026-11-04", notes: null }])),
      skipped: { [skip.id]: { on: "2026-11-04" } },
      stores: { android: "2026-11-02" },
      upcoming: [],
    };
    const state = live({ plan, notes: showing });
    expect(releaseStanding(unserved, state, [{ level: "warn" }])).toEqual({ out: "2026-11-02", left: 0, refused: 0, cleared: true });
    expect(releaseStanding(unserved, state, [{ level: "error" }])).toMatchObject({ left: 0, refused: 1, cleared: false });
    // A skipped piece says so, and never passes for sent.
    expect(standing(unserved, skip, state).label).toMatch(/^Skipped /);
    expect(standing(unserved, skip, state).tone).toBe("emerald");
  });
});
