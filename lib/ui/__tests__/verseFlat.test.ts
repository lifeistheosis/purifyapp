// No glow over a verse. The Verse of the Day, the verse to remember and the
// cross of a speaker with no face stood in a soft white light (1.8), 380px
// wide behind the words and a halo round the cross. His rule "No spotlight,
// no glow" (.claude/rules/design.md) refuses it, and it came off in 2.1 at
// his yes of 2026-12-28. This test fails on the code before that, and on any
// class, old or new, that puts a light behind a verse, its cross or its words.
//
// It took the place of verseLightFits.test.ts, which kept that light inside
// a narrow screen.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {} }) }));

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { RememberCardView } from "@/components/today/RememberCard";
import { SpeakerBand } from "@/components/today/SpeakerBand";
import { VerseOfDayView } from "@/components/today/VerseOfDayView";
import { getMessages } from "@/lib/i18n";
import type { VerseOfDayEntry } from "@/lib/today/verseOfDay.types";

const read = (file: string) => readFileSync(join(process.cwd(), file), "utf8");
const strip = (source: string) => source.replace(/\/\*[\s\S]*?\*\//g, "");
const CSS = strip(read("app/globals.css"));

/** What draws a light: a round pool, a halo round a mark, a glow round words. */
const LIGHT = /radial-gradient|drop-shadow|text-shadow:(?!\s*none)|\bblur\(/;

const draw = (what: ReactElement) =>
  renderToStaticMarkup(createElement(MessagesProvider, { locale: "en", messages: getMessages("en") } as Parameters<typeof MessagesProvider>[0], what));

const VERSE: VerseOfDayEntry = {
  label: "Mark 10:49",
  text: "Be of good comfort, rise; he calleth thee.",
  href: "/bible/mark/10#v49",
  source: "gospel",
  book: "mark",
  bookName: "Mark",
  chapter: 10,
  verse: 49,
};

const remember = (shown: boolean) =>
  draw(
    createElement(RememberCardView, {
      reference: "John 3:16",
      href: "/bible/john/3#v16",
      text: "For God so loved the world, that he gave his only begotten Son.",
      failed: false,
      shown,
      back: null,
      knew: false,
      locked: false,
      onShow: () => {},
      onReply: () => {},
      onLocked: () => {},
    }),
  );

const band = draw(
  createElement(SpeakerBand, { eyebrow: "From the Desert Fathers", words: "Words.", who: "Abba Isaac", cite: null, face: null, onShare: () => {}, shareMark: "data-saying-share" }),
);

const CARDS = {
  "the Verse of the Day": draw(createElement(VerseOfDayView, { table: { "2026-12-28": VERSE } })),
  "the verse to remember, its words unseen": remember(false),
  "the verse to remember, its words shown": remember(true),
  // The band's own ground is not this test's: only the cross where he would stand.
  "the cross of a speaker with no face": /<span[^>]*data-band-cross=""[^>]*>/.exec(band)?.[0] ?? "",
};

const classesOf = (html: string) => new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter(Boolean));
const escaped = (name: string) => name.replace(/[^\w-]/g, "\\\\\\$&");

describe("no glow over a verse", () => {
  it.each(Object.entries(CARDS))("%s: no class on it draws a light", (_, html) => {
    const names = classesOf(html);
    expect(names.size).toBeGreaterThan(1);
    const lit: string[] = [];
    for (const name of names) {
      // A light written in the class itself, or a name that says it is one.
      if (/radial|drop-shadow|text-shadow|(^|:)(blur|shadow)-|-lit$|-light$|-glow$/.test(name)) lit.push(name);
      // lm-card is the ground of every card in the app, not a light over this one.
      if (name === "lm-card") continue;
      const named = new RegExp(`\\.${escaped(name)}(?![\\w-])`);
      for (const [, selector, body] of CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        if (named.test(selector) && LIGHT.test(body)) lit.push(`${name} by ${selector.trim()}`);
      }
    }
    expect(lit).toEqual([]);
    expect(html).not.toMatch(/style="[^"]*(radial-gradient|drop-shadow|text-shadow)/);
  });

  it("the stylesheet has lost the light, and no part of the app asks for it", () => {
    expect(CSS).not.toMatch(/\.verse-light|\.verse-cross-lit|\.remember-lit/);
    for (const file of ["components/today/VerseOfDayView.tsx", "components/today/RememberCard.tsx", "components/today/SpeakerBand.tsx", "components/you/KeptVerse.tsx"]) {
      expect(read(file), file).not.toMatch(/verse-light|-lit\b|text-shadow/);
    }
  });
});
