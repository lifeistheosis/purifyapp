// A downloaded Bible's verses with their own tools (2.0; his note of 2026-11-29 on the World English
// Bible: "the editorial tools dont actually work on here im not sure why", and his yes to the fix).
// Fails on the code before it: the verses were words alone, and no verse of theirs led to the app's.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { appVerseOf, placeIn, type CompareMap } from "@/lib/bible/compare";
import { toggleWordRange, wordMarksKey } from "@/lib/bible/downloads/wordMarks";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MarkedWords } from "@/components/bible/DownloadedVerse";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const web = JSON.parse(read("data/bibles/maps/en-web.json")) as CompareMap;

describe("a downloaded Bible's verse, back to the app's", () => {
  it("is the app's verse Compare places there, through every psalm of the World English Bible", () => {
    let checked = 0;
    for (const [c, runs] of Object.entries(web.books.psalms ?? {})) {
      for (const run of runs ?? []) {
        for (let v = run[0]; v <= run[1]; v++) {
          const at = placeIn(web, "psalms", Number(c), v);
          if (!at || Math.abs(at.chapter - Number(c)) > 1) continue;
          // The page shows the Bible's chapter under its own number.
          for (let b = at.first; b <= at.last; b++) expect(appVerseOf(web, "psalms", at.chapter, at.chapter, b), `${c}:${v}`).toEqual({ chapter: Number(c), verse: v });
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(2000);
  });

  it("is nothing where the map did not place it", () => {
    expect(appVerseOf(web, "psalms", 46, 46, 999)).toBeNull();
    expect(appVerseOf(web, "not-a-book", 1, 1, 1)).toBeNull();
  });
});

describe("the page", () => {
  it("gives every verse of a downloaded Bible the verse's tools, the World English Bible's Greek too", () => {
    const chapter = read("components/bible/DownloadedChapter.tsx");
    expect(chapter).toContain("<DownloadedVerse");
    expect(chapter).toContain("wordsOpenGreek={false}");
    expect(chapter).toContain("greekOpenerRef={greekOpenerRef}");
    expect(read("components/bible/ChapterScreen.tsx")).toContain("bookName={book.name}");
  });

  it("keeps the whole verse's highlight and the note on the app's verse, and the words marked on the device", () => {
    const verse = read("components/bible/DownloadedVerse.tsx");
    expect(verse).toContain("appVerseOf(map, book, pageChapter, chapter, verse)");
    expect(verse).toContain("useVerseAnnotation(book, target?.chapter ?? 0, target?.verse ?? 0)");
    expect(verse).toContain("const [marks, setMarks] = useWordMarks(marksKey);");
    expect(verse).toContain("const openNote = target");
    const focus = read("components/bible/VerseFocus.tsx");
    expect(focus).toContain("{highlight ? (");
    expect(focus).toContain("{onNote ? (");
    expect(focus).toContain("{study.length ? (");
  });
});

// His word, 2026-11-29: "the double click should and hold to drag to highlight system isnt the same? ensure its 1:1 system with the rest".
describe("the gestures, one for one with the app's verse", () => {
  const verse = read("components/bible/DownloadedVerse.tsx");
  const row = read("components/bible/VerseRow.tsx");

  it("waits as long for a second click, and lets a press move as far before it marks", () => {
    for (const c of ["const CLICK_OPEN_MS = 300;", "const MOUSE_DRAG_PX = 4;"]) {
      expect(row).toContain(c);
      expect(verse).toContain(c);
    }
  });

  it("opens the window on a click, highlights on a double click or a double tap with Undo, opens it on a hold, and marks the words a press crosses", () => {
    expect(verse).toMatch(/clickOpenRef\.current = window\.setTimeout\(\(\) => \{\s*clickOpenRef\.current = null;\s*setOpen\(true\);\s*\}, CLICK_OPEN_MS\);/);
    expect(verse).toMatch(/function onDoubleClick[\s\S]*?quickHighlight\(\);/);
    expect(verse).toMatch(/if \(isSecondTap\(lastTapRef\.current, here\)\) \{\s*lastTapRef\.current = null;\s*e\?\.preventDefault\(\);\s*quickHighlight\(\);/);
    expect(verse).toMatch(/pressTimerRef\.current = window\.setTimeout\(\(\) => \{[\s\S]*?setOpen\(true\);[\s\S]*?\}, LONG_PRESS_MS\);/);
    expect(verse).toMatch(/if \(Math\.hypot\(m\.clientX - from\.x, m\.clientY - from\.y\) > MOUSE_DRAG_PX \|\| \(there !== null && there !== idx\)\) \{\s*dragged = true;\s*startDrag\(idx\);/);
    expect(verse).toContain('label: t(removing ? "bible.highlightRemoved" : "bible.highlightAdded"),');
    expect(read("components/bible/DownloadedChapter.tsx")).toContain("<UndoBar entry={quick.entry} onUndo={quick.undo} />");
  });

  it("opens the verse's own menu on a right click", () => {
    expect(verse).toContain("<VerseContextMenu x={ctxAnchor.x} y={ctxAnchor.y} onClose={() => setCtxAnchor(null)} groups={menuGroups()} />");
  });
});

describe("the words marked in a downloaded Bible", () => {
  it("are toggled as the app's verse toggles a range: added, and taken away where all were marked", () => {
    const on = toggleWordRange({}, 2, 4, "yellow");
    expect(on).toEqual({ words: [2, 3, 4], color: "yellow" });
    expect(toggleWordRange(on, 3, 3, "blue")).toEqual({ words: [2, 4], color: "yellow" });
    expect(toggleWordRange({ words: [2, 3, 4], color: "yellow" }, 2, 4, "yellow")).toEqual({ words: undefined, color: undefined });
  });

  it("are kept on the device, never under the synced keys the server and the store apps read", () => {
    const k = wordMarksKey("en-web", "psalms", 46, 9);
    expect(k).toBe("purify:dlmarks:en-web:psalms:46:9");
    expect(k.startsWith("purify:bible:")).toBe(false);
  });

  it("are drawn as the app's verse draws them: each word its own, the marked ones tinted", () => {
    const html = renderToStaticMarkup(createElement(MarkedWords, { label: 9, words: "He makes wars cease", look: { verseColor: null, words: new Set([1, 2]), wordColor: "yellow" } }));
    expect(html.match(/data-word-idx="\d"/g)).toHaveLength(4);
    expect(html.match(/background-color:var\(--hl-word\)/g)?.length).toBe(3);
  });
});
