import fs from "node:fs";
import path from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { CarriedCampaign } from "@/lib/campaigns/carried";
import { CAMPAIGN_PRAYERS, type PrayerRef } from "@/lib/campaigns/model";
import { campaignPrayerText } from "@/lib/campaigns/prayerTexts";
import { closePage, openPage, put, settle, shows } from "@/lib/community/__tests__/standIn";
import { LOCALES } from "@/lib/i18n/locales";
import { DEPARTED_PRAYER, DEPARTED_PRAYER_MODERN, LIVING_KEY, LIVING_MODERN, departedIn, departedPrayer, livingLine } from "@/lib/prayers/commemoration";
import type { PrayerEnglish } from "@/lib/prayers/english";
import { MODERN_FILES, modernFileFor, type ModernOverlay } from "@/lib/prayers/modern";
import type { Rule } from "@/lib/prayers/types";

/**
 * 2.1's note tells a reader that modern English is in every prayer, and
 * Settings says it too. The rules, the Hours, the Akathist and the lessons
 * followed the choice (modernEnglish.test.ts); the words over the reader's own
 * living and departed, which stand inside those same prayers and on the page
 * of somebody who is asked for, did not, nor did the prayer that goes with that
 * name, nor the sheet a prayer of Your rule opens. Held here: the words, and
 * every place that shows them.
 */

const chosen = vi.hoisted(() => ({ english: "traditional" as "traditional" | "modern", locale: "en" }));
vi.mock("@/lib/prayers/usePrayerEnglish", () => ({ usePrayerEnglish: () => [chosen.english, () => {}] }));
vi.mock("@/components/i18n/MessagesProvider", () => ({ useTranslate: () => ({ t: (k: string) => catalog(chosen.locale)[k] ?? k, locale: chosen.locale }) }));

const ROOT = process.cwd();
const src = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const read = <T>(rel: string): T => JSON.parse(src(rel)) as T;
const catalog = (code: string) => read<Record<string, string>>(`lib/i18n/messages/${code}.json`);

type Change = [string, string] | { pattern: string; to: string };
const SPEC = read<{ sourceLead: string; everywhere: Change[]; prayers: Record<string, { changes?: Change[] }> }>("docs/editorial/modern-english/changes.json");
const DRAFT = read<ModernOverlay>("data/prayers/modern/rules/departed.json");

/** One change, as scripts/modern-english.mjs makes it: an exact pair between letters, or a pattern. */
function change(value: string, c: Change): string {
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return Array.isArray(c) ? value.replace(new RegExp(`(?<![A-Za-z])${esc(c[0])}(?![A-Za-z])`, "g"), () => c[1]) : value.replace(new RegExp(c.pattern, "g"), () => c.to);
}
const letters = (s: string) => s.toLowerCase().replace(/[^a-z ]/g, "").replace(/ +/g, " ").trim();
const OLD = /\b(thee|thou|thy|thine|art|hast|hath|didst|lovest|unto|whence|[a-z]+eth)\b/i;

beforeEach(() => {
  chosen.english = "traditional";
  chosen.locale = "en";
});

