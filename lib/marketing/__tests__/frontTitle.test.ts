// The front page's title, whose first words change by turns (2.1; docs/plans/v2.1/suggestions/notes/15-front-page/).
import { readFileSync, readdirSync } from "node:fs";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { FrontTitle } from "@/components/marketing/front/FrontTitle";
import type { Messages } from "@/lib/i18n";
import en from "@/lib/i18n/messages/en.json";
import { LONG_TITLE, TITLE_TURNS, titleLines } from "@/lib/marketing/frontTitle";

const FOLDER = "lib/i18n/messages";
const languages = readdirSync(FOLDER).map((file) => file.replace(".json", ""));
const catalog = (language: string) => JSON.parse(readFileSync(`${FOLDER}/${language}.json`, "utf8")) as Messages;
const title = (language: string) => titleLines(TITLE_TURNS.map((key) => (catalog(language) as Record<string, string>)[key]));

describe("the words that take turns", () => {
  it("are his, with praying first, and two of ours", () => {
    expect(title("en")[0]).toEqual(["Pray with the", "Learn about the", "Sing with the", "Read about the", "Discover the"]);
    expect(title("en").slice(1)).toEqual([["Orthodox Church,"], ["every day."]]);
  });

  it("stand on one line of their own in every language, and the rest never changes", () => {
    expect(languages).toHaveLength(21);
    for (const language of languages) {
      const lines = title(language);
      const turning = lines.filter((line) => line.length > 1);
      expect(turning, language).toHaveLength(1);
      expect(new Set(turning[0]).size, language).toBe(TITLE_TURNS.length);
      // A line the other sentences do not have would leave a hole.
      expect(lines.flat().every(Boolean), language).toBe(true);
    }
    for (const language of LONG_TITLE) expect(languages).toContain(language);
  });
});

describe("the heading", () => {
  const html = renderToStaticMarkup(createElement(FrontTitle, { messages: en as Messages, locale: "en" }));

  it("says its first sentence and nothing else, to Google and to a screen reader", () => {
    expect(html.replace(/<[^>]+>/g, "")).toBe("Pray with the Orthodox Church, every day.");
    expect(html.match(/<h1/g)).toHaveLength(1);
    // The other four are drawn from an attribute, on parts a screen reader passes by.
    expect(html.match(/aria-hidden="true" data-words="/g)).toHaveLength(TITLE_TURNS.length - 1);
  });
});

describe("the movement", () => {
  const css = readFileSync("app/globals.css", "utf8");
  const rule = (selector: string) => css.slice(css.indexOf(`${selector} {`), css.indexOf("}", css.indexOf(`${selector} {`)));

  it("has a turn for each sentence, and moves nothing but what is seen and where", () => {
    const [, whole, each, first] = /animation: front-turn ([\d.]+)s calc\(var\(--turn, 0\) \* ([\d.]+)s - ([\d.]+)s\) infinite backwards/.exec(css)!.map(Number);
    expect(whole).toBeCloseTo(each * TITLE_TURNS.length);
    const frames = css.slice(css.indexOf("@keyframes front-turn"), css.indexOf("\n}", css.indexOf("@keyframes front-turn")));
    // It has come in by the time the page shows it, and is gone when the next one comes.
    expect((first / whole) * 100).toBeCloseTo(Number(/(\d+\.\d+)% \{\s*opacity: 1/.exec(frames)![1]), 1);
    expect(frames).toContain(`${100 / TITLE_TURNS.length}%,\n 100% {\n  opacity: 0;`);
    const moved = [...frames.matchAll(/^ {2}([a-z-]+):/gm)].map((m) => m[1]);
    expect(new Set(moved)).toEqual(new Set(["opacity", "transform", "animation-timing-function"]));
  });

  it("is only for one who has not asked for less, on a page in its own language, and the other words are not seen without it", () => {
    expect(css).toMatch(/:where\(\[data-motion="full"\][^{]*\) > \.front-turns > span \{\s*animation: front-turn/);
    expect(rule(".front-turns > [data-words]")).toContain("opacity: 0;");
  });
});
