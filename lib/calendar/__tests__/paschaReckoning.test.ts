import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { PASCHA_FOLLOWED } from "@/lib/calendar/churches";
import { toneOfWeek } from "@/lib/calendar/octoechos";
import {
  currentSeason,
  fastingStatus,
  liturgicalGreeting,
  monthGrid,
  movableLabelOn,
  paschaInfo,
} from "@/lib/calendar/orthodox";
import { paschaReckoningFor, westernPascha } from "@/lib/calendar/pascha";
import { churchDayOf } from "@/lib/calendar/useChurchDay";
import { chantsHome } from "@/lib/chants/select";
import { seasonNow } from "@/lib/plans/season";
import { metanyFor } from "@/lib/prayers/metanies";
import { isFastDay, seasonFor } from "@/lib/prayers/season";
import { soulSaturdays } from "@/lib/prayers/storage";
import { readingSeason } from "@/lib/reading/seasons";
import { greatFeastOn } from "@/lib/today/greeting";
import { buildDayTable } from "@/lib/widget/dayTable";
import { widgetSideEntry } from "@/lib/widget/state";

/**
 * Step B of docs/plans/jurisdictions.md (his word, 2026-12-17: "Yes to both"): the Orthodox Church of Finland keeps
 * Pascha on the Western date, so for its reader on the New calendar every date counted from Pascha moves with it, not
 * the daily course alone: the fasts, the seasons, the movable feasts and their names, the tone of the week, the
 * prayers' seasons, the chants, the plans, the reading room, Today's lead and the widget. Every other reader, and the
 * server's first render, keeps the Orthodox Pascha, and nothing they see changes. 2026: the Western Pascha is 5 April,
 * the Orthodox 12 April.
 */

const at = (iso: string) => new Date(`${iso}T12:00:00Z`);

