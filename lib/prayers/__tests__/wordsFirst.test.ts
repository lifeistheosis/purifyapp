import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// His word, 2026-12-02, on his morning rule: "the source is clearly a clutter to the users eyes
// unless he asks for it. and same with the title of every prayer. show a variant design on the
// whole entire prayer system design really", and his yes to the variant the same day
// (docs/plans/v2.0/prayer-words-first.md). Every prayer page: the rules, the Hours, the
// akathists and a reader's own rule.

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const code = (f: string) =>
  read(f)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

describe("a prayer page, words first", () => {
  it("carries only the words in the flow: no source under a prayer and no rule over it", () => {
    const step = code("components/prayers/service/PrayerStep.tsx");
    expect(step).not.toContain("prayers.reader.sourceLabel");
    expect(step).not.toContain("prayers.mine.fromRule");
    expect(step).not.toContain("{active.jurisdiction} · {active.source}");
    // The book's own instructions still guide.
    expect(step).toContain("{instruction}");
  });

  it("names the prayer being prayed, and keeps every other name unseen in its place, with motion on only", () => {
    const css = read("app/globals.css");
    expect(css).toMatch(/:where\(\[data-motion="full"\]\) \[data-prayer-reader\] \[data-step\]:not\(\[data-praying\]\) > h2 \{\s*opacity: 0;\s*\}/);
    // Unseen, never removed: the name stays in the page for a screen reader, and holds its room.
    expect(code("components/prayers/service/PrayerStep.tsx")).toMatch(/<h2\s+id=\{`\$\{prayer\.id\}-title`\}/);
  });

  it("names its sources once, in a closed fold at the end, with the rule each prayer came from", () => {
    const reader = code("components/prayers/PrayerRuleReader.tsx");
    expect(reader).toContain('<details data-prayer-sources="" className="group/sources mt-12 rounded-[18px] border border-paper/10 bg-paper/[0.03]">');
    expect(reader).not.toMatch(/<details[^>]*data-prayer-sources[^>]*\bopen\b/);
    expect(reader).toContain('{t("study.history.sources")}');
    expect(reader).toContain('{s.from ? <p className="font-medium text-paper/80">{t("prayers.mine.fromRule", { rule: s.from })}</p> : null}');
    // Each source once: a prayer with the same source and rule joins the one already named.
    expect(reader).toContain("const at = out.find((s) => s.from === from && s.source === source);");
  });
});
