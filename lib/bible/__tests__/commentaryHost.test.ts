// Build 102 note 4, the owner, 2026-12-04: "the patristic commentary, when it
// does come up, it's also buggy and not smooth."
//
// Measured on the export at a phone's speed, on John 1's first verse: the
// verse open was held by the chapter, so the tap that opened the sheet drew
// all 51 of the chapter's verses again before the sheet could begin to rise
// (the verses' own code 51ms of the tap's 450ms, and React's work for them
// more), and in the apps, where the notes are read on the first tap, the
// chapter was drawn a second time when they came. The sheet now holds its own
// state (components/bible/CommentarySheetHost.tsx), and a chapter only asks
// it to open. Each test here fails on the code of build 102.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("the Fathers' sheet holds its own state, so a tap draws the sheet alone", () => {
  it("the sheet keeps the verse open and reads the notes the page did not bring, on the first open", () => {
    const host = read("components/bible/CommentarySheetHost.tsx");
    expect(host).toContain("const [shown, setShown] = useState<{ verse: number; heading: string | null } | null>(null);");
    expect(host).toContain("const notes = commentary ?? (read?.key === key ? read.data : null);");
    expect(host).toMatch(/useImperativeHandle\(\s*opener,\s*\(\) => \(\{\s*open: \(verse, heading = null\) => \{\s*if \(notes\) return setShown\(\{ verse, heading \}\);/);
    expect(host).toContain("onClose={() => setShown(null)}");
  });

  // 2.1, N61: opened before its notes were read, it rose empty, filled, and stayed at its full height.
  it("the first open waits for the notes, and both are drawn at once", () => {
    const host = read("components/bible/CommentarySheetHost.tsx");
    expect(host).toMatch(/void loadChapterCommentary\(book, chapter\)\.then\(\(data\) => \{\s*if \(data\) setRead\(\{ key: `\$\{book\}\/\$\{chapter\}`, data \}\);\s*setShown\(\{ verse, heading \}\);\s*\}\);/);
    expect(host.match(/setShown\(\{/g)).toHaveLength(2);
  });

  it("a chapter of the app's own Bibles holds no open verse and no notes: it asks the sheet to open", () => {
    const reader = read("components/bible/ChapterReader.tsx");
    expect(reader).not.toMatch(/\bsetOpenVerse\b|\bopenVerse\b/);
    expect(reader).not.toMatch(/\bsetReadNotes\b|<MobileCommentarySheet\b/);
    expect(reader).toContain("const openCommentary = (n: number) => sheet.current?.open(n);");
    expect(reader).toContain("<CommentarySheetHost opener={sheet} book={book} bookName={bookName} chapter={chapter} commentary={commentary} />");
  });

  it("a downloaded Bible's chapter the same way, its notes read ahead handed over as they are", () => {
    const web = read("components/bible/DownloadedChapter.tsx");
    expect(web).not.toMatch(/\bsetFathersOpen\b|\bfathersOpen\b|<MobileCommentarySheet\b/);
    expect(web).toContain("open: (verse, heading) => sheet.current?.open(verse, heading),");
    expect(web).toContain("const notes = readNotes?.key === notesKey ? readNotes.data : null;");
    expect(web).toContain("<CommentarySheetHost opener={sheet} book={book} bookName={bookName} chapter={chapter} commentary={notes} />");
  });
});