describe("the Pascha a reader keeps", () => {
  it("is the Western for Finland's order on the New calendar, and the Orthodox for every other", () => {
    expect(paschaReckoningFor("finland", "new")).toBe("western");
    expect(paschaReckoningFor("finland", "old")).toBe("orthodox");
    for (const order of ["slavic", "greek", "ocu", "czech", "romania", "serbia", "estonia"] as const) {
      expect(paschaReckoningFor(order, "new")).toBe("orthodox");
      expect(paschaReckoningFor(order, "old")).toBe("orthodox");
    }
    expect(westernPascha(2026).toISOString().slice(0, 10)).toBe("2026-04-05");
  });

  it("moves Lent, Holy Week, Bright Week and the Apostles' fast for a Finnish reader alone", () => {
    const fast = (iso: string, reckoning?: "western") => fastingStatus(at(iso), "new", reckoning).ruleId;
    // Clean Monday: the Western's, a week before the Orthodox.
    expect(fast("2026-02-16", "western")).toBe("lentStrict");
    expect(fast("2026-02-16")).toBe("cheesefareWeek");
    // Bright Monday on the Western Pascha is Holy Monday on the Orthodox.
    expect(fast("2026-04-06", "western")).toBe("brightWeek");
    expect(fast("2026-04-06")).toBe("lentStrict");
    // The Apostles' fast begins the day after its All Saints, a week earlier.
    expect(fast("2026-06-03", "western")).toBe("apostlesWedFri");
    expect(fast("2026-06-03")).toBe("trinityWeek");
    // Its default is the Orthodox, unchanged.
    for (const iso of ["2026-01-07", "2026-02-25", "2026-04-10", "2026-06-17", "2026-08-12", "2026-12-02"])
      expect(fastingStatus(at(iso), "new")).toEqual(fastingStatus(at(iso), "new", "orthodox"));
  });

  it("names the seasons, the movable Sundays, Pascha and the greeting on its own Pascha", () => {
    expect(currentSeason(at("2026-02-20"), "new", "western")?.label).toBe("Great Lent");
    expect(currentSeason(at("2026-02-20"), "new")?.label).toBe("Pre-Lent");
    expect(movableLabelOn(at("2026-03-29"), "western")).toMatch(/^Palm Sunday/);
    expect(movableLabelOn(at("2026-03-29"))).toMatch(/Mary of Egypt/);
    expect(paschaInfo(at("2026-03-01"), "western").date.toISOString().slice(0, 10)).toBe("2026-04-05");
    expect(liturgicalGreeting(at("2026-04-06"), "western")).toMatch(/^Christ is risen/);
    expect(liturgicalGreeting(at("2026-04-06"))).not.toMatch(/^Christ is risen/);
    expect(monthGrid(2026, 1, at("2026-02-01"), "new", "western").find((c) => c.iso === "2026-02-16")?.fast).toBe("strict");
    expect(toneOfWeek(at("2026-04-19"), "western")).toEqual({ tone: 2 });
    expect(toneOfWeek(at("2026-04-19"))).toEqual({ tone: 1 });
  });

  it("reaches Today, the prayers, the chants, the plans and the reading room", () => {
    const finnish = churchDayOf(at("2026-02-16"), "new", "finland");
    expect(finnish.fast.ruleId).toBe("lentStrict");
    expect(finnish.pascha.date.toISOString().slice(0, 10)).toBe("2026-04-05");
    expect(churchDayOf(at("2026-02-16"), "new", "slavic").fast.ruleId).toBe("cheesefareWeek");
    expect(greatFeastOn(at("2026-05-14"), at("2026-05-14"), "western")?.name).toBeTruthy();
    expect(greatFeastOn(at("2026-05-14"), at("2026-05-14"))).toBeNull();
    expect(seasonFor(at("2026-03-30"), "western")).toBe("lent");
    expect(seasonFor(at("2026-04-06"), "western")).toBe("pascha");
    expect(seasonFor(at("2026-04-06"))).toBe("lent");
    expect(isFastDay(at("2026-02-17"), "new", "western")).toBe(true);
    expect(soulSaturdays(2026, "western")[4]).toBe("2026-05-23");
    expect(metanyFor("sixth-hour", at("2026-04-08"), "new", "western").rule).not.toEqual(metanyFor("sixth-hour", at("2026-04-08"), "new").rule);
    expect(readingSeason(at("2026-04-06"), "new", "western").current).toBe("pascha");
    expect(readingSeason(at("2026-04-06"), "new").current).toBe("holyWeek");
    expect(seasonNow(new Date(2026, 2, 28), "new", "western")?.planId).toBe("holyweek");
    expect(chantsHome([], at("2026-04-19"), "new", "western").sections).toBeDefined();
  });

  it("gives the widget the Western Pascha's side where it differs, and a Finnish reader that side", () => {
    const table = buildDayTable(at("2026-02-01"), 90);
    const clean = table.days["2026-02-16"];
    expect(clean.west?.fastRule).toBe("lentStrict");
    expect(clean.new.fastRule).toBe("cheesefareWeek");
    // The side is kept only where it differs from the New calendar's.
    for (const entry of Object.values(table.days)) if (entry.west) expect(entry.west).not.toEqual(entry.new);
    expect(widgetSideEntry("new", "western")).toBe("west");
    expect(widgetSideEntry("old", "western")).toBe("old");
    expect(widgetSideEntry("new", "orthodox")).toBe("new");
    expect(widgetSideEntry("new", undefined)).toBe("new");
  });
});

/**
 * The guard: a place that counts from Pascha and is shown to a reader on the device takes the reader's Pascha. It
 * calls orthodoxPascha only where named below (the server, which cannot know a device's Church, and the shop's and the
 * drops' own dates), and every call of the Paschal functions there passes a reckoning. Source, not types: an omitted
 * argument with a default is not a type error.
 */
