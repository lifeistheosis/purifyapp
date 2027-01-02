// The calendar, live (his words of 2026-11-30: "organic, live, self-updating calendar ... send
// notifications ... notices on my email"; docs/plans/v2.0/calendar.md). The month draws the
// planner's own feed and the Church's great feasts; the brief carries tomorrow's big things, and
// his phone gets one line with it.

import { describe, expect, it } from "vitest";

import { feastsBetween, taskItem } from "@/components/admin/calendar/PlanMonth";
import { todayPush } from "../briefToday";
import { isBigThing, type BoardTask } from "../planner";

const task = (over: Partial<BoardTask>): BoardTask => ({
  id: "t1",
  ruleKey: null,
  title: "Paste the database query",
  notes: "",
  category: "task",
  dueOn: "2026-12-02",
  status: "open",
  byItself: false,
  auto: false,
  ...over,
});

describe("the month", () => {
  it("draws a planner task by its kind, ticks what is done, and leaves out what was skipped", () => {
    expect(taskItem(task({}))).toEqual({ id: "t1", date: "2026-12-02", title: "Paste the database query", kind: "mine", done: false });
    expect(taskItem(task({ category: "update", status: "done" }))).toMatchObject({ kind: "release", done: true });
    expect(taskItem(task({ id: null, ruleKey: "board:2026-W49", category: "board", auto: true }))).toMatchObject({ id: "rule:board:2026-W49", kind: "rhythm" });
    expect(taskItem(task({ category: "task", auto: true }))).toMatchObject({ kind: "rhythm" });
    expect(taskItem(task({ category: "eikon" }))).toMatchObject({ kind: "box" });
    expect(taskItem(task({ status: "skipped" }))).toBeNull();
  });

  it("sets the Church's great feasts on their days, by their calendar names, across a new year", () => {
    const feasts = feastsBetween("2026-11-29", "2027-01-09");
    expect(feasts.map((f) => [f.date, f.kind])).toEqual([
      ["2026-12-25", "church"],
      ["2027-01-06", "church"],
    ]);
    expect(feasts[0].title).toBe("Nativity According to the Flesh of Our Lord, God, and Savior Jesus Christ");
  });
});

describe("the reminders", () => {
  it("count a release step, the box and his own items as big; the routine's weekly pieces are not", () => {
    expect(isBigThing(task({ category: "update", auto: true }))).toBe(true);
    expect(isBigThing(task({ category: "eikon", auto: true }))).toBe(true);
    expect(isBigThing(task({ category: "task", auto: false }))).toBe(true);
    expect(isBigThing(task({ category: "board", auto: true }))).toBe(false);
    expect(isBigThing(task({ category: "email", auto: true }))).toBe(false);
  });

  it("say today and tomorrow in one line for his phone, or nothing when nothing is due", () => {
    expect(todayPush({ needs: [], tomorrow: [] })).toBeNull();
    expect(todayPush({ needs: [{ text: "The board message", when: "today" }], tomorrow: [] })).toBe("Today: the board message.");
    // A release's step is said as its own page says it, with the release named (lib/admin/needWords.ts).
    expect(todayPush({ needs: [], tomorrow: [{ text: "2.1 drop: with the store submissions", when: null, rule: "drop:2.1:m:submit" }] })).toBe(
      "Tomorrow: Purify 2.1 (store texts, then submit both builds).",
    );
    expect(
      todayPush({
        needs: ["A", "B", "C"].map((text) => ({ text, when: null })),
        tomorrow: [{ text: "D", when: null }],
      }),
    ).toBe("Today: A; B, and 1 more. Tomorrow: D.");
  });
});
