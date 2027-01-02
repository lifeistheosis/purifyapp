import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * The reader's dock shows a book's name whole (the gate's confirm run,
 * 2026-11-12; the arbiter's word of 09:31 UTC). Beside Listen and the sleep
 * timer the chapter's picker gave the name 63px at 390 and 49 at 320, and
 * "1 Corinthians" and twelve more New Testament books ended in an ellipsis,
 * and at 320 eleven more besides. The name is never cut now: where it and the
 * controls do not fit on one line, the controls go down a line (the row
 * wraps, the controls as one group at its end) and the card grows with it:
 * its height is its own rows'. What stands for it, its ground and the page's
 * room at its foot, reads --reader-dock-card-h, measured from it. (Until
 * 2027-01-02 the card read that value too, and never got it: it is registered
 * as not inherited, and was written on the card's parent. So the card stayed
 * at 112px, and the speed and the sleep timer fell out of it under the tabs.)
 * The title at the top, where the chapter goes as the reader reads on,
 * takes a second line where a name needs one.
 *
 * The pill that stands in the dock's place while nothing is loaded cut more:
 * "1 Corinthians" and eleven more New Testament books at 390 in English, and
 * 60 of the 78 books at 320 in Polish (measured on the export). There the
 * name is shown whole in steps, each measured before the pill is painted:
 * Listen's word gives its room first, as it always has on the narrowest
 * phones, and the name may take two lines, broken between words; where it
 * still does not fit, the sound button and Listen go to a row of their own
 * under it, and the reader's foot keeps room for the taller pill.
 *
 * What it cannot see: the screen. The export check opens every book of both
 * Testaments at 390 and 320, in English and in the two languages with the
 * longest names (Polish and Russian), and finds no name cut. Each button of
 * the card, asked over its whole height in all 21 languages, with every book's
 * name, another speed, the timer's minutes and the largest letters:
 * docs/plans/update-notes/reader/proof/dock.mjs.
 */

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const DOCK = read("components/bible/ReaderDock.tsx");
const PILL = read("components/bible/MobileChapterPill.tsx");
const LISTEN = read("components/bible/ReadAloud.tsx");
const CSS = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");

describe("the reader's dock, a book's name", () => {
  it("is never cut short in either picker", () => {
    // The dock serves every text read aloud since build 98 note 2: the book's name is its `name`.
    expect(DOCK).not.toMatch(/<span [^>]*className="[^"]*\btruncate\b[^"]*">\{name\}<\/span>/);
    expect(DOCK.match(/<span lang=\{nameLang\} dir=\{textDir\(nameLang\)\} className="min-w-0 \[overflow-wrap:anywhere\]">\{name\}<\/span>/g)).toHaveLength(2);
    expect(read("components/bible/MobileChapterPill.tsx")).toMatch(/<ReaderDock\s+name=\{bookName\}/);
    // A title of three lines hangs down from the bar's top, never up past it into the status bar.
    expect(DOCK).toContain('<div className="flex h-[var(--plates-row-h)] min-w-0 max-w-[calc(100%-8rem)] items-center-safe pt-[2px]">');
  });

  it("sends the chapter's controls down a line when it needs the room, the controls as one group", () => {
    expect(DOCK).toContain('<div className="reader-dock-row -mx-2 mt-1.5 flex min-h-8 shrink-0 flex-wrap items-center justify-between gap-x-2 gap-y-2.5 font-sans text-ui">');
    expect(DOCK).toContain('<span className="ms-auto flex max-w-full shrink-0 flex-wrap items-center justify-end gap-x-2 gap-y-2.5">');
    // The two lines stand 44px apart at least (2rem and 0.625rem of the app's 17px), so the buttons of one never take the other's touch.
    expect((2 + 0.625) * 17).toBeGreaterThanOrEqual(44);
  });

  it("keeps the speed's button where it stands, whatever speed it says", () => {
    // As wide as its own words, it went down a line with "1.25×" beside a long name at 360, from under the thumb (2027-01-02).
    expect(DOCK).toContain("const longestSpeed = SPEEDS.map((s) => speedText(s, locale)).reduce((a, b) => (b.length > a.length ? b : a));");
    expect(DOCK).toContain('<span aria-hidden className="invisible font-semibold">{longestSpeed}</span>');
    expect(DOCK).toMatch(/"tap-press hit-44 grid min-h-8 [^"]*\btabular-nums \*:\[grid-area:1\/1\]"/);
  });

  it("is as tall as its own rows, whatever is measured: no height is set on the card or on what stands in it", () => {
    const card = DOCK.match(/<div ref=\{cardRef\} className="(reader-dock-card [^"]*)">/)?.[1] ?? "";
    expect(card.split(" ")).toContain("min-h-[112px]");
    expect(card).not.toMatch(/(^| )h-/);
    // From the card to the pill beside it: a height may be a least one, never a fixed one, or larger letters run out of it.
    const inside = DOCK.slice(DOCK.indexOf(card), DOCK.indexOf("{/* The pill: the cover"));
    const fixed = [...inside.matchAll(/[" ](h-(?!px\b|full\b)[\w.[\]]+)/g)].map((m) => m[1]);
    expect(fixed, "the bar of how far it has played is the one drawn thing with a height").toEqual(["h-[3px]"]);
  });

  it("gives its height to whatever reads it: a value that is not inherited reaches no child by itself", () => {
    // Written on the box and the page's foot. Any other rule that reads it asks its parent for it by name.
    const given = [".reader-dock", ".safe-pb-reader", ".safe-pb"];
    const readers = [...CSS.matchAll(/([^{}]+)\{([^{}]*var\(--reader-dock-card-h[^{}]*)\}/g)].map((m) => ({ on: m[1].trim(), body: m[2] }));
    expect(readers.length).toBeGreaterThanOrEqual(4);
    for (const { on, body } of readers) {
      const subjects = on.split(",\n").map((s) => s.trim().split(" ").pop()!.replace(/:has\([^)]*$/, "").split(":")[0]);
      const has = subjects.every((s) => given.includes(s)) || on.includes(".reader-dock:has(");
      expect(has || body.includes("--reader-dock-card-h: inherit;"), on).toBe(true);
    }
    // And no class in the component reads it, where no rule could say so.
    expect(DOCK).not.toMatch(/className=[^>]*var\(--reader-dock-card-h/);
  });

  it("grows the page's room at its foot with the card", () => {
    // On the box and the page's foot, never <html> (Updates 98l), and only when the card has grown.
    expect(DOCK).toContain('const CARD_H = "--reader-dock-card-h";');
    expect(DOCK).toContain("el.style.setProperty(CARD_H, `${px}px`)");
    // As laid out: drawn in to its pill the card is drawn smaller, and a name that changes meanwhile would be measured short.
    expect(DOCK).toContain("const px = Math.max(CARD_PX, card.offsetHeight);");
    expect(DOCK).toContain("observer.observe(card);");
    expect(CSS.match(/\n\.reader-dock \{([^}]*)\}/)?.[1]).toContain("height: var(--reader-dock-card-h, 112px);");
    expect(CSS).toContain("--reader-dock-room: calc(var(--reader-dock-card-h, 112px) - 56px);");
    expect(CSS).not.toMatch(/\.reader-dock[^{]*\{[^}]*height: 112px;/);
  });
});

describe("the reader's pill, a book's name", () => {
  it("is never left cut: a cut name steps the pill on, before it is painted", () => {
    expect(PILL).toContain('<span ref={nameRef} className="min-w-0 group-data-[fit=0]:truncate group-data-[fit=2]:[overflow-wrap:anywhere]">');
    // Strict: a name one pixel over its room is drawn with an ellipsis.
    expect(PILL).toContain("return name.scrollWidth > name.clientWidth || lines > 2.05;");
    // Stepped on in the layout effect itself, written on the pill (Updates 18:
    // a state set there was rendered only after a View Transition's picture).
    expect(PILL).toContain('pill.dataset.fit = "0";');
    expect(PILL).toContain("while (fit < 2 && tooLong()) pill.dataset.fit = String(++fit);");
    // Measured again for each name, chapter and width, from the pill as drawn.
    expect(PILL).toContain("}, [bookName, chapter, reads, docked]);");
    expect(PILL).toMatch(/new ResizeObserver\(\(\) => \{\s*const now = Math\.round\(frame\.clientWidth\);\s*if \(now !== width\) \{\s*width = now;\s*measure\(\);/);
    expect(PILL).not.toMatch(/setFitFor|setFrameWidth/);
  });

  it("gives Listen's word way first, as on the narrowest phones, its name still the word", () => {
    // Listen stands in the pill, whose data-fit is 1 when its word gives way.
    expect(LISTEN).toContain('<span aria-hidden className={cn("max-[390px]:hidden group-data-[fit=1]:hidden", wordGivesWay && "hidden")}>');
    expect(LISTEN).toContain("aria-label={word}");
  });

  it("sends the sound button and Listen to a row of their own last, and keeps the reader's foot clear of the taller pill", () => {
    expect(PILL).toContain('"group rounded-pill data-[fit=2]:h-auto data-[fit=2]:flex-col data-[fit=2]:rounded-[28px] data-[fit=2]:py-1",');
    // On its own row the name takes as many lines as it needs, its button growing with it.
    expect(PILL).toContain("group-data-[fit=2]:h-auto group-data-[fit=2]:min-h-11 group-data-[fit=2]:py-1");
    expect(PILL).toContain('<span aria-hidden className="mx-1.5 h-6 w-px shrink-0 bg-paper/15 group-data-[fit=2]:hidden" />');
    expect(PILL).toContain('root.style.setProperty("--reader-pill-extra"');
    expect(PILL).toContain("const oneRow = 3.5 * (parseFloat(getComputedStyle(root).fontSize) || 16);");
    // Once, in the frame's own rule: no look asks for more room under a page.
    const room = CSS.match(/--reader-pill-extra, 0px\) \+ 68px/g) ?? [];
    expect(room).toHaveLength(1);
  });
});
