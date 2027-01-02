import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { LOCALES } from "@/lib/i18n/locales";
import { interpolate, resolvePluralKey } from "@/lib/i18n/plural";
import { madeUp, MADE_UP } from "../madeUp";
import { sayIn } from "../say";
import { storyOf, waiting, type Pictures } from "../story";
import { whoOf } from "../who";

// The story as it is told in each of the app's languages, with its days, months, names and counts in their places: what a
// reader of that language reads, and not the line with its gaps, which is what a translator saw.

const words = (code: string) => JSON.parse(readFileSync(`lib/i18n/messages/${code}.json`, "utf8")) as Record<string, string>;
const english = words("en");
const CODES = LOCALES.map((l) => l.code);

const sayFor = (code: (typeof CODES)[number]) => {
  const own = words(code);
  const t = (key: string, vars: Record<string, string | number> = {}) => interpolate(own[key] ?? `NO WORDS: ${key}`, vars);
  return sayIn({ t, tn: (key, count, vars) => interpolate(resolvePluralKey(own, key, count, code), { count: count.toLocaleString(code), ...vars }), locale: code });
};

const icon = { src: "/icon.webp", w: 600, h: 750 };
const pictures: Pictures = { came: { ...icon, leaves: icon }, patron: { ...icon, leaves: icon }, nativity: { ...icon, leaves: icon } };
const purify = { saints: 361, works: 270, history: 42, languages: 21 };
const backgrounds = ["orthodox", "catholic", "protestant", "christian", "none"] as const;

/** Every line of it, for everybody it is told to: on the screen, and in the film. */
function linesIn(code: (typeof CODES)[number]): string[] {
  const say = sayFor(code);
  const told = [waiting(say)];
  for (const reader of MADE_UP)
    for (const background of backgrounds)
      for (const shown of [pictures, {}]) told.push(storyOf({ year: madeUp[reader].year, who: whoOf({ background, level: "inquirer", returning: false, aim: "saints" }), purify, pictures: shown, gift: true }, say));
  return [...new Set(told.flat().flatMap((s) => s.beats.flatMap((b) => [b.words?.head, b.words?.line, b.film?.head, b.film?.line])).filter((line) => line !== undefined))];
}

describe("Purify Wrapped in every language", () => {
  it.each(CODES)("tells it in %s with every gap filled, and every sentence ended once", (code) => {
    const lines = linesIn(code);
    expect(lines.length).toBeGreaterThan(60);
    // The marks that keep a date in one piece are not seen.
    for (const line of lines.map((l) => l.replace(/[\u2068\u2069]/g, ""))) {
      expect(line).not.toMatch(/NO WORDS|[{}]|undefined|NaN/);
      // A date may end in a full stop of its own ("3.", Hungarian and Serbian): then the sentence has none to add.
      expect(line).not.toMatch(/\.\.|[,:;]\.|\s[.,]|\s\s/);
      expect(line).not.toMatch(/[–—]/);
    }
  });

  it.each(CODES)("parts nothing in %s at a line's end that belongs together", (code) => {
    for (const line of linesIn(code)) {
      // "St." and the name, a number and what it counts ("41 amens", and in Arabic "posts and replies: 7").
      expect(line).not.toMatch(/\bSts?\. |\d \p{L}|: \d/u);
      // A name and its ending ("Purify-ის"), a verb and its pronoun ("sauve-la").
      expect(line).not.toMatch(/\p{L}-\p{L}/u);
    }
  });

  it("leaves no line of it in English but its name", () => {
    const own = Object.keys(english).filter((key) => key.startsWith("wrappedNew.") && !key.startsWith("wrappedNew.try.") && key !== "wrappedNew.name");
    for (const code of CODES.filter((c) => c !== "en")) {
      const theirs = words(code);
      // A few words are the same in both: "Transfiguration" in French, "{count} note" in Italian and French.
      const same = own.filter((key) => theirs[key] === english[key] && !/^wrappedNew\.(feast|kept|stop|given\.amens)\b/.test(key));
      expect(same, code).toEqual([]);
    }
  });

  it("says that its name is English wherever it is drawn on a page", () => {
    // In an aria-label and in the film it is a string. On an Arabic page it stood as Arabic (the gate's Arabic walk of Android 130).
    const drawn = ["app", "components"]
      .flatMap((dir) => readdirSync(dir, { recursive: true, encoding: "utf8" }).map((f) => `${dir}/${f}`))
      .filter((f) => f.endsWith(".tsx"))
      .filter((f) => /(>\s*\{t\("wrappedNew\.name"\)\}|(?<![-\w])(label|title|titleKey)=(\{t\()?"wrappedNew\.name")/.test(readFileSync(f, "utf8")));
    expect(drawn).toEqual(["components/wrapped/WrappedName.tsx"]);
    expect(readFileSync("components/wrapped/WrappedName.tsx", "utf8")).toMatch(/<span lang="en" dir="ltr">\s*\{t\("wrappedNew\.name"\)\}/);
  });

  it("names a month as it begins a sentence: in Greek too, which writes it otherwise in a date", () => {
    expect(sayFor("el").month(5)).toBe("Μάιος");
    expect(sayFor("el").t("wrappedNew.months.head", { month: sayFor("el").month(10) })).toBe("Ο Οκτώβριος ήταν ο πιο γεμάτος μήνας σας.");
    expect(sayFor("ru").month(5)).toBe("Май");
    expect(sayFor("en").month(5)).toBe("May");
    expect(sayFor("pl").month(5)).toBe("Maj");
  });
});
