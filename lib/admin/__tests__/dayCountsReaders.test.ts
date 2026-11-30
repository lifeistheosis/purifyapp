// Supabase's Disk IO warning, 2026-11-29, and the owner's "let's fix it". pg_stat_statements put
// analytics_daily_buckets far ahead of every other statement: it counts every page view from its
// window's first day to now on each call, and the goal email behind the ten minute heartbeat asked
// it for up to 800 days every time, even with the email turned off. Fails on the code before it:
// readGoals, the digest and Traffic each asked the function themselves, and sendGoalMail read
// every goal before it looked at his switch.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

const { readGoals } = vi.hoisted(() => ({ readGoals: vi.fn() }));

vi.mock("@/lib/admin/goals.server", () => ({
  GOALS_KEY: "goals_marks",
  readGoals,
  readSetting: (v: unknown) => ({ marks: [], mail: (v as { mail?: boolean } | null)?.mail !== false }),
}));
vi.mock("@/lib/admin/access", () => ({ adminEmails: () => ["owner@example.com"] }));
vi.mock("@/lib/email/ledger", () => ({ sendEmailOnce: vi.fn() }));

/** A database holding only his Goals switch, or failing to read it. */
function db(mail: boolean | "unreadable") {
  const read = async () =>
    mail === "unreadable" ? { data: null, error: { message: "timeout" } } : { data: { value: { marks: [], mail } }, error: null };
  return { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: read }) }) }) } as never;
}

async function freshMail() {
  vi.resetModules();
  return import("../goalMail");
}

const at = (iso: string) => new Date(iso);

describe("the goal email", () => {
  beforeEach(() => {
    readGoals.mockReset();
    readGoals.mockResolvedValue({ ok: false, error: "not read in this test" });
  });

  it("reads nothing more than his switch when he has turned it off", async () => {
    const { sendGoalMail } = await freshMail();
    expect(await sendGoalMail(db(false), at("2026-11-29T15:00:00Z"))).toEqual({ sent: [], skipped: "turned off on his Goals page" });
    expect(readGoals).not.toHaveBeenCalled();
  });

  it("reads the goals at most once an hour on the ten minute heartbeat", async () => {
    const { sendGoalMail } = await freshMail();
    await sendGoalMail(db(true), at("2026-11-29T15:00:00Z"));
    expect(readGoals).toHaveBeenCalledTimes(1);
    for (const t of ["15:10", "15:20", "15:30", "15:40", "15:50"]) {
      expect(await sendGoalMail(db(true), at(`2026-11-29T${t}:00Z`))).toEqual({ sent: [], skipped: "read within the hour" });
    }
    expect(readGoals).toHaveBeenCalledTimes(1);
    await sendGoalMail(db(true), at("2026-11-29T16:00:00Z"));
    expect(readGoals).toHaveBeenCalledTimes(2);
  });

  it("takes a switch it cannot read as on, as readGoals always has", async () => {
    const { sendGoalMail } = await freshMail();
    await sendGoalMail(db("unreadable"), at("2026-11-29T15:00:00Z"));
    expect(readGoals).toHaveBeenCalledTimes(1);
  });

  it("is due after 55 minutes, or when the clock has gone back", async () => {
    const { goalReadDue, GOAL_READ_EVERY_MS } = await freshMail();
    const t = Date.parse("2026-11-29T15:00:00Z");
    expect(GOAL_READ_EVERY_MS).toBe(55 * 60_000);
    expect(goalReadDue(0, t)).toBe(true);
    expect(goalReadDue(t, t + 54 * 60_000)).toBe(false);
    expect(goalReadDue(t, t + 55 * 60_000)).toBe(true);
    expect(goalReadDue(t, t - 60_000)).toBe(true);
  });
});

describe("the readers of the days", () => {
  const src = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

  it("share the server's one memory of days instead of asking the function themselves", () => {
    for (const p of [
      "lib/admin/goals.server.ts",
      "app/api/owner/digest/route.ts",
      "app/api/admin/traffic/route.ts",
      // From 2026-11-30 the brief and the Monday letter too (docs/plans/v2.0/suggestions.md, item 23).
      "lib/admin/briefFigures.ts",
      "lib/admin/weeklyLetter.ts",
    ]) {
      const s = src(p);
      expect(s, p).not.toContain('rpc("analytics_daily_buckets"');
      expect(s, p).toContain('from "@/lib/admin/dayCounts.server"');
    }
    // Traffic's memory is the shared one, not a second of its own.
    expect(src("app/api/admin/traffic/route.ts")).not.toContain("createTrafficSeries(");
    expect(src("lib/admin/dayCounts.server.ts")).toContain("export const dayCounts = createTrafficSeries(countDays);");
  });
});