describe("the Church's prayer over the reader's departed, in modern English", () => {
  it("is page 91's own lines under the changes that make the same prayer modern in the Prayers for the departed", () => {
    const changes = [...(SPEC.prayers["rules/departed#god-of-spirits"].changes ?? []), ...SPEC.everywhere];
    expect(DEPARTED_PRAYER_MODERN.lines).toEqual(DEPARTED_PRAYER.lines.map((line) => changes.reduce(change, line)));
    // Line for line, one new wording each where the old one stood; the third has no old form and is not touched.
    expect(DEPARTED_PRAYER_MODERN.lines.map((line, i) => line === DEPARTED_PRAYER.lines[i])).toEqual([false, false, true, false]);
    for (const line of DEPARTED_PRAYER_MODERN.lines) expect(OLD.test(line), line).toBe(false);
  });

  it("says, letter for letter, what the Prayers for the departed say; the two printings differ in a capital and two marks", () => {
    const [first] = DRAFT.prayers["god-of-spirits"].text!.split("\n\n");
    expect(letters(DEPARTED_PRAYER_MODERN.lines.join(" "))).toBe(letters(first));
    const here = DEPARTED_PRAYER_MODERN.lines.join(" ").split(" ");
    expect(first.split(" ").flatMap((word, i) => (word === here[i] ? [] : [[here[i], word]]))).toEqual([
      ["death,", "Death,"],
      ["God,", "God"],
      ["sin;", "sin:"],
    ]);
  });

  it("is named as ours, then by the page it was made from", () => {
    expect(DEPARTED_PRAYER_MODERN.source).toBe(`${SPEC.sourceLead} ${DEPARTED_PRAYER.source}`);
    expect(DRAFT.source.startsWith(SPEC.sourceLead)).toBe(true);
    expect(departedIn("traditional")).toBe(DEPARTED_PRAYER);
    expect(departedIn("modern")).toBe(DEPARTED_PRAYER_MODERN);
  });

  it("stands as printed until a reader picks Modern, and takes their names in either, as written", () => {
    expect(departedPrayer(["Eleni"])).toEqual(departedPrayer(["Eleni"], "traditional"));
    expect(departedPrayer(["Eleni"])[1]).toContain("give rest to the souls of thy departed servants, Eleni, in a place of brightness");
    const modern = departedPrayer(["Eleni", " Georgios ", "$& {name}"], "modern");
    expect(modern[1]).toContain("O you, the same Lord, give rest to the souls of your departed servants, Eleni, Georgios, $& {name}, in a place of brightness");
    expect(modern.join(" ")).not.toContain("NN.");
  });
});

describe("our words over the living, in modern English", () => {
  it("are the English catalog's own line with Your for Thy, and nothing else", () => {
    const line = catalog("en")[LIVING_KEY];
    expect(line.match(/\bThy\b/g)).toHaveLength(1);
    expect(LIVING_MODERN).toBe(line.replace("Thy", "Your"));
    expect(OLD.test(LIVING_MODERN)).toBe(false);
  });

  it("change for a reader of English who picked Modern, and for no one else", () => {
    for (const { code } of LOCALES) {
      const line = catalog(code)[LIVING_KEY];
      expect(livingLine(line, code, "traditional"), code).toBe(line);
      expect(livingLine(line, code, "modern"), code).toBe(code === "en" ? LIVING_MODERN : line);
    }
  });
});

