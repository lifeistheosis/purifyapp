// The verse to learn's "Show the words", and the two answers that come where it stood (1.9's find of Updates 33, drawn
// again in 2.1, Today whole).
//
// In 1.9 the tap turned a row of two buttons into three, centred again, and "Not yet" came under the finger. Now the card
// has one thing to do at a time: one button before the tap and two after it, in the same row, each as wide as its share of
// it. Nothing moves, and the answers do come where the finger still is. So for half a second they take no tap: "Show the
// words" tapped twice never says "I know it" for the reader.
//
// The card is drawn here as the server writes it, in every language, before the tap and after it. Each label's width is its
// words at 14px in the house's sans, semibold, measured in Chromium on the export of 1.9 (390 by 844, each language as the
// app sets it); the buttons say them at 15.

import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { RememberCardView } from "@/components/today/RememberCard";
import { getMessages } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locales";

type ProviderProps = Parameters<typeof MessagesProvider>[0];

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8");

/** The two answers' words, in px at 14px semibold, in every language the app carries. */
const WORDS: Record<string, { notYet: number; knew: number }> = {
  en: { notYet: 49.3, knew: 55.8 },
  es: { notYet: 72, knew: 55 },
  ro: { notYet: 48.9, knew: 36 },
  el: { notYet: 74.3, knew: 53.4 },
  ru: { notYet: 62.2, knew: 48.5 },
  fr: { notYet: 74.1, knew: 60.8 },
  de: { notYet: 73.7, knew: 80.5 },
  sr: { notYet: 46.3, knew: 36.7 },
  uk: { notYet: 39.2, knew: 48.5 },
  it: { notYet: 77.3, knew: 35.1 },
  pt: { notYet: 67.3, knew: 38.2 },
  bg: { notYet: 52.3, knew: 55 },
  ar: { notYet: 51.7, knew: 41.8 },
  fil: { notYet: 55.3, knew: 73.3 },
  tr: { notYet: 77.9, knew: 62.6 },
  ka: { notYet: 59.6, knew: 34.5 },
  hu: { notYet: 61.7, knew: 46.5 },
  id: { notYet: 42.1, knew: 68.2 },
  ne: { notYet: 55.7, knew: 67 },
  pl: { notYet: 77, knew: 47.4 },
  ur: { notYet: 57.2, knew: 67.2 },
};

const card = (lang: string, shown: boolean, back: string | null = null) =>
  renderToString(
    createElement(
      MessagesProvider,
      { locale: lang, messages: getMessages(lang) } as ProviderProps,
      createElement(RememberCardView, {
        reference: "John 3:16",
        href: "/bible/john/3#v16",
        text: "For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.",
        failed: false,
        shown,
        back,
        knew: false,
        locked: false,
        onShow: () => {},
        onReply: () => {},
        onLocked: () => {},
      }),
    ),
  );

/** The buttons of the card's one row, as words, and the classes they wear. */
function row(html: string): { words: string[]; looks: string[] } {
  const from = html.indexOf('<div class="learn-acts">');
  expect(from, "the row of buttons").toBeGreaterThan(0);
  const body = html.slice(from, html.indexOf("</div>", from));
  const buttons = [...body.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)];
  return {
    words: buttons.map((b) => b[2].replace(/<svg[\s\S]*?<\/svg>/g, "").replace(/<[^>]+>/g, "").trim()),
    looks: buttons.map((b) => /class="([^"]*)"/.exec(b[1])?.[1] ?? ""),
  };
}
const html = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");

describe("the verse to learn's Show the words, at the tap", () => {
  it("has one thing to do before it and two after it, in the same row, in every language", () => {
    for (const { code } of LOCALES) {
      const say = getMessages(code) as unknown as Record<string, string>;
      const before = row(card(code, false));
      const after = row(card(code, true));
      expect(before.words, code).toEqual([html(say["remember.show"])]);
      expect(after.words, code).toEqual([html(say["remember.notYet"]), html(say["remember.knew"])]);
      // One make of button, so the row is as tall after the tap as before it.
      expect(new Set([...before.looks, ...after.looks]), code).toEqual(new Set(["ui-quiet tap-press"]));
    }
    // Each has half of the one row, and never less than its own words on one line (German's "Ich kann ihn" is longer than the
    // half at 360 wide). Only where both do not fit, with very large letters, does one stand under the other.
    const css = read("components/today/learn-card.css");
    expect(css).toMatch(/\.learn-acts \{\s*display: flex;\s*flex-wrap: wrap;\s*gap: calc\(var\(--spacing\) \* 2\);/);
    expect(css).toMatch(/\.learn-acts > \* \{\s*flex: 1 1 0;\s*min-width: max-content;\s*padding-inline: 12px;/);
  });

  it("gives no answer to a tap made twice: for half a second the two take none", () => {
    const src = read("components/today/RememberCard.tsx");
    // The moment is taken at the tap that asks for the words, and both answers go through the one that looks at it.
    expect(src).toMatch(/asked\.current = performance\.now\(\);\s*onShow\(true\);/);
    expect(src).toMatch(/const reply = \(knew: boolean\) => \{\s*if \(performance\.now\(\) - asked\.current < 500\) return;\s*holdFocus\(\);\s*onReply\(knew\);/);
    expect(src.match(/onClick=\{\(\) => reply\((?:true|false)\)\}/g)).toEqual(["onClick={() => reply(false)}", "onClick={() => reply(true)}"]);
    expect(src.match(/onReply\(/g)).toHaveLength(1);
  });

  it("writes the two answers on one line each, on a narrow phone too, in every language", () => {
    expect(Object.keys(WORDS).sort()).toEqual(LOCALES.map((l) => l.code).sort());
    // At 360 wide: the page's edge and the card's own, 21.25 each, on both sides.
    const room = 360 - 4 * 21.25;
    for (const [lang, w] of Object.entries(WORDS)) {
      const at15 = (n: number) => (n * 15) / 14 + 2 * 12;
      // "I know it" has its tick, 18 wide, and 8 before the words.
      expect(at15(w.notYet) + 8.5 + at15(w.knew) + 26, lang).toBeLessThan(room);
    }
  });

  it("keeps the keyboard's place: on the first of the two answers, then on the line that says when it comes back", () => {
    const src = read("components/today/RememberCard.tsx");
    expect(src).toContain('rowRef.current?.querySelector<HTMLButtonElement>("button")?.focus();');
    expect(src).toContain("if (back) statusRef.current?.focus({ preventScroll: true });");
    // Answered, the row is gone: nothing is left there to tap.
    expect(card("en", true, "Comes back tomorrow")).not.toContain("learn-acts");
  });
});
