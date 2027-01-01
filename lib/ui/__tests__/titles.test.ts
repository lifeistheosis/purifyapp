import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * One voice for titles (app/pieces.css): a page's name, a section's, a card's and a row's are the app's sans at 600. The
 * serif is for what is read.
 *
 * Before it a title was Lora at 700 by one rule, sans by a second for the screens redrawn so far, and serif again by a
 * class here and there: two screens side by side named their parts in two hands (January 1, 2027).
 */
const read = (file: string) => readFileSync(file, "utf8");
const files = ["app", "components"]
  .flatMap((root) => readdirSync(root, { recursive: true, encoding: "utf8" }).map((f) => `${root}/${f}`))
  .filter((f) => f.endsWith(".tsx") && !/__tests__|admin/.test(f));

/** A book's cover, a day's or a reader's own page: a title there is part of a picture, or in the face its writer chose. */
const OWN = new Set(["components/covers/WorkCover.tsx", "components/theology/StudyCover.tsx", "components/theology/PassageDeck.tsx", "components/journal/JournalFeed.tsx"]);

describe("a title", () => {
  it("has its face, its weight and its closeness from the one rule, and no class of its own", () => {
    const found: string[] = [];
    for (const file of files) {
      if (OWN.has(file)) continue;
      for (const [tag] of read(file).matchAll(/<h[1-6]\b(?:[^>]|=>)*>/g)) {
        if (/(?<![\w:-])font-(?:sans|serif|heading|display-serif|normal|medium|semibold|bold|extrabold)(?![\w-])/.test(tag)) found.push(`${file}: ${tag.slice(0, 120)}`);
      }
    }
    expect(found).toEqual([]);
  });

  it("is the sans at 600, in the base layer, and never closer where letters join", () => {
    expect(read("app/globals.css")).toMatch(/--font-heading: var\(--font-sans\);/);
    // Unlayered, the old rule beat every class beside it, and each redrawn screen needed a mark to get out from under it.
    expect(read("app/globals.css")).not.toMatch(/^h1,\s*h2,\s*h3/m);
    const rule = /@layer base \{\s*h1,[^}]+\}[\s\S]+?\n\}/.exec(read("app/pieces.css"))?.[0] ?? "";
    expect(rule).toMatch(/font-family: var\(--font-heading\);\s*font-weight: var\(--heading-weight, 600\);\s*letter-spacing: -0\.012em;/);
    expect(rule).toMatch(/:is\(:lang\(ar\), :lang\(ur\)\)[\s\S]+letter-spacing: normal;/);
  });

  it("leaves the ornate serif to the reader who picks it to read in", () => {
    expect(files.filter((f) => /\bfont-display-serif\b/.test(read(f)))).toEqual(["components/reader/ReaderPrefs.tsx"]);
  });
});
