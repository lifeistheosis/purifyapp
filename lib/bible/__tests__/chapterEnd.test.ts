// A chapter's own end (his yes of 2026-12-26, docs/plans/chapter-end/): "Chapter read", and the next chapter as the one
// way on. What a reader would notice if this broke: a word of Scripture cut in half, the old cards back under it, a
// finish over a reading that is only part of a chapter, or a next chapter named in words that are not that chapter's.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { LOCALES } from "@/lib/i18n/locales";

import { allChapterParams, nextChapter } from "../books";
import { firstWords } from "../firstWords";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const code = (p: string) => read(p).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/.*$/gm, "$1");

describe("the next chapter's first words", () => {
  it("are whole when they are few", () => {
    expect(firstWords("Jesus wept.")).toBe("Jesus wept.");
    expect(firstWords("  Jesus   wept. ")).toBe("Jesus wept.");
    expect(firstWords("")).toBe("");
  });

  it("are cut at a word, never in one", () => {
    expect(firstWords("And the third day there was a marriage", 20)).toBe("And the third day…");
    expect(firstWords("And the third day there", 17)).toBe("And the third day…");
    expect(firstWords("Unparted", 3)).toBe("Unparted");
  });

  it("are the Bible's own on every chapter that leads on, a line and no more", () => {
    let led = 0;
    for (const { book, chapter } of allChapterParams()) {
      const next = nextChapter(book, Number(chapter));
      if (!next) {
        expect(`${book} ${chapter}`).toBe("revelation 22");
        continue;
      }
      led += 1;
      const verse = (JSON.parse(read(`data/bible/${next.slug}/${next.chapter}.json`)) as { verses: { text: string }[] }).verses[0].text;
      const said = firstWords(verse);
      expect(said.length, `${next.slug} ${next.chapter}`).toBeLessThanOrEqual(121);
      const whole = verse.trim().replace(/\s+/g, " ");
      if (said.endsWith("…")) expect(`${whole} `.startsWith(`${said.slice(0, -1)} `), `${next.slug} ${next.chapter}`).toBe(true);
      else expect(said).toBe(whole);
    }
    expect(led).toBe(allChapterParams().length - 1);
  });
});

describe("the end of a chapter", () => {
  const end = code("components/bible/ChapterEnd.tsx");
  const way = code("components/reader/WayOn.tsx");
  const screen = code("components/bible/ChapterScreen.tsx");

  it("stands after the last verse, before Community's row and the sources, once", () => {
    expect(screen.split("<ChapterEnd ").length - 1).toBe(1);
    expect(screen.indexOf("<ChapterEnd ")).toBeGreaterThan(screen.indexOf(" : reader}"));
    expect(screen.indexOf("<ChapterEnd ")).toBeLessThan(screen.indexOf("<ChapterDiscussions "));
    expect(screen.indexOf("<ChapterEnd ")).toBeLessThan(screen.indexOf('"bible.chapterSources"'));
  });

  it("opens the next chapter by a pull only where the reader keeps scrolling on, and by a tap always", () => {
    expect(end).toContain("pull={keepScrolling}");
    expect(way).toContain("usePullOnward(row, { on: pull, onSeen, onGo });");
    expect(way).toContain('<Link ref={row} href={href} data-way-on=""');
  });

  it("never shows our words for a licensed translation's chapter", () => {
    expect(end).toContain('const inEnglish = english && !licensed ? { words: english, lang: "en" } : null;');
  });

  it("sets each word in a box of its own, so the line's end never cuts one", () => {
    expect(way).toContain("*:inline-block");
    expect(way).toContain('words.words.split(" ").map((w, i) => <span key={i}>');
  });

  it("names the chapter in the reader's language in Community's row too", () => {
    expect(screen).toContain("<ChapterDiscussions key={`talk/${slug}/${chapter}`} book={slug} bookName={t(`bible.books.${slug}`)} chapter={chapter} />");
  });

  it("puts the running line over the pill away once it is on the screen", () => {
    expect(code("components/bible/ChapterVerseStatus.tsx")).toContain("title.getBoundingClientRect().bottom < 0 && !ended");
  });

  it("holds the ink as long as the pull is held", () => {
    const hold = /HOLD_MS = (\d+);/.exec(read("lib/reader/usePullOnward.ts"))?.[1];
    expect(hold).toBe("450");
    expect(read("app/globals.css")).toContain(`[data-way-on] :is([data-way-line], svg) {\n opacity: calc(0.6 + 0.1 * var(--light));\n transition: opacity ${hold}ms linear;`);
  });

  it("lets the last verse leave the screen before the page's end can turn it, in a tall window and on a tablet", () => {
    expect(screen).toContain('<div data-chapter-foot="">');
    const css = read("app/globals.css");
    expect(css).toContain("@media (min-height: 900px) {\n html:not(.is-native) [data-chapter-foot] {\n  min-height: calc(100dvh - 500px);");
    expect(css).toContain("@media (min-width: 768px) {\n html:not(.is-native) [data-chapter-foot] {\n  min-height: calc(100dvh - 800px);");
    expect(css).toContain("@media (min-height: 1000px) {\n html.is-native [data-chapter-foot] {\n  min-height: calc(100dvh - 240px);");
  });

  it("keeps the number beside the last word of a long name", () => {
    expect(end).toContain("name={`${t(`bible.books.${to.slug}`)}\\u00a0${to.chapter}`}");
  });

  it("is said in every language, each in its own words", () => {
    const said = LOCALES.map(({ code: l }) => (JSON.parse(read(`lib/i18n/messages/${l}.json`)) as Record<string, string>)["bible.chapterRead"]);
    expect(said.every(Boolean)).toBe(true);
    expect(said.filter((s) => s === "Chapter read")).toHaveLength(1);
  });
});
