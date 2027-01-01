// The letters (docs/plans/update-notes/system/system.md, part 4): what Purify says is set in five sizes, and a page asks for
// them by name. A size typed by hand is how some twenty of them came to be.
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8").replace(/\r\n/g, "\n");
const files: string[] = [];
const walk = (dir: string) => {
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const p = `${dir}/${f.name}`;
    if (f.isDirectory()) {
      if (!/^(admin|owner|__tests__)$/.test(f.name)) walk(p);
    } else if (/\.tsx?$/.test(f.name)) files.push(p);
  }
};
walk("app");
walk("components");

/** Drawn places, each with its own yes, which keep the sizes they were drawn in. */
const DRAWN = /components\/(marketing|onboarding|billing|premium|gifts|eikonBox|covers)\/|app\/\(app\)\/premium\//;
/** What is read, or a picture with words in it, and no name of a thing in the app. */
const KEPT: Record<string, string> = {
  "components/legal/PrivacyText.tsx": "the policy's own text, to be read",
  "components/legal/legalStyle.ts": "the legal texts' own type",
  "components/share/PictureSheet.tsx": "a picture of a verse, drawn small",
  "components/saints/web/WebConstellation.tsx": "the names among the web's lines, sized to the drawing",
  "components/prayers/PrayerRope.tsx": "the count, on a screen that is dark by design",
  "components/bible/ReaderSettingsMenu.tsx": "the letter that shows each size a reader may choose",
  "components/bible/ChapterScreen.tsx": "the book's name over its chapter: the title page of what is read",
  "components/saints/LazyWritingReader.tsx": "a Father's work, as a book opens",
  "components/saints/WorkHead.tsx": "a Father's work, as a book opens",
};

describe("the letters", () => {
  const css = read("app/globals.css");
  const size = (name: string) => Number(new RegExp(`^ --text-${name}: ([\\d.]+)px;`, "m").exec(css)?.[1]);

  it("are five sizes, whatever name a page asks for them by", () => {
    for (const n of ["eyebrow", "caption", "detail"]) expect(size(n), n).toBe(13);
    expect(size("ui")).toBe(15);
    for (const n of ["body", "lede"]) expect(size(n), n).toBe(17);
    expect(size("title-sm")).toBe(22);
    for (const n of ["title", "heading", "display-sm", "display", "display-lg"]) expect(size(n), n).toBe(28);
    // The name of what a page is about, on a page wider than a phone's.
    expect(read("app/pieces.css")).toMatch(/@media \(min-width: 768px\) \{\n :root \{\n  --text-heading: 34px;/);
  });

  it("are asked for by name: no page types a size, but what is read and what is drawn", () => {
    const found: string[] = [];
    for (const f of files) {
      if (DRAWN.test(f) || KEPT[f]) continue;
      for (const s of read(f).matchAll(/"[^"\n]*"|`[^`]*`|'[^'\n]*'/g)) {
        if (/font-serif/.test(s[0])) continue;
        for (const m of s[0].matchAll(/text-\[(?:length:)?([\d.]+)px\]/g)) if (Number(m[1]) >= 13) found.push(`${f}: ${m[0]}`);
      }
    }
    expect(found).toEqual([]);
  });
});
