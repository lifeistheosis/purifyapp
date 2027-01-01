// No glow over a verse. The Verse of the Day and the verse to remember stood
// in a soft white light (1.8), 380px wide behind the words and a halo round
// the cross. His rule "No spotlight,
// no glow" (.claude/rules/design.md) refuses it, and it came off in 2.1 at
// his yes of 2026-12-28. This test fails on the code before that, and on any
// class, old or new, that puts a light behind a verse, its cross or its words.
// The last two lights of the kind came off at his yes of 2026-12-29: the one
// behind the saint's words on Today, with the halo of its cross, and the pool
// in the Calendar's square of today. They are held here in the same way.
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
import { CalendarCell } from "@/components/calendar/CalendarCell";
import { RememberCardView } from "@/components/today/RememberCard";
import { SpeakerBand } from "@/components/today/SpeakerBand";
import { VerseOfDayView } from "@/components/today/VerseOfDayView";
import { FAST_META } from "@/components/calendar/fastMeta";
import type { FastKind } from "@/lib/calendar/orthodox";
import { getMessages } from "@/lib/i18n";
import type { QuoteFace } from "@/lib/share/verseCard";
import { COVER_FACES, coverFile } from "@/lib/today/saintFaces";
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

const FACE = (slug: string): QuoteFace => {
  const [x, y, looks] = COVER_FACES[slug];
  return { src: coverFile(slug), point: [x, y], looks };
};
const band = (face: QuoteFace | null) =>
  draw(
    createElement(SpeakerBand, {
      eyebrow: "Today's Saint",
      name: { text: "St. John Chrysostom", href: "/saints/john-chrysostom" },
      words: "\u201cLet no one fear death, for the Saviour's death hath set us free.\u201d",
      cite: null,
      face,
      onShare: () => {},
      shareMark: "data-saint-share",
    }),
  );
const square = (fast: FastKind, hasFeast: boolean) =>
  draw(
    createElement(CalendarCell, {
      cell: { iso: "2026-12-28", day: 28, inMonth: true, isToday: true, fast, hasFeast, headlineName: "20,000 Martyrs Burned at Nicomedia" },
      href: "/calendar?d=2026-12-28",
      isSelected: true,
      room: null,
    }),
  );

const CARDS = {
  "the saint's words, his face on the right": band(FACE("john-chrysostom")),
  "the saint's words, his face on the left": band(FACE("anthony-the-great")),
  "the saint's words, a cross where there is no face": band(null),
  ...Object.fromEntries(
    (Object.keys(FAST_META) as FastKind[]).flatMap((fast) => [
      [`the Calendar's square of today, ${fast}`, square(fast, false)],
      [`the Calendar's square of today, ${fast}, on a feast`, square(fast, true)],
    ]),
  ),
  "the Verse of the Day": draw(createElement(VerseOfDayView, { table: { "2026-12-28": VERSE } })),
  "the verse to remember, its words unseen": remember(false),
  "the verse to remember, its words shown": remember(true),
};

const classesOf = (html: string) => new Set([...html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/)).filter(Boolean));
const escaped = (name: string) => name.replace(/[^\w-]/g, "\\\\\\$&");

describe("no glow over a verse, a saint's words or today's square", () => {
  it.each(Object.entries(CARDS))("%s: no class on it draws a light", (_, html) => {
    const names = classesOf(html);
    expect(names.size).toBeGreaterThan(1);
    const lit: string[] = [];
    for (const name of names) {
      // A light written in the class itself, or a name that says it is one.
      if (/radial|drop-shadow|text-shadow|(^|:)(blur|shadow)-|-lit$|-light$|-glow$/.test(name)) lit.push(name);
      // ui-card is the ground of every card in the app, not a light over this one.
      if (name === "ui-card") continue;
      const named = new RegExp(`\\.${escaped(name)}(?![\\w-])`);
      for (const [, selector, body] of CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        if (named.test(selector) && LIGHT.test(body)) lit.push(`${name} by ${selector.trim()}`);
      }
    }
    expect(lit).toEqual([]);
    expect(html).not.toMatch(/style="[^"]*(radial-gradient|drop-shadow|text-shadow)/);
  });

  it("the stylesheet has lost the light, and no part of the app asks for it", () => {
    expect(CSS).not.toMatch(/\.verse-light|\.verse-cross-lit|\.remember-lit|\.today-band-glow|\.today-band-cross|\.lampada-glow/);
    for (const file of [
      "components/today/VerseOfDayView.tsx",
      "components/today/RememberCard.tsx",
      "components/you/KeptVerse.tsx",
      "components/today/SpeakerBand.tsx",
      "components/today/FacePortrait.tsx",
      "components/calendar/CalendarCell.tsx",
    ]) {
      expect(read(file), file).not.toMatch(/verse-light|-lit\b|-glow\b|text-shadow|radial-gradient/);
    }
  });

  it("today's square keeps its ring in the day's own colour, over its neighbours", () => {
    const html = square("strict", false);
    expect(html).toMatch(/^<a [^>]*style="--tone:/);
    // The place the ring's z needs is the square's own, not the light's.
    for (const name of ["relative", "outline-2", "outline-offset-[-2px]", "outline-[rgb(var(--tone)/0.7)]", "z-[1]"]) expect(classesOf(html), name).toContain(name);
  });
});
