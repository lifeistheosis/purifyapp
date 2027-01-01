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
    expect(css).toMatch(/\.week-card > img \{[^}]*max-width: 50%;/);
    expect(css).toMatch(/\.week-card\[data-wide\] > img \{\s*--shape: 1\.54;\s*max-width: 66%;\s*-webkit-mask-image: linear-gradient\(var\(--melt\), transparent 20%/);
  });
});

/**
 * A face is whole and a cross is never cut, at every width.
 *
 * On a tablet, on a phone held on its side and on a computer's low card, the picture's box had grown with the card and
 * not with its height: Christ's face ended under the nose, St. Gregory's began at the brow, and the church had lost its
 * cross. What is drawn is worked out here from the sheet's own numbers, for each card there is.
 */
describe("what the card shows of its picture", () => {
  const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const rule = (selector: string) => css.slice(css.indexOf(`${selector} {`)).split("}")[0];
  const num = (selector: string, re: RegExp) => Number(re.exec(rule(selector))?.[1] ?? Number.NaN);
  const shape = (selector: string) => num(selector, /--shape: ([\d.]+);/);
  const share = (selector: string) => num(selector, /max-width: (\d+)%;/) / 100;
  // Where each stands in its picture, in shares of its height: the hair, the foot of the beard, and the eye nearest the close. Seen by eye.
  const FACES = {
    "/icons/prayer/christ-pantocrator.v3.jpg": { size: [749, 1463], hair: 0.06, beard: 0.41, eye: [0.5, 0.25] },
    "/saints/icons/gregory-palamas.v3.jpg": { size: [450, 600], hair: 0.12, beard: 0.58, eye: [0.56, 0.29] },
    "/saints/icons/mary-of-egypt.v3.jpg": { size: [450, 600], hair: 0.1, beard: 0.41, eye: [0.56, 0.24] },
    "/covers/john.v1.jpg": { size: [1024, 1024], hair: 0.06, beard: 0.53, eye: [0.8, 0.25] },
    "/covers/david.v1.jpg": { size: [1024, 1024], hair: 0.15, beard: 0.42, eye: [0.6, 0.24] },
    // The church, from the top of its cross to its step.
    "/art/parish.v2.webp": { size: [1024, 765], hair: 0.15, beard: 0.83, eye: null },
  } as const;
  // A phone's card is taller where its words take a line more, and under 290 a kept day's always do.
  const cards = (state: "waits" | "kept") =>
    [200, 203, 232, 243, 256, 263, 277, 280, 281, 290, 300, 303, 330, 333, 374, 377, 391, 400, 500, 552, 612, 640, 760, 900, 941, 1172, 1900].flatMap((w) => {
      const low = state === "waits" ? (w > 900 ? 200 : 172) : w > 900 ? 148 : w < 291 ? 159 : 124;
      return (w < 440 ? [low, low + 9, low + 29] : [low]).map((h) => [w, h] as const);
    });

  it("has a box that follows from the card's height", () => {
    expect(rule(".week-card > img")).toMatch(/width: auto;[^}]*height: calc\(100% \* var\(--tall, 1\)\);[^}]*aspect-ratio: calc\(var\(--shape\) \/ var\(--tall, 1\)\);/);
    expect(css).toMatch(/@container \(min-width: 440px\) \{\s*\.week-card:not\(\[data-wide\]\) > img \{\s*--shape: var\(--whole\);/);
    // And nothing gives it a width of its own on a computer.
    expect(css).not.toMatch(/\[data-week-slot\] \.week-card[^{]*> img \{/);
    expect(read("components/onboarding/WeekCard.tsx")).toContain('style={{ "--at": picture.at, "--whole": picture.whole, "--kept-tall": picture.tall, "--small-tall": picture.small?.tall, "--small-at": picture.small?.at }');
    expect(rule(".week-card > img")).toMatch(/object-position: var\(--at\);/);
    expect(rule('.week-card[data-state="kept"] > img')).toMatch(/--tall: var\(--kept-tall, 1\);/);
    expect(css).toMatch(/@container \(max-width: 280px\) \{\s*\.week-card\[data-state="kept"\] > img \{ --tall: var\(--small-tall, var\(--kept-tall, 1\)\); object-position: var\(--small-at, var\(--at\)\); \}/);
  });

  it("is a face from the hair to the beard, and a church with its cross, on every card there is", () => {
    for (const [src, face] of Object.entries(FACES)) {
      const picture = all.map(([, p]) => p).find((p) => p.src === src)!;
      for (const state of ["waits", "kept"] as const)
        for (const [w, h] of cards(state)) {
          const small = state === "kept" && w <= 280 ? picture.small : undefined;
          const [X, Y] = (small?.at ?? picture.at).split(" ").map((x) => Number.parseInt(x, 10) / 100);
          const own = state === "kept" ? '.week-card[data-state="kept"] > img' : picture.wide ? ".week-card[data-wide] > img" : ".week-card > img";
          const box = Math.min(h * (w < 440 || picture.wide ? shape(own) : picture.whole), w * share(own));
          const drawn = h * (state === "kept" ? (small?.tall ?? picture.tall ?? 1) : 1);
          const scale = Math.max(box / face.size[0], drawn / face.size[1]);
          const [pw, ph] = [face.size[0] * scale, face.size[1] * scale];
          const top = ((ph - drawn) * Y) / ph;
          const where = `${src}, ${state}, a card of ${w} by ${h}`;
          expect(top, `${where}: the top`).toBeLessThan(face.hair);
          expect(top + h / ph, `${where}: the foot`).toBeGreaterThan(face.beard);
          // The card's close, a round of 34 in its corner, is over no eye.
          if (face.eye) expect(Math.hypot(face.eye[0] * pw - (pw - box) * X - (box - 27), face.eye[1] * ph - (ph - drawn) * Y - 27), `${where}: the close`).toBeGreaterThan(17);
        }
    }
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