describe("Those I pray for, inside a prayer", () => {
  /** The step's words as a reader sees them, its tags taken off. */
  async function step(english: PrayerEnglish, locale = "en"): Promise<string> {
    chosen.english = english;
    chosen.locale = locale;
    const { CommemorationStep } = await import("@/components/prayers/service/CommemorationStep");
    const html = renderToStaticMarkup(
      createElement(CommemorationStep, {
        stepId: "commemoration",
        living: [{ id: "a", name: "Maria" }],
        wall: [],
        departed: [{ id: "b", name: "Georgios" }],
      }),
    );
    return html
      .replace(/<[^>]+>/g, "\n")
      .replace(/&#x27;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, "&");
  }

  it("is prayed in the English the reader picked, both halves and the line that says whose words they are", async () => {
    const printed = await step("traditional");
    for (const line of departedPrayer(["Georgios"])) expect(printed).toContain(line);
    expect(printed).toContain("Remember, O Lord, Thy servants for whom I pray, and have mercy on them.");
    expect(printed).toContain(`\n${DEPARTED_PRAYER.source}\n`);
    expect(printed).not.toContain("Modern English");

    const modern = await step("modern");
    for (const line of departedPrayer(["Georgios"], "modern")) expect(modern).toContain(line);
    expect(modern).toContain(LIVING_MODERN);
    expect(modern).toContain(DEPARTED_PRAYER_MODERN.source);
    expect(OLD.test(modern), modern.match(OLD)?.[0]).toBe(false);
    for (const said of [printed, modern]) expect(said).toContain("\nMaria\n");
  });

  it("keeps our line in the reader's own language, and the Church's English in the English they picked", async () => {
    const greek = await step("modern", "el");
    expect(greek).toContain(catalog("el")[LIVING_KEY]);
    expect(greek).not.toContain(LIVING_MODERN);
    for (const line of departedPrayer(["Georgios"], "modern")) expect(greek).toContain(line);
  });
});

describe("somebody who is asked for on Pray together", () => {
  afterEach(closePage);

  /** The longer prayer that goes with the name, as the prayers that carry it show it: since 2.1 it stands there alone. */
  async function longer(prayer: PrayerRef, english: PrayerEnglish): Promise<string> {
    chosen.english = english;
    openPage("/prayers/morning/");
    const { CampaignPrayerSteps } = await import("@/components/campaigns/CampaignPrayerSteps");
    const carried = { id: "c1", name: "Maria", title: "For Maria", forWhom: "living", prayer, until: "2099-12-31" } as unknown as CarriedCampaign;
    await put(createElement(CampaignPrayerSteps, { campaigns: [carried], ruleHas: () => false, contentLang: "en" }));
    for (let n = 0; n < 50 && !shows(); n++) await settle();
    const said = shows();
    await closePage();
    return said;
  }
  const line = (text: string) => text.split("\n").find((l) => l.trim())!.trim();

  it("has the prayer that goes with the name said in the English the reader picked, and a psalm of the Bible in the Bible's", async () => {
    let fromTheBook = 0;
    for (const known of CAMPAIGN_PRAYERS) {
      const found = campaignPrayerText(known)!;
      const file = known.rule === "psalter" ? undefined : modernFileFor(known.rule);
      const overlay = file ? await MODERN_FILES[file]() : undefined;
      const modern = overlay?.prayers[known.id].text;
      const [printed, picked] = [await longer(known, "traditional"), await longer(known, "modern")];
      expect(printed, known.id).toContain(line(found.prayer.text!));
      if (!file) {
        expect(picked, known.id).toBe(printed);
        continue;
      }
      fromTheBook += 1;
      expect(modern, known.id).not.toBe(found.prayer.text);
      expect(picked, known.id).not.toBe(printed);
      for (const said of modern!.split("\n").filter((l) => l.trim())) expect(picked, known.id).toContain(said.trim());
      // Ours is said before its own printing.
      expect(overlay!.source.startsWith(`${SPEC.sourceLead} ${found.source}`), known.id).toBe(true);
      expect(read<Rule>(`data/prayers/${file}`).source.startsWith(found.source), known.id).toBe(true);
    }
    // The Trisagion and Psalms 26, 50 and 90.
    expect(fromTheBook).toBe(4);
  });

  it("has the one short prayer on their page in it too, with its source and our line over the living", () => {
    const page = src("components/community/pray/PrayerPage.tsx");
    expect(page).toMatch(/const \[english\] = usePrayerEnglish\(\);/);
    expect(page).toMatch(/departedPrayer\(\[name\], english\)/);
    expect(page).toMatch(/\{departedIn\(english\)\.source\}/);
    expect(page).toMatch(/livingLine\(t\("prayers\.commemorate\.living"\), locale, english\)/);
  });

  it("and so has the prayer that everyone says at nine, in the language they read", () => {
    const nine = src("components/community/pray/NinePage.tsx");
    expect(nine).toMatch(/useInReadersLanguage<Rule>\(rule, RULE_FILES\[FILE\], FILE\)/);
    expect(nine).toMatch(/useModernRule\(read\.value, FILE, read\.coming \? "" : read\.lang\)/);
  });
});

describe("every screen that shows the prayer book's words", () => {
  /** What reads them: the library, a campaign's prayer, the prayer for the departed, our line over the living, a lesson's quoted prayer, the files themselves. */
  const READS = /\blibraryRules?\(|campaignPrayerText\(|departedPrayer\(|commemorate\.living|\blesson\.prayer\b|data\/prayers\/(?:rules|hours|akathists|learning)\/[a-z-]+\.json"/;
  /** How each keeps the reader's English. */
  const FOLLOWS = /\b(?:useModernOverlays|useModernRule|useModernLessonPrayer|usePrayerEnglish)\(/;
  /** Screens that draw a prayer's name and none of its words: a list names a prayer as the book does. */
  const NAMES_ALONE: string[] = [];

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
        "components/campaigns/CampaignPrayerSteps.tsx",
        "components/community/pray/PrayerPage.tsx",
        "components/prayers/LessonView.tsx",
        "components/prayers/mine/MyRuleBuilder.tsx",
        "components/prayers/mine/MyRuleReader.tsx",
        "components/prayers/service/CommemorationStep.tsx",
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
