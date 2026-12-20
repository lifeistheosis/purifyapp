// Round 12 of the suggestions, built for 2.1 at his yes of 2026-12-20 (docs/plans/v2.1/suggestions/round-12.md,
// "His answers"): each item's rule, so the screen does not drift back.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8");
const catalogs = () =>
  fs.readdirSync(path.join(ROOT, "lib/i18n/messages")).filter((f) => f.endsWith(".json")).map((f) => [f, JSON.parse(read(`lib/i18n/messages/${f}`))] as const);

describe("17. Learn to pray promises no lesson that is not made", () => {
  it("the foot's list of lessons to come is gone from the page and from every language", () => {
    expect(read("app/(app)/prayers/learning/page.tsx")).not.toMatch(/MoreComing/);
    for (const [file, words] of catalogs()) expect(words["prayers.learningMoreComing"], file).toBeUndefined();
  });
});

describe("18. You says one line about signing in", () => {
  it("Sign in, and under it one quiet line: optional, and what it adds; nothing over it", () => {
    const who = read("components/you/YouIdentity.tsx");
    expect(who).toContain('`${t("common.optional")} · ${t("ui.yourReadingOnEveryDevice")}`');
    expect(who).not.toMatch(/privateOnThisDeviceNo|you-hero-line/);
  });
});

describe("1. You says the streak once", () => {
  it("You's bar leaves the flame out, its streak row says it; the other tabs keep the flame", () => {
    const header = read("components/mobile/MobileHeader.tsx");
    expect(header).toContain("{streak ? <TopBarStreak /> : null}");
    expect(header).toMatch(/streak = true,/);
    for (const file of ["components/mobile/YouMobile.tsx", "app/(app)/account/(you)/loading.tsx"]) {
      const bars = read(file).match(/<MobileHeader [^>]*\/>/g) ?? [];
      expect(bars.length, file).toBeGreaterThan(0);
      for (const bar of bars) expect(bar, file).toContain("streak={false}");
    }
    for (const file of ["components/today/TodayMobileV3.tsx", "components/mobile/PrayersMobile.tsx", "components/mobile/BibleMobile.tsx", "components/mobile/DiscoverMobile.tsx"]) {
      expect(read(file), file).not.toContain("streak={false}");
    }
  });
});

describe("19. You: Learn by heart as a row", () => {
  it("with nothing chosen and no kept verse, Learn by heart is a row among the reader's own, not an empty card", () => {
    const you = read("components/mobile/YouMobile.tsx");
    expect(you).toContain("const learnRow = !chosen && !verseToday;");
    expect(you).toContain('if (learnRow) settings.push({ label: t("you.verse.learn"), hint: t("you.verse.learnRow"), onSelect: learn.change });');
    // The row comes before Your books, so the reader's own things stay together, and the door to Settings stays last.
    expect(you.indexOf("if (learnRow) settings.push(")).toBeLessThan(you.indexOf('href: "/reading/books"'));
    // The sheets are drawn whatever the row: choosing makes a verse the chosen one, the row goes, and the practise sheet
    // that follows the choice must still open.
    expect(you).toMatch(/\n\s*\{learn\.sheets\}\n/);
    expect(you).not.toContain("learnRow ? learn.sheets");
    // The card draws nothing with nothing to show; its old way in (a cross over one line, and a bar) is gone.
    const card = read("components/you/KeptVerse.tsx");
    expect(card).toContain("if (!item) return null;");
    expect(card).not.toMatch(/data-you-verse="empty"|quiet\?: boolean/);
  });

  it("a row with a sheet behind it is a button drawn like the rows that open pages", () => {
    const rows = read("components/you/YouRows.tsx");
    expect(rows).toContain("{ href: string; onSelect?: never } | { onSelect: () => void; href?: never }");
    expect(rows).toContain('<button type="button" onClick={it.onSelect} className={`${ROW} w-full text-start`}>');
    expect(rows).toContain("<Link href={it.href} className={ROW}>");
  });

  it("every language says what the row holds", () => {
    for (const [file, words] of catalogs()) {
      expect(typeof words["you.verse.learnRow"], file).toBe("string");
      expect(words["you.verse.learnRow"].length, file).toBeGreaterThan(0);
      expect(words["you.verse.learnRow"], file).not.toContain("\u2014");
    }
  });
});
