import { describe, expect, it } from "vitest";

import en from "@/lib/i18n/messages/en.json";
import { RULES } from "@/lib/prayers/rules";
import { timeOfDayAt } from "@/lib/prayers/suggest";

const at = (h: number) => new Date(2026, 8, 26, h, 0, 0);

describe("the part of the day", () => {
  it("reads the reader's own hour", () => {
    expect(timeOfDayAt(at(5))).toBe("waking");
    expect(timeOfDayAt(at(9))).toBe("morning");
    expect(timeOfDayAt(at(13))).toBe("midday");
    expect(timeOfDayAt(at(19))).toBe("evening");
    expect(timeOfDayAt(at(23))).toBe("night");
    expect(timeOfDayAt(at(2))).toBe("night");
  });
});

// Every rule the prayer book lists must have its words in the catalog, or the
// page prints the key itself: eight rules did, "prayers.rule.pre-communion
// .title" among them, until 2026-09-26.
describe("the prayer book's words", () => {
  const messages = en as Record<string, string>;
  it("has a title for every rule, and a description wherever the rule has one", () => {
    const missing: string[] = [];
    for (const r of RULES) {
      if (!messages[`prayers.rule.${r.id}.title`]) missing.push(`prayers.rule.${r.id}.title`);
      if (r.description && !messages[`prayers.rule.${r.id}.description`]) missing.push(`prayers.rule.${r.id}.description`);
    }
    expect(missing).toEqual([]);
  });
});
