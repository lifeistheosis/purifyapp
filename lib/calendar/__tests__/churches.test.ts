import { describe, expect, it } from "vitest";

import { CHURCH_SETTING_OPEN, CHURCHES, churchById } from "@/lib/calendar/churches";

/**
 * The Churches a reader can choose (lib/calendar/churches.ts; docs/plans/jurisdictions.md, step 2), and the rule that
 * keeps the choice from readers until every one has passed its check (his word, 2026-12-17: "All at once").
 */
describe("the Churches a reader can choose", () => {
  it("are the 24 of the plan, each once, in the order of the alphabet by its own name", () => {
    expect(CHURCHES).toHaveLength(24);
    expect(new Set(CHURCHES.map((c) => c.id)).size).toBe(24);
    const names = CHURCHES.map((c) => c.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "en")));
  });

  it("stand each on its own proof, or on a sister's that keeps the same order and calendar and has its own", () => {
    for (const c of CHURCHES) {
      if (!c.proof || c.proof === "own") continue;
      const kin = churchById(c.proof.kin);
      expect(kin?.proof, `${c.id} on ${c.proof.kin}`).toBe("own");
      expect(kin?.order, c.id).toBe(c.order);
      expect(kin?.calendar, c.id).toBe(c.calendar);
    }
  });

  it("open to readers only once every Church has its proof", () => {
    const waiting = CHURCHES.filter((c) => !c.proof).map((c) => c.id);
    if (CHURCH_SETTING_OPEN) expect(waiting).toEqual([]);
    else expect(waiting.length).toBeGreaterThan(0);
  });
});
