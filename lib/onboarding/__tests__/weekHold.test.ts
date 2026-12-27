import { readFileSync } from "node:fs";
import vm from "node:vm";
import { describe, expect, it } from "vitest";

import { inTheirWeek } from "../todayAsk";
import { HOLD_KEY, HOLD_VARS, WEEK_HOLD_PREPAINT, type HoldWords, type WeekHold } from "../weekHold";

const TODAY = "2026-12-27";
const d = (n: number): HoldWords => ["d", `Your first week, ${n} of 7`, `Day ${n}`, n === 3 ? "" : `Line "${n}"`, "", "Begin"];
const HOLD: WeekHold = {
  days: [1, 2, 3, 4, 5, 6, 7].map(d),
  kept: [2, 3, 4, 5, 6, 7].map((n): HoldWords => ["k", `${n - 1} kept`, `Tomorrow: Day ${n}`, "", "", ""]).concat([["k", "7 kept", "The week is kept", "", "", ""]]),
  offer: ["a", "", "An account", "What it keeps", "", "Sign in"],
};
const plan = ["gospelJohn", "nicaea", "leo", "jesusPrayer", "carthage", "firstLiturgy", "parish"] as const;
const week = (at: number, day: string | null, passed = 0) => JSON.stringify({ at, day, passed, plan });

/** Runs the string as the browser does, at noon of TODAY, and says what it put on <html>. */
function held(o: { week?: string; hold?: WeekHold | null; path?: string; answered?: string; eligible?: string; away?: number; throws?: boolean }) {
  const now = new Date(2026, 11, 27, 12).getTime();
  const stored: Record<string, string> = {
    "purify:firststeps.eligible": o.eligible ?? "1",
    "purify:onboarded.day": o.answered ?? "2026-12-25",
    ...(o.week ? { "purify:week": o.week } : {}),
    ...(o.hold === null ? {} : { [HOLD_KEY]: JSON.stringify(o.hold ?? HOLD) }),
  };
  const vars: Record<string, string> = {};
  let mark: string | null = null;
  class At extends Date {
    constructor() {
      super(now);
    }
  }
  const sandbox: Record<string, unknown> = {
    location: { pathname: o.path ?? "/prayers/today" },
    localStorage: {
      getItem: (k: string) => {
        if (o.throws) throw new Error("blocked");
        return stored[k] ?? null;
      },
    },
    sessionStorage: { getItem: () => (o.away === undefined ? null : String(now - o.away)) },
    document: { documentElement: { style: { setProperty: (k: string, v: string) => (vars[k] = v) }, setAttribute: (_: string, v: string) => (mark = v) } },
    Date: At,
  };
  sandbox.window = sandbox;
  vm.runInNewContext(WEEK_HOLD_PREPAINT, sandbox);
  return mark === null ? null : `${mark} ${JSON.parse(vars[HOLD_VARS[1]])}`;
}

describe("the place of the week's card, before the first paint", () => {
  it("holds the day that waits, and once it is kept what is offered, else that it is kept", () => {
    expect(held({ week: week(1, "2026-12-26") })).toBe("d Day 2");
    expect(held({ week: week(1, TODAY) })).toBe("a An account");
    expect(held({ week: week(1, TODAY), hold: { ...HOLD, offer: null } })).toBe("k Tomorrow: Day 2");
    expect(held({ week: week(7, TODAY), hold: { ...HOLD, offer: null } })).toBe("k The week is kept");
  });

  it("holds nothing for a day passed over, a week that has ended, or one let go", () => {
    expect(held({ week: week(2, TODAY, 1) })).toBeNull();
    expect(held({ week: week(2, "2026-12-26", 1) })).toBe("d Day 3");
    expect(held({ week: week(3, "2026-12-26", 2) })).toBeNull();
    expect(held({ week: week(7, "2026-12-26") })).toBeNull();
    expect(held({ week: week(8, TODAY) })).toBeNull();
    expect(held({ week: week(2, "2026-12-18"), answered: "2026-12-15" })).toBeNull();
  });

  it("says of every reader what the card says: whose week it is, by the same rule (../todayAsk.ts)", () => {
    for (const promised of [true, false]) for (const answered of ["2026-12-27", "2026-12-26", "2026-12-19", "2026-12-01", "2026-11-29", "2026-11-28", "2026-10-15", "2026-12-28", ""]) for (const day of [null, TODAY, "2026-12-26", "2026-12-20", "2026-12-19", "2026-12-28"]) for (const at of [0, 1, 3, 7]) {
      const w = { at, day, passed: 0, ...(promised ? { plan } : {}) };
      expect(held({ week: JSON.stringify(w), answered }) !== null, `${JSON.stringify(w)}, answered ${answered}`).toBe(inTheirWeek(w, answered || null, TODAY));
    }
  });

  it("asks nothing within a minute of a window that was put away", () => {
    expect(held({ week: week(1, "2026-12-26"), away: 20_000 })).toBeNull();
    expect(held({ week: week(1, TODAY), away: 20_000 })).toBe("k Tomorrow: Day 2");
    expect(held({ week: week(1, "2026-12-26"), away: 60_000 })).toBe("d Day 2");
  });

  it("holds nothing for anyone else: nothing kept, another page, storage that is blocked or broken", () => {
    expect(held({})).toBeNull();
    expect(held({ week: week(1, "2026-12-26"), hold: null })).toBeNull();
    expect(held({ week: week(1, "2026-12-26"), eligible: "0" })).toBeNull();
    expect(held({ week: week(1, "2026-12-26"), path: "/prayers" })).toBeNull();
    expect(held({ week: week(1, "2026-12-26"), throws: true })).toBeNull();
    expect(held({ week: "not json" })).toBeNull();
  });

  it("names the keys and the names the rest of the app does, and stands in the website's page alone", () => {
    const read = (f: string) => readFileSync(f, "utf8");
    for (const k of [HOLD_KEY, "purify:week", "purify:firststeps.eligible", "purify:onboarded.day"]) expect(WEEK_HOLD_PREPAINT).toContain(`'${k}'`);
    expect(read("lib/ui/windowTurns.ts")).toContain('const AWAY_KEY = "purify:window.away";');
    for (const v of HOLD_VARS) {
      expect(WEEK_HOLD_PREPAINT).toContain(`'${v}'`);
      expect(read("app/globals.css")).toContain(`var(${v}, "")`);
    }
    expect(read("app/layout.tsx")).toMatch(/IS_STATIC_EXPORT \? null : \(\s*<script\s+nonce=\{nonce\}\s+suppressHydrationWarning\s+dangerouslySetInnerHTML=\{\{ __html: WEEK_HOLD_PREPAINT \}\}/);
  });
});
