// Build 93 note 14, his words: "Again, refine the prayer system and the
// actual UX experience. Like, instead of just a generic amen button, make it
// so that when you scroll past the bottom, it creates like an animation
// saying, you know, like a, just make an animation for when they complete the
// prayers." The arbiter's yes of 2026-11-11 04:05 UTC to the plan and its
// still (docs/1.9-build/notes/build-93/14b-rule-complete-plan.png): the
// candle, "Glory to God. The rule is complete for today." settling in, Reset,
// no Amen button, motion off set at once. Its pool of light went at his word
// of 2026-12-26, against glow in any design (docs/plans/chapter-end/).
// scripts/export-walk.mjs, section 72, walks it on the export.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
/** The code without its comments, so a note about the old page is not read as the page. */
const code = (rel: string) =>
  read(rel)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");

const READER = code("components/prayers/PrayerRuleReader.tsx");
const END = code("components/prayers/service/RuleEnd.tsx");
const CSS = read("app/globals.css");
const BLOCK = CSS.slice(CSS.indexOf("/* A finish, the same at every end"), CSS.indexOf("/* The rope's page (components/prayers/PrayerRope.tsx), Up close"));

describe("the end of a rule", () => {
  it("is reached, not pressed: no Amen button, the last prayer counted as it is carried past", () => {
    expect(READER).not.toContain("data-amen");
    expect(READER).not.toContain("community.respond.amen");
    expect(READER).toContain("<RuleEnd");
    // Room after the last prayer, so a hand can carry it past the reading
    // place on any rule, however short.
    expect(READER).toContain('<div data-rule-room="" className="min-h-[62svh]">');
  });

  it("answers once, as the rule becomes complete during the visit, and never on opening a rule already complete", () => {
    // Set where the completion happens, and only then.
    expect(READER).toContain("const completes = !allDone;");
    expect(READER).toMatch(/if \(completes\) \{\s*if \(felt\) softTick\(\);\s*setMoment\(true\);/);
    expect(READER.match(/setMoment\(true\)/g)).toHaveLength(1);
    expect(READER).toContain("const [moment, setMoment] = useState(false);");
    // Reset takes the day back and the moment with it, from beside the day's mark at the head (the fifty, 7).
    expect(READER).toMatch(/onReset=\{\s*hydrated\s*\?\s*\(\) => \{\s*window\.clearTimeout\(letGo\.current\);\s*setMoment\(false\);\s*persist\(new Set\(\)\);/);
    expect(END).toContain('data-moment={moment ? "" : undefined}');
  });

  it("lets the moment go once it has played, so nothing plays it again", () => {
    // The checker's palette switch found it: a pool shown again (a palette
    // changed at the end) grew in a second time while the moment was held.
    const held = Number(/const MOMENT_MS = (\d+);/.exec(READER)?.[1]);
    const words = [...BLOCK.matchAll(/animation: [\w-]+ (\d+)ms var\(--ease-house\) (\d+)ms both;/g)].map((m) => Number(m[1]) + Number(m[2]));
    const line = Number(/animation: finish-line (\d+)ms/.exec(BLOCK)?.[1]);
    const mark = [...BLOCK.matchAll(/--when: (\d+)ms;/g)].map((m) => line + Number(m[1]));
    expect(words).toHaveLength(2);
    // Four bars of the cross, four parts of the candle.
    expect(mark).toHaveLength(8);
    expect(held).toBeGreaterThan(Math.max(...words, ...mark));
    expect(READER).toContain("letGo.current = window.setTimeout(() => setMoment(false), MOMENT_MS);");
  });

  it("with Clicks as you scroll off, the completion is still, and so is the day it keeps", () => {
    // The day's tick comes from inside the mark (lib/streak/useStreak.ts), so
    // the moment is quieted before the mark, not after it.
    expect(READER).toMatch(
      /const felt = completes && clicksOn\(\);\s*if \(completes && !felt\) quietMoment\(\);\s*markRuleCompletedToday\(rule\.id\);\s*if \(completes\) \{\s*if \(felt\) softTick\(\);/,
    );
  });

  it("draws the candle from the house's icons and the closing line, nothing behind it, and no Reset under it", () => {
    expect(END).toContain('import { Lampada } from "@/components/ui/icons/Lampada";');
    expect(END).toContain('<div aria-hidden className="rule-complete-lamp">');
    expect(END).not.toMatch(/pool|glow/);
    expect(END).toContain('t("prayers.reader.complete")');
    // The fifty, 7 (his yes of 2026-12-14): one stray tap under the closing line undid the day. Reset
    // stands beside the day's mark at the head of the page.
    expect(END).not.toContain('t("prayers.rope.reset")');
    const head = fs.readFileSync(path.join(process.cwd(), "components/prayers/service/ServiceHeader.tsx"), "utf8");
    // In the head's one quiet line since 2.1 (round 12, 4).
    expect(head).toMatch(/\{t\("shop\.prayedToday"\)\}\s*<\/span>\s*\) : null\}\s*\{kept && onReset \? \(/);
    expect(head).toContain('data-rule-reset=""');
    // Named Pray again from 2.1 (his word of 2026-12-20, through the overseer: rename it, keep its place), shown
    // only once the prayer is prayed that day; "Reset" read like undo.
    expect(head).toMatch(/data-rule-reset=""[^>]*>\s*\{t\("prayers\.prayAgain"\)\}\s*<\/button>/);
    expect(head).not.toContain('t("prayers.rope.reset")');
    const en = JSON.parse(fs.readFileSync(path.join(process.cwd(), "lib/i18n/messages/en.json"), "utf8"));
    expect(en["prayers.prayAgain"]).toBe("Pray again");
    expect(en["prayers.rope.reset"]).toBeUndefined();
    // Its height kept from the first paint, so nothing under it moves when its words come.
    expect(END).toContain("min-h-[15rem]");
  });

  it("moves once in the house's motion: the mark drawn in, no light behind it, no loop, still with motion off", () => {
    // His word of 2026-12-26 (.claude/rules/design.md, "No spotlight, no glow"): nothing stands behind the mark.
    expect(BLOCK).not.toMatch(/gradient|shadow|blur/);
    // Nor the light the prayers are read by (service/PrayerLight.tsx): it goes out as the rule ends.
    expect(BLOCK).toMatch(/:is\(\.prayer-light, \.prayer-light-breath\):has\(~ article \[data-rule-complete-words\]\) \{\n opacity: 0;/);
    expect(READER).toMatch(/<PrayerLight \/>[\s\S]*<article ref=\{article\} data-prayer-reader/);
    expect(CSS).not.toMatch(/rule-complete-pool|rule-pool-in|rule-lamp-lit/);
    expect(BLOCK).not.toMatch(/infinite|alternate/);
    for (const name of ["finish-line", "rule-words-settle", "page-open-fade"]) {
      expect(BLOCK, name).toMatch(new RegExp(`animation: ${name} \\d+ms var\\(--ease-house\\)`));
    }
    // An escape weighs what the rules it quiets weigh (globals.css, the
    // motion doctrine): written lighter, the walk found the end still moving
    // with motion off.
    expect(BLOCK).toMatch(/:where\(\[data-motion="reduce"\]\) \[data-moment\] :is\(\.rule-complete-lamp rect, \.rule-complete-lamp path, \[data-rule-complete-words\][^)]*\[data-rule-complete-after\][^)]*\) \{\n animation: none;/);
    // No sparkle anywhere in it.
    expect(END).not.toMatch(/Sparkle|✦|✧|✨/);
  });
});
