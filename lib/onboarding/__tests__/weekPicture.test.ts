// The pictures of the first week's card (2.1, his Yes of January 1, 2027; docs/plans/v2.1/start-card/README.md).
//
// What a reader would notice if this broke: a card with an empty side on the day of an act of theirs, a face under the
// card's close, or a picture that waits for a signal on a phone that has none.
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { longestWord } from "../longestWord";
import { DAY_ONE_KEYS } from "../space";
import { WEEK_STEPS } from "../week";
import { WEEK_END_PICTURE, WEEK_PICTURES } from "../weekPicture";

const ROOT = process.cwd();
const read = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8");
const all = [...Object.entries(WEEK_PICTURES), ["the week's end", WEEK_END_PICTURE] as const];

describe("the picture of each day of a first week", () => {
  it("is there for every step a week or a Day 1 can hold", () => {
    for (const key of [...Object.keys(WEEK_STEPS), ...DAY_ONE_KEYS]) expect(WEEK_PICTURES[key as keyof typeof WEEK_PICTURES], key).toBeTruthy();
  });

  it("is a file of the app's own, carried inside the apps", () => {
    const carried = JSON.parse(read("lib/media/carriedCovers.json")) as { covers: string[]; jpegOnly: string[] };
    const covers = [...carried.covers, ...carried.jpegOnly].join(" ");
    for (const [key, { src }] of all) {
      expect(fs.existsSync(path.join(ROOT, "public", src)), `${key}: ${src}`).toBe(true);
      if (src.startsWith("/covers/")) expect(covers, `${key}: ${src} is streamed, not carried`).toContain(path.basename(src));
    }
  });

  it("is held by two shares of its own size, and the words keep to the ground beside it", () => {
    for (const [key, { at }] of all) expect(at, key).toMatch(/^\d{1,3}% \d{1,3}%$/);
    const css = read("app/globals.css");
    // The words take 56% of the card. An icon stands on the other half; a wide drawing is still clear where the words end.
    expect(css).toMatch(/\.week-card-words \{[^}]*width: 56%;/);
    expect(css).toMatch(/\.week-card > img \{[^}]*width: 50%;/);
    expect(css).toMatch(/\.week-card\[data-wide\] > img \{\s*width: 66%;\s*-webkit-mask-image: linear-gradient\(var\(--melt\), transparent 20%/);
  });
});

describe("the name on a first week's card", () => {
  const css = read("app/globals.css");
  // The room a name has on a card of this width, and the size it is drawn at there (.week-card-title).
  const room = (card: number, wide = true) => (wide ? 0.62 : 0.56) * card - 20;
  const size = (title: string, card: number, wide = true) => Math.min(22, room(card, wide) / longestWord(title));

  it("is 22px on his phone, and for nearly every name on the narrowest one", () => {
    expect(css).toContain(".week-card-title { width: calc(var(--name-to) - 20px); font-size: min(22px, calc((var(--name-to) - 20px) / var(--longest, 1)));");
    expect(size("The Excommunications of 1054", 391)).toBe(22);
    for (const title of ["The Jesus Prayer", "First Council of Nicaea", "St. Leo the Great", "Your first Liturgy"]) expect(size(title, 316, false), title).toBe(22);
  });

  it("is smaller only as far as its longest word asks, so no word is cut in two", () => {
    // Measured in the browser at 22px: 195.6, 214.7, 205.6 and 252.3 wide (docs/plans/update-notes/fixes/walks/words.mjs).
    for (const [title, wide] of [["The Excommunications of 1054", 195.6], ["Das Johannesevangelium", 214.7], ["Священномученик Игнатий Антиохийский", 205.6], ["რას სწამთ მართლმადიდებლებს", 252.3]] as const)
      for (const card of [276, 316, 350, 391])
        for (const drawing of [true, false]) expect((wide * size(title, card, drawing)) / 22, `${title} at ${card}`).toBeLessThanOrEqual(room(card, drawing));
  });

  it("holds the same place on the website before the page wakes", () => {
    expect(read("lib/onboarding/useWeekHold.ts")).toContain("longestWord(t(s.titleKey))");
    expect(css).toMatch(/\[data-week-slot\] \.week-card\[data-state="kept"\],\s*html\[data-week-hold="k"\] \[data-week-slot\] \[data-week-unseen="week"\] \{ min-height: 148px; \}/);
    // An icon leaves a name less room than a wide drawing does, so the place is told which it is.
    expect(read("lib/onboarding/useWeekHold.ts")).toContain("WEEK_PICTURES[s.key].wide ? 1 : 0");
    expect(css).toContain("--name-to: var(--week-name-to, 56cqw);");
    expect(css).toContain(".week-card[data-wide] { --name-to: 62cqw; }");
  });
});
