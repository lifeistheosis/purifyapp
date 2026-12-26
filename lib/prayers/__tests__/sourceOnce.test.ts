// The fifty, 26 (his yes of 2026-12-14): in Your rule every row read "From Morning prayers · 1 min",
// row after row. Where a prayer comes from is said on the first of its run alone.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { sourceOnce } from "../sourceOnce";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("a rule's source, said once for each run", () => {
  it("says it on the first row of a run, and again where the source changes", () => {
    expect(sourceOnce(["morning", "morning", "morning"])).toEqual([true, false, false]);
    expect(sourceOnce(["morning", "evening", "evening", "morning"])).toEqual([true, true, false, true]);
  });

  it("lets a row with nothing to say end a run", () => {
    expect(sourceOnce(["morning", null, "morning"])).toEqual([true, false, true]);
    expect(sourceOnce([null, null])).toEqual([false, false]);
    expect(sourceOnce([])).toEqual([]);
  });

  it("is how Your rule and the day's checklist write their rows", () => {
    const builder = read("components/prayers/mine/MyRuleBuilder.tsx");
    expect(builder).toContain('const says = sourceOnce(rule[p].map((item) => (item.kind === "prayer" ? item.rule : null)));');
    expect(builder).toContain('says[i] ? t("prayers.mine.fromRule", { rule: ruleNameOf(item.rule) }) : null');
    const checklist = read("components/prayers/RuleToday.tsx");
    expect(checklist).toContain("const says = sourceOnce(shown.map(");
    expect(checklist).toContain('return says ? t("prayers.mine.fromRule", { rule: ruleName(row.fromRule) }) : "";');
  });
});
