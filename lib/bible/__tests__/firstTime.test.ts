import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

import { describe, expect, it } from "vitest";

import { BIBLE_PREPAINT } from "../firstTime";

// The Bible's first-time words (2.1, his yes of 2026-12-14 to the minimalist batch, 8: "show 'Before you
// read' and the red-dot note only the first time"). What a reader would notice if this broke: "Before you
// read" at the head of every book's first chapter on every visit, the line on the red verse numbers over
// every chapter, or either one drawn and then taken away under the reader's eyes.

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

/** Run the pre-paint string as the browser does, at an address over a stored device; the attributes it set. */
function prepaint(path: string, stored: Record<string, string>, throws = false): string[] {
  const set: string[] = [];
  const localStorage = {
    getItem: (k: string) => {
      if (throws) throw new Error("blocked");
      return k in stored ? stored[k] : null;
    },
  };
  const sandbox: Record<string, unknown> = {
    localStorage,
    location: { pathname: path },
    document: { documentElement: { setAttribute: (k: string) => set.push(k) } },
  };
  sandbox.window = sandbox;
  vm.runInNewContext(BIBLE_PREPAINT, sandbox);
  return set.sort();
}

describe("the Bible's first-time words, before the first paint", () => {
  it("marks nothing on a device that has seen neither", () => {
    expect(prepaint("/bible/genesis/1/", {})).toEqual([]);
  });

  it("keeps the line on the red verse numbers away once it has been shown, on any chapter", () => {
    expect(prepaint("/bible/john/3/", { "purify.bible.hintSeen": "1" })).toEqual(["data-bible-hint-seen"]);
  });

  it("keeps a book's introduction away on its first chapter once shown, and only that book's", () => {
    const seen = { "purify.bible.introsSeen": JSON.stringify(["genesis"]) };
    expect(prepaint("/bible/genesis/1/", seen)).toEqual(["data-bible-intro-seen"]);
    expect(prepaint("/bible/genesis/1", seen)).toEqual(["data-bible-intro-seen"]);
    expect(prepaint("/bible/john/1/", seen)).toEqual([]);
    expect(prepaint("/bible/genesis/2/", seen)).toEqual([]);
  });

  it("shows both again on a device that keeps nothing, or keeps it unreadable", () => {
    expect(prepaint("/bible/genesis/1/", {}, true)).toEqual([]);
    expect(prepaint("/bible/genesis/1/", { "purify.bible.introsSeen": "{not json" })).toEqual([]);
  });
});

describe("the line at a chapter's end that says the next one opens by reading on", () => {
  it("is kept away once a pull has carried the reader on, on any chapter", () => {
    expect(prepaint("/bible/john/3/", { "purify.bible.onwardSeen": "1" })).toEqual(["data-bible-onward-seen"]);
    expect(prepaint("/bible/john/3/", { "purify.bible.onwardSeen": "0" })).toEqual([]);
  });

  it("is marked as the pull opens the next chapter, never as it is shown, and read before a chapter paints", () => {
    const end = read("components/bible/ChapterEnd.tsx");
    expect(end).toContain("onCarried={markCarriedOn}");
    expect(read("components/reader/WayOn.tsx")).toMatch(/onCarried\?\.\(\);\s*router\.push\(href\);/);
    expect(read("lib/bible/firstTime.ts")).toContain("root.toggleAttribute(ONWARD_SEEN, readCarriedOn());");
    expect(read("components/reader/WayOn.tsx")).toContain('<p data-onward-hint="" data-reader-chrome');
  });
});

describe("the chapter and the page that keep them", () => {
  const screen = read("components/bible/ChapterScreen.tsx");

  it("marks the introduction and the line, and records what the chapter showed", () => {
    expect(screen.match(/data-before-you-read=""/g)).toHaveLength(2);
    expect(screen).toContain('text-paper/70" data-bible-hint="">');
    expect(screen).toContain("<BibleFirstTime book={slug} chapter={chapter} intro={Boolean(intro)} hint={showsHint} />");
    expect(screen).toContain("{showsHint && (");
  });

  it("reads what was seen before the chapter paints, and marks it seen only after", () => {
    const part = read("components/bible/BibleFirstTime.tsx");
    expect(part).toMatch(/useLayoutEffect\(\(\) => \{\s*applySeen\(book, chapter\);/);
    expect(part).toMatch(/useEffect\(\(\) => \{\s*markSeen\(book, \{ intro, hint \}\);/);
  });

  it("hides what was seen, over the apps' own display, and runs the pre-paint in the page's head", () => {
    const css = read("app/globals.css");
    expect(css).toMatch(/html\[data-bible-intro-seen\] details\[data-before-you-read\],\s*html\[data-bible-hint-seen\] p\[data-bible-hint\],\s*html\[data-bible-onward-seen\] p\[data-onward-hint\] \{\s*display: none;/);
    const layout = read("app/layout.tsx");
    expect(layout).toContain("dangerouslySetInnerHTML={{ __html: BIBLE_PREPAINT }}");
  });
});