describe("every place a reader sees counts from the reader's own Pascha", () => {
  const ROOT = process.cwd();
  const files: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
      const rel = path.posix.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== "__tests__" && entry.name !== "node_modules") walk(rel);
      } else if (/\.tsx?$/.test(entry.name)) files.push(rel);
    }
  };
  for (const dir of ["app", "components", "lib"]) walk(dir);

  // Where the Orthodox Pascha stands on purpose, and why.
  const ORTHODOX_ONLY: Record<string, string> = {
    "lib/calendar/pascha.ts": "the definition",
    "lib/calendar/orthodox.ts": "re-exports it",
    "lib/email/retention/fasts.ts": "the server's letters: the Church is kept on the device, not the account",
    "lib/email/retention/letters.ts": "the server's letters",
    "lib/email/weekly.ts": "the server's weekly letter",
    "lib/profile/earned.ts": "badges worked out on the server",
    "lib/profile/cosmetics.ts": "a season's frames, checked by the server too",
    "lib/drop/days.ts": "the release days of the admin",
    "app/(app)/p/[id]/opengraph-image.tsx": "a shared page's picture, drawn on the server: its headline only",
  };
  const exempt = (file: string) => file in ORTHODOX_ONLY || file.startsWith("components/admin/") || file.startsWith("app/api/") || file.startsWith("app/admin");

  it("calls orthodoxPascha only where named", () => {
    const calls = files.filter((f) => !exempt(f) && /\borthodoxPascha\s*\(/.test(fs.readFileSync(path.join(ROOT, f), "utf8")));
    expect(calls).toEqual([]);
  });

  // Each Paschal function, and the number of arguments a call names when it passes the reckoning.
  const WITH_RECKONING: Record<string, number> = {
    fastingStatus: 3,
    currentSeason: 3,
    paschaInfo: 2,
    movableLabelOn: 2,
    liturgicalGreeting: 2,
    monthGrid: 5,
    toneOfWeek: 2,
    seasonFor: 2,
    isFastDay: 3,
    metanyFor: 4,
    readingSeason: 3,
    featuredFor: 4,
    seasonNow: 3,
    chantsHome: 4,
    inHolyWeek: 2,
    candleLight: 3,
    churchDayLine: 3,
    dayLead: 3,
  };
  /** The top-level arguments of the call whose "(" is at `open`. */
  const argsAt = (src: string, open: number): number => {
    let depth = 0;
    let count = 0;
    let any = false;
    for (let i = open; i < src.length; i++) {
      const c = src[i];
      if (c === "(" || c === "[" || c === "{") depth++;
      else if (c === ")" || c === "]" || c === "}") {
        depth--;
        if (depth === 0) return any ? count + 1 : 0;
      } else if (c === "," && depth === 1) count++;
      else if (depth >= 1 && !/\s/.test(c)) any = true;
    }
    return -1;
  };

  it("passes the reckoning wherever a Paschal function is called", () => {
    const short: string[] = [];
    for (const f of files) {
      if (exempt(f)) continue;
      const src = fs.readFileSync(path.join(ROOT, f), "utf8");
      for (const [name, wanted] of Object.entries(WITH_RECKONING)) {
        const re = new RegExp(`(?<![\\w.])${name}\\s*\\(`, "g");
        for (let m = re.exec(src); m; m = re.exec(src)) {
          // The line up to the name: a definition, or the name in a comment, is not a call.
          const before = src.slice(src.lastIndexOf("\n", m.index) + 1, m.index);
          if (/function\s+$/.test(before) || /^\s*(\/\/|\*|\/\*)/.test(before) || /\/\/.*$/.test(before)) continue;
          const n = argsAt(src, m.index + m[0].length - 1);
          if (n !== wanted) short.push(`${f}: ${name} with ${n}`);
        }
      }
    }
    expect(short).toEqual([]);
  });

  it("is what lets the setting open for the Church that keeps the Western Pascha", () => {
    expect(PASCHA_FOLLOWED).toEqual({ orthodox: true, western: true });
  });
});
