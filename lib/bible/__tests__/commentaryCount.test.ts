import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

// The commentary's count never runs into the verse (2.1, his yes of 2026-12-14 to the minimalist batch, 11:
// "fix the 'John 1:127' label"). The phone's sheet was named by its title, "John 1:1", with the count 27
// inside it, so a screen reader and a copy read "John 1:127"; the computer's rail read "Verse 127" the same
// way. What a reader would notice if this broke: a verse that does not exist, said aloud or copied.

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("the commentary's count beside its verse", () => {
  it("names the phone's sheet by the verse alone, the count beside it in words", () => {
    const sheet = read("components/bible/MobileCommentarySheet.tsx");
    const title = sheet.slice(sheet.indexOf("<span id={titleId}"), sheet.indexOf("</span>", sheet.indexOf("<span id={titleId}")));
    expect(title).toContain("{lastHeading ?? `${bookName} ${chapter}:${shownVerse}`}");
    expect(title).not.toContain("notes.length");
    expect(sheet).toContain('<span className="sr-only">{tn("bible.commentariesCount", notes.length)}</span>');
    expect(sheet).not.toMatch(/<p id=\{titleId\}/);
  });

  it("says the rail's count in words after the verse, never run into it", () => {
    const rail = read("components/bible/StudyRail.tsx");
    expect(rail).toContain('<span>{t("bible.verseN", { verse })}</span>{" "}');
    expect(rail).toContain('<span className="sr-only">{tn("bible.commentariesCount", notes.length)}</span>');
    expect(rail).toMatch(/<span aria-hidden>\{notes\.length\}<\/span>/);
  });
});
