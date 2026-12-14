import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import en from "@/lib/i18n/messages/en.json";
import { fastingStatus, type FastKind } from "../orthodox";
import { TITLE_SAYS_ALL, fastNotAllowedKey, fastRuleKey, ruleRestatesLabel } from "../fastFoods";

// The catalog is flat: one dotted key per line.
const english = (key: string): string | undefined => (en as Record<string, string>)[key];

describe("what a fast day leaves out", () => {
  it("says it only where the rule line does not already", () => {
    expect(fastNotAllowedKey("wine-oil")).toBe("calendar.fast.not.wineOil");
    expect(fastNotAllowedKey("fish")).toBe("calendar.fast.not.fish");
    expect(fastNotAllowedKey("fast")).toBe("calendar.fast.not.fast");
    for (const kind of ["strict", "fast-free", "normal"] as FastKind[]) expect(fastNotAllowedKey(kind)).toBeNull();
  });

  it("has English words for every line it can return", () => {
    for (const kind of ["wine-oil", "fish", "fast"] as FastKind[]) {
      const key = fastNotAllowedKey(kind)!;
      expect(english(key), key).toMatch(/^No /);
    }
    // Eggs are named with the dairy, and fish only where fish is not allowed.
    expect(english("calendar.fast.not.wineOil")).toContain("eggs");
    expect(english("calendar.fast.not.wineOil")).toContain("fish");
    expect(english("calendar.fast.not.fish")).not.toContain("fish");
  });

  it("never contradicts a day's own rule line, across two years", () => {
    // Every rule line that says what is allowed gets a line saying what is
    // not, and the two never name the same food.
    const start = Date.UTC(2026, 0, 1);
    for (let d = 0; d < 730; d++) {
      const day = new Date(start + d * 86_400_000 + 12 * 3_600_000);
      const fast = fastingStatus(day, "new");
      const key = fastNotAllowedKey(fast.kind);
      const rule = english(`calendar.fast.${fast.ruleId}.rule`) ?? "";
      if (fast.kind === "strict") expect(rule, fast.ruleId).toMatch(/No meat/);
      if (!key) continue;
      const not = english(key)!.toLowerCase();
      for (const food of ["fish", "wine", "oil"]) {
        if (new RegExp(`${food}[^.]*allowed`, "i").test(rule)) expect(not, `${fast.ruleId}: ${food}`).not.toContain(food);
      }
    }
  });
});

describe("the day's fast, said once (his minimalist batch, 5)", () => {
  const m = en as Record<string, string>;
  const ids = [...new Set(Object.keys(m).filter((k) => /^calendar\.fast\.[a-zA-Z-]+\.label$/.test(k)).map((k) => k.split(".")[2]))];

  it("leaves out a rule line that only says the label again, and keeps every other", () => {
    const repeats = ids.filter((id) => ruleRestatesLabel(m[`calendar.fast.${id}.label`], m[`calendar.fast.${id}.rule`] ?? ""));
    // "Nativity Fast, fish allowed" over "Nativity Fast. Fish allowed on weekdays..." until 2.1: the line now says
    // "On weekdays, except Wednesday and Friday." (the fifty, found on the export), so no line opens on its label.
    expect(repeats.sort()).toEqual([]);
    // A rule that tells more than its label stands: the Twelve Days' end, Bright Week's Wednesday and Friday.
    expect(ruleRestatesLabel(m["calendar.fast.twelveDays.label"], m["calendar.fast.twelveDays.rule"])).toBe(false);
    expect(ruleRestatesLabel(m["calendar.fast.brightWeek.label"], m["calendar.fast.brightWeek.rule"])).toBe(false);
    expect(ruleRestatesLabel("", "")).toBe(false);
  });
});

describe("each fast day's line says only what its title does not (2.1, the fifty, found on the export)", () => {
  const dir = join(process.cwd(), "lib/i18n/messages");
  const catalogs = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => [f.replace(".json", ""), JSON.parse(readFileSync(join(dir, f), "utf8")) as Record<string, string>] as const);
  const ids = [...new Set(Object.keys(en as Record<string, string>).filter((k) => /^calendar\.fast\.[a-zA-Z-]+\.label$/.test(k)).map((k) => k.split(".")[2]))];

  it("never names the day's fast again under its title, in any language", () => {
    const twice: string[] = [];
    for (const [code, m] of catalogs) {
      for (const id of ids) {
        const key = fastRuleKey(id);
        const label = m[`calendar.fast.${id}.label`];
        const rule = key ? m[key] : undefined;
        if (!key || !label || !rule) continue;
        const lead = label.split(/[,،，]/)[0].trim().toLocaleLowerCase();
        if (lead.length > 3 && rule.toLocaleLowerCase().includes(lead)) twice.push(`${code} ${id}: "${label}" / "${rule}"`);
      }
    }
    expect(twice).toEqual([]);
  });

  it("draws no line where the title says it all, in the three places a fast day is shown", () => {
    expect([...TITLE_SAYS_ALL].sort()).toEqual(["apostlesWedFri", "dormitionWineOil", "lentWineOil", "noFast"]);
    expect(fastRuleKey("noFast")).toBeNull();
    expect(fastRuleKey("nativityWeekday")).toBe("calendar.fast.nativityWeekday.rule");
    const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
    expect(read("components/today/ChurchTodayRail.tsx")).toContain("const ruleKey = plain ? null : fastRuleKey(fast.ruleId);");
    expect(read("components/fasting/FastingTrackerClient.tsx")).toContain("{fastRuleKey(todayFast.ruleId) ? <p");
    expect(read("components/calendar/PhoneCalendar.tsx")).toContain("{!ruleKey || ruleRestatesLabel(label, rule) ? null : <p");
    expect((en as Record<string, string>)["calendar.fast.nativityWeekday.rule"]).toBe("On weekdays, except Wednesday and Friday.");
  });
});
