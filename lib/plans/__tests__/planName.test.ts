// A plan's name whole in its card, in every language (found by docs/plans/update-notes/reader/proof/plans.mjs, 2027-01-02):
// on a tile "Apostelgeschichte" ran past the card on every phone up to 390 wide and was cut, and beside the plan's picture
// Georgian's wide letters broke a word in two. The browser's own measure is the walk's; this holds what it stands on.

import fs from "node:fs";
import path from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PlanName, planName } from "@/components/plans/PlanName";
import { dayGuide } from "@/lib/plans/guide";
import { READING_PLANS } from "@/lib/plans/plans";

const ROOT = path.resolve(__dirname, "../../..");
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const SHEET = read("components/plans/plans.css").replace(/\/\*[\s\S]*?\*\//g, "");

/** The longest word of a name as Chromium draws it at the name's weight, in ems (proof/plans.mjs measured them all; these are the widest and each script's own). */
const DRAWN: [name: string, em: number][] = [
  ["Die Apostelgeschichte in 28 Tagen", 9.02],
  ["Weihnachtsfasten", 8.73],
  ["Рождественский пост", 8.39],
  ["Рождественски пост", 7.73],
  ["Νηστεία των Χριστουγέννων", 7.42],
  ["A Példabeszédek egy hónap alatt", 7.24],
  ["Ayuno ng Kapanganakan", 7.02],
  ["საქმე მოციქულთა 28 დღეში", 6.52],
  ["დავითნი კათისმების მიხედვით", 6.27],
  ["ახალი აღთქმა ერთ წელიწადში", 6.19],
  ["Приче Соломонове за месец", 6.28],
];
const word = (name: string) => (planName(name) as Record<string, number | string>)["--word"] as number;

describe("a plan's name", () => {
  it("is never taken for narrower than it is drawn", () => {
    for (const [name, em] of DRAWN) {
      expect(word(name), name).toBeGreaterThanOrEqual(em - 0.02);
      // Nor for much wider, or it would be drawn small for nothing. Greek's narrow letters are the furthest off.
      expect(word(name), name).toBeLessThanOrEqual(em * 1.2);
    }
  });

  it("goes a step under a row's size only for a word that stands whole there in the narrowest card", () => {
    const least = (name: string) => (planName(name) as Record<string, string>)["--least"];
    // A tile's words on a phone 320 wide have 98px.
    for (const plan of READING_PLANS) {
      for (const file of fs.readdirSync(path.join(ROOT, "lib/i18n/messages"))) {
        const name = (JSON.parse(read(`lib/i18n/messages/${file}`)) as Record<string, string>)[`plans.${plan.id}.name`];
        if (least(name)) expect(word(name) * 15, `${file} ${name}`).toBeLessThanOrEqual(102.5);
        else expect(word(name), `${file} ${name}`).toBeGreaterThan(6.8);
      }
    }
  });

  it("parts a long word only where a whole line cannot hold it, on the card and on the tile", () => {
    const part = SHEET.slice(SHEET.indexOf(".pl-word {"), SHEET.indexOf("}", SHEET.indexOf(".pl-word {")));
    for (const line of ["display: inline-block;", "max-width: 100%;", "hyphens: auto;", "overflow-wrap: break-word;"]) expect(part).toContain(line);
    // Nowhere else: a name whose every word may be parted is parted to balance its lines.
    expect(SHEET.match(/hyphens: auto/g)).toHaveLength(1);
    for (const file of ["PlanHead", "PlansClient"]) {
      const src = read(`components/plans/${file}.tsx`);
      expect(src.match(/<PlanName name=/g)?.length, file).toBe(src.match(/pl-name/g)?.length);
    }
  });

  it("keeps a word with a hyphen of its own on one line (\"Pildele într-o lună\")", () => {
    const html = renderToStaticMarkup(createElement(PlanName, { name: "Pildele într-o lună" }));
    expect(html).toBe('Pildele <span class="pl-word">într-o</span> lună');
  });

  it("stands from the start in Arabic as in English: no padding of the plans' pages names a left or a right", () => {
    const four = [...SHEET.matchAll(/padding: ([^;]+);/g)].map((m) => m[1]!.match(/calc\([^)]*\)|\S+/g)!).filter((v) => v.length === 4 && v[1] !== v[3]);
    expect(four).toEqual([]);
    expect(SHEET).not.toMatch(/(?:padding|margin|border)-(?:left|right)|(?:^|\s)(?:left|right):/m);
  });

  it("stands on a tile as wide as the list from letters a third larger", () => {
    expect(SHEET).toMatch(/\.pl-tiles \{\s*--col: max\(50% - 7px, \(var\(--letters, 1\) - 1\.29\) \* 99999px\);/);
    expect(SHEET).toMatch(/grid-template-columns: repeat\(auto-fill, minmax\(min\(100%, var\(--col\)\), 1fr\)\);/);
  });
});

// In Arabic the English words of a day stood with their full stop before the sentence.
describe("a day's words in English under another language", () => {
  const en = { gospels: { pool: ["What did you hear?"], days: [{ intro: "Matthew begins.", q: "Who is He?" }, { intro: "The Magi come.", q: "What do they bring?" }] } };
  const own = { gospels: { days: [{ intro: "يبدأ متى." }] } };

  it("say they are English, the intro and each question by itself", () => {
    const first = dayGuide(own, en, "gospels", 0);
    expect(first?.introLang).toBeUndefined();
    expect(first?.questions.map((q) => q.lang)).toEqual(["en", "en"]);
    expect(dayGuide(own, en, "gospels", 1)?.introLang).toBe("en");
    const english = dayGuide(en, en, "gospels", 1);
    expect(english?.introLang).toBeUndefined();
    expect(english?.questions.map((q) => q.lang)).toEqual([undefined, undefined]);
  });

  it("and are drawn in their own direction, on the day's card, at its finish and in its questions", () => {
    expect(read("components/plans/PlanTodayCard.tsx")).toMatch(/lang=\{guide\.introLang\}\s*dir=\{textDir\(guide\.introLang\)\}/);
    expect(read("components/plans/PlanFinish.tsx")).toContain("lang={tomorrow?.introLang} dir={textDir(tomorrow?.introLang)}");
    expect(read("components/plans/PlanQuestions.tsx")).toContain("lang={q.lang} dir={textDir(q.lang)}");
  });
});
