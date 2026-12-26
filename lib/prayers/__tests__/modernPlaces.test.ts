import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { CAMPAIGN_PRAYERS } from "@/lib/campaigns/model";
import { campaignPrayerText } from "@/lib/campaigns/prayerTexts";
import { inModernEnglish } from "@/lib/campaigns/useCampaignPrayer";
import { MODERN_FILES, modernFileFor } from "@/lib/prayers/modern";
import type { Rule } from "@/lib/prayers/types";

/**
 * 2.1's note tells a reader that modern English is in every prayer, and
 * Settings says it too. The rules, the Hours, the Akathist and the lessons
 * followed the choice (modernEnglish.test.ts); a prayer campaign's psalm did
 * not, nor did the sheet a prayer of Your rule opens. Held here: every place
 * that shows them. The words over a reader's own living and departed wait for
 * his yes (docs/plans/v2.1/website-early/README.md).
 */

const ROOT = process.cwd();
const src = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const read = <T>(rel: string): T => JSON.parse(src(rel)) as T;

const SPEC = read<{ sourceLead: string }>("docs/editorial/modern-english/changes.json");

describe("a prayer campaign's own page", () => {
  it("shows its psalm as the reader prays it: the overlay's words, and our line before its own printing's", async () => {
    let fromTheBook = 0;
    for (const known of CAMPAIGN_PRAYERS) {
      const found = campaignPrayerText(known)!;
      const file = known.rule === "psalter" ? undefined : modernFileFor(known.rule);
      const overlay = file ? await MODERN_FILES[file]() : undefined;
      const shown = inModernEnglish(found, overlay);
      if (!file) {
        // A psalm from the Bible keeps the Bible's English, as it does in the prayers.
        expect(shown, known.id).toBe(found);
        continue;
      }
      fromTheBook += 1;
      expect(shown.prayer.text, known.id).toBe(overlay!.prayers[known.id].text);
      expect(shown.prayer.text, known.id).not.toBe(found.prayer.text);
      expect(shown.prayer.id).toBe(known.id);
      expect(shown.source, known.id).toBe(`${SPEC.sourceLead} ${found.source}`);
      expect(read<Rule>(`data/prayers/${file}`).source.startsWith(found.source), known.id).toBe(true);
    }
    // The Trisagion and Psalms 26, 50 and 90.
    expect(fromTheBook).toBe(4);
  });

  it("stands as printed for a reader who has not picked Modern", () => {
    const found = campaignPrayerText({ rule: "protection", id: "psalm-90" })!;
    expect(inModernEnglish(found, undefined)).toBe(found);
  });
});

describe("every screen that shows the prayer book's words", () => {
  /** What reads them: the library, a campaign's prayer, a lesson's quoted prayer, the files themselves. */
  const READS = /\blibraryRules?\(|campaignPrayerText\(|useCampaignPrayer\(|\blesson\.prayer\b|data\/prayers\/(?:rules|hours|akathists|learning)\/[a-z-]+\.json"/;
  /** How each keeps the reader's English. */
  const FOLLOWS = /\b(?:useModernOverlays|useModernRule|useModernLessonPrayer|usePrayerEnglish|useCampaignPrayer)\(/;
  /** Screens that draw a prayer's name and none of its words: a list names a prayer as the book does. */
  const NAMES_ALONE = ["components/prayers/RuleToday.tsx"];

  function files(dir: string): string[] {
    return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
      const rel = `${dir}/${e.name}`;
      if (e.isDirectory()) return e.name === "__tests__" ? [] : files(rel);
      return /\.tsx?$/.test(e.name) ? [rel] : [];
    });
  }

  it("follows the English the reader picked", () => {
    const readers = files("components").filter((f) => READS.test(src(f).replace(/^\s*(?:\/\/|\*|\/\*).*$/gm, "")));
    // The places there are today. A new one joins the list by following the choice.
    expect(readers).toEqual(
      expect.arrayContaining([
        "components/campaigns/CampaignPage.tsx",
        "components/campaigns/CampaignPrayerSteps.tsx",
        "components/prayers/LessonView.tsx",
        "components/prayers/mine/MyRuleBuilder.tsx",
        "components/prayers/mine/MyRuleReader.tsx",
      ]),
    );
    expect(readers.filter((f) => !FOLLOWS.test(src(f)) && !NAMES_ALONE.includes(f))).toEqual([]);
    for (const f of NAMES_ALONE) expect(src(f), f).not.toMatch(/\.text\b/);
  });

  it("opens a prayer of Your rule in the English it is prayed in, its name with it", () => {
    const builder = src("components/prayers/mine/MyRuleBuilder.tsx");
    expect(builder).toMatch(/const openedFile = openedRule\?\.lang === "en" \? modernFileFor\(openedRule\.id\) : undefined;/);
    expect(builder).toMatch(/const openedPrayer = openedBook && \{ \.\.\.openedBook, \.\.\.openedModern \};/);
    expect(builder).toMatch(/title=\{openedModern\?\.title \?\? titleOf\(openedItem\)\}/);
  });
});
