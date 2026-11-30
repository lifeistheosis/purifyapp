// The note when a chapter is saved (2.0): his word of 2026-11-30 with a screenshot of the Bible's
// Save on a computer, "make a small notification pop up when you click bookmark and then within that
// small notification that appears you can click where that bookmark actually goes too". Drawn for his
// yes: docs/plans/v2.0/bookmark-note/.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const code = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8");
const en = JSON.parse(code("lib/i18n/messages/en.json")) as Record<string, string>;

describe("saving a chapter says so, with the way to where it is", () => {
  it("offers the app's one bar: Saved to bookmarks, and View to /saved", () => {
    const button = code("components/bible/ChapterBookmarkButton.tsx");
    expect(button).toContain('note.offer({ label: t("today.verse.savedToBookmarks"), restore: () => {}, go: { label: t("profile.view"), href: "/saved" } });');
    expect(button).toContain("<UndoBar entry={note.entry} onUndo={note.undo} onGo={note.dismiss} />");
    // Existing words, in every language the app already speaks.
    expect(en["today.verse.savedToBookmarks"]).toBe("Saved to bookmarks");
    expect(en["profile.view"]).toBe("View");
  });

  it("removing it is a removal like any other: Removed, and Undo puts it back", () => {
    const button = code("components/bible/ChapterBookmarkButton.tsx");
    expect(button).toContain('note.offer({ label: t("saved.removed"), restore: () => bookmarks.toggle(entry) });');
  });

  it("draws the way somewhere in the action's own place and look, and its tap closes the bar", () => {
    const bar = code("components/ui/UndoBar.tsx");
    expect(bar).toMatch(/drawn\.go \? \(\s*\/\/[^\n]*\n\s*<Link\s+href=\{drawn\.go\.href\}/);
    expect(bar).toContain("onClick={onGo}");
    const hook = code("lib/ui/useUndo.ts");
    expect(hook).toContain("go?: { label: string; href: string };");
    expect(hook).toContain("return { entry, offer, undo, dismiss };");
  });
});
