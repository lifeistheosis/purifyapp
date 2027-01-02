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
  // Where each stands in its picture, in shares of its width and its height: the hair, the foot of the beard, the face
  // from side to side (between the ears), and the eyes. Seen by eye.
  const FACES = {
    "/icons/prayer/christ-pantocrator.v3.jpg": { size: [749, 1463], hair: 0.06, beard: 0.41, sides: [0.34, 0.62], eyes: [[0.42, 0.25], [0.52, 0.25]] },
    "/saints/icons/gregory-palamas.v3.jpg": { size: [450, 600], hair: 0.12, beard: 0.58, sides: [0.41, 0.6], eyes: [[0.46, 0.29], [0.56, 0.29]] },
    "/saints/icons/mary-of-egypt.v3.jpg": { size: [450, 600], hair: 0.1, beard: 0.41, sides: [0.45, 0.63], eyes: [[0.56, 0.24]] },
    "/covers/john.v1.jpg": { size: [1024, 1024], hair: 0.06, beard: 0.53, sides: [0.65, 0.84], eyes: [[0.735, 0.248], [0.805, 0.286]] },
    "/covers/david.v1.jpg": { size: [1024, 1024], hair: 0.15, beard: 0.42, sides: [0.48, 0.63], eyes: [[0.52, 0.24], [0.6, 0.24]] },
    // The church, from the top of its cross to its step.
    "/art/parish.v2.webp": { size: [1024, 765], hair: 0.15, beard: 0.83, sides: null, eyes: [] },
  } as const;
  // How low and how tall a card is from this width up, over the 21 languages: the words of some take a line more, or two
  // (docs/plans/update-notes/fixes/walks/weekall.mjs). 203 is the card on a page of 260. A day's own page ends with the
  // kept card and its way back, a line taller and with no close.
  const HEIGHTS = {
    waits: [[203, 172, 273], [221, 172, 247], [248, 172, 222], [341, 172, 202], [386, 172, 176], [901, 200, 200]],
    kept: [[203, 138, 225], [242, 138, 204], [263, 124, 204], [275, 124, 179], [317, 124, 159], [480, 124, 133], [612, 124, 124], [901, 148, 148]],
    end: [[203, 202, 293], [206, 177, 293], [242, 177, 268], [263, 152, 268], [275, 152, 242], [308, 152, 222], [353, 152, 197], [480, 152, 172], [612, 152, 152]],
  } as const;
  // Arabic and Urdu say the same in fewer lines.
  const HEIGHTS_RTL = {
    waits: [[203, 172, 202], [257, 172, 176], [398, 172, 172], [901, 200, 200]],
    kept: [[203, 138, 159], [263, 124, 159], [335, 124, 138], [371, 124, 124], [901, 148, 148]],
    end: [[203, 202, 222], [206, 177, 222], [257, 177, 197], [263, 152, 197], [335, 152, 177], [371, 152, 152]],
  } as const;
  const WIDTHS = [203, 210, 221, 232, 243, 256, 263, 277, 280, 281, 290, 300, 303, 318, 330, 333, 348, 374, 377, 391, 400, 439, 440, 500, 552, 612, 640, 760, 900, 941, 1172, 1900];
  const cards = (place: keyof typeof HEIGHTS, rtl: boolean) =>
    WIDTHS.flatMap((w) => {
      const [, low, tall] = [...(rtl ? HEIGHTS_RTL : HEIGHTS)[place]].reverse().find(([from]) => w >= from)!;
      return [...new Set([low, Math.round((low + tall) / 2), tall])].map((h) => [w, h] as const);
    });
  // How much of the picture is seen so far in from the side that fades: half of it at 24%, all of it at 46%.
  const light = (x: number, fade: number) => {
    const at = x / fade;
    return at <= 0 ? 0 : at < 0.24 ? (at / 0.24) * 0.55 : at < 0.46 ? 0.55 + ((at - 0.24) / 0.22) * 0.45 : 1;
  };

  it("has a box that follows from the card's height", () => {
    expect(rule(".week-card > img")).toMatch(/width: auto;[^}]*height: max\(100%, min\(100% \* var\(--tall, 1\), var\(--most\) \* var\(--room\)\)\);[^}]*aspect-ratio: calc\(var\(--shape\) \/ var\(--tall, 1\)\);/);
    expect(css).toMatch(/@container \(min-width: 440px\) \{\s*\.week-card:not\(\[data-wide\]\) > img \{\s*--shape: var\(--whole\);/);
    // And nothing gives it a width of its own on a computer.
    expect(css).not.toMatch(/\[data-week-slot\] \.week-card[^{]*> img \{/);
    expect(read("components/onboarding/WeekCard.tsx")).toContain('style={{ "--at": picture.at, "--whole": picture.whole, "--kept-tall": picture.tall, "--small-tall": picture.small?.tall, "--small-at": picture.small?.at, "--rtl-at": picture.rtl?.at, "--rtl-fade": picture.rtl?.fade }');
    expect(rule(".week-card > img")).toMatch(/--held: var\(--at\);\s*object-position: var\(--held\);/);
    expect(rule(".week-card > img")).toMatch(/[^-]mask-image: linear-gradient\(var\(--melt\), transparent, rgb\(0 0 0 \/ 0\.55\) calc\(24% \* var\(--fade, 1\)\), #000 calc\(46% \* var\(--fade, 1\)\)\);/);
    expect(css).toMatch(/\[dir="rtl"\] \.week-card > img \{ --fade: var\(--rtl-fade, 1\); object-position: var\(--rtl-at, var\(--held\)\); \}/);
    expect(rule('.week-card[data-state="kept"] > img')).toMatch(/--tall: var\(--kept-tall, 1\);/);
    expect(css).toMatch(/@container \(max-width: 280px\) \{\s*\.week-card > img,\s*\.week-card\[data-state="kept"\] > img \{ --tall: var\(--small-tall, 1\); --most: [\d.]+; --held: var\(--small-at, var\(--at\)\); \}/);
  });

  it("is a face whole and in the light, its eyes clear of the close, and a church with its cross, on every card there is", () => {
    const most = { wide: num(".week-card > img", /--most: ([\d.]+);/), small: Number(/@container \(max-width: 280px\)[^}]*--most: ([\d.]+);/.exec(css)?.[1]) };
    const wrong: string[] = [];
    for (const [src, face] of Object.entries(FACES)) {
      const picture = all.map(([, p]) => p).find((p) => p.src === src)!;
      for (const place of ["waits", "kept", "end"] as const)
        for (const rtl of [false, true])
          for (const [w, h] of cards(place, rtl)) {
            const small = w <= 280;
            const own = place !== "waits" ? '.week-card[data-state="kept"] > img' : picture.wide ? ".week-card[data-wide] > img" : ".week-card > img";
            const room = w * num(own, /--room: (\d+)cqw;/) * 0.01 || w * 0.5;
            const tall = small ? (picture.small?.tall ?? 1) : place === "waits" ? 1 : (picture.tall ?? 1);
            const at = (rtl && picture.rtl?.at) || (small && picture.small?.at) || picture.at;
            const [X, Y] = at.split(" ").map((x) => Number.parseInt(x, 10) / 100);
            const drawn = Math.max(h, Math.min(h * tall, (small ? most.small : most.wide) * room));
            const box = Math.min((drawn * (w < 440 || picture.wide ? shape(own) : picture.whole)) / tall, w * share(own));
            const scale = Math.max(box / face.size[0], drawn / face.size[1]);
            const [pw, ph] = [face.size[0] * scale, face.size[1] * scale];
            const left = (pw - box) * X;
            const top = (ph - drawn) * Y;
            const say = (what: string) => wrong.push(`${src}, ${place}${rtl ? ", from the right" : ""}, a card of ${w} by ${h}: ${what}`);
            if (top > face.hair * ph) say("the hair is cut");
            if (top + h < face.beard * ph) say("the beard is cut");
            if (!face.sides) continue;
            // How far in from the side that fades a point of the picture stands, as a share of the box.
            const seen = (x: number) => (rtl ? left + box - x * pw : x * pw - left) / box;
            const fade = (rtl && picture.rtl?.fade) || 1;
            for (const x of face.sides) if (seen(x) > 1 || light(seen(x), fade) < 0.5) say("the face is cut, or in the dark");
            for (const [x] of face.eyes) if (light(seen(x), fade) < 0.7) say("an eye is in the dark");
            // The card's close, a round of 34 in its corner, is over no eye.
            if (place !== "end")
              for (const [x, y] of face.eyes) if (Math.hypot(x * pw - left - (rtl ? 27 : box - 27), y * ph - top - 27) < 17) say("the close is over an eye");
          }
    }
    expect(wrong).toEqual([]);
  });
});

describe("the name on a first week's card", () => {
  const css = read("app/globals.css");
  // The room a name has on a card of this width, and the size it is drawn at there (.week-card-title).
  const room = (card: number, wide = true) => (wide ? 0.62 : 0.56) * card - 20;
  const size = (title: string, card: number, wide = true, letters = 1) => letters * Math.min(22, room(card, wide) / longestWord(title) / letters);

  it("is 22px on his phone, and for nearly every name on the narrowest one", () => {
    expect(css).toContain(".week-card-title { width: calc(var(--name-to) - 20px); font-size: min(22px, calc((var(--name-to) - 20px) / var(--longest, 1) / var(--letters, 1)));");
    expect(size("The Excommunications of 1054", 391)).toBe(22);
    for (const title of ["The Jesus Prayer", "First Council of Nicaea", "St. Leo the Great", "Your first Liturgy"]) expect(size(title, 316, false), title).toBe(22);
  });

  it("is smaller only as far as its longest word asks, so no word is cut in two", () => {
    // Measured in the browser at 22px: 195.6, 214.7, 205.6 and 252.3 wide (docs/plans/update-notes/fixes/walks/words.mjs).
    for (const [title, wide] of [["The Excommunications of 1054", 195.6], ["Das Johannesevangelium", 214.7], ["Священномученик Игнатий Антиохийский", 205.6], ["რას სწამთ მართლმადიდებლებს", 252.3]] as const)
      for (const card of [276, 316, 350, 391])
        for (const drawing of [true, false]) expect((wide * size(title, card, drawing)) / 22, `${title} at ${card}`).toBeLessThanOrEqual(room(card, drawing));
  });

  // In em, measured in the browser at 24px over every name a card can have: the word of each script that came nearest to its
  // room (docs/plans/update-notes/fixes/walks/word-widths.mjs). "Commencez" had less than it needs until 2.1.
  it("gives a word of any script the room it needs, and not a third more", () => {
    for (const [word, em] of [["Commencez", 5.875], ["Comece", 3.923], ["excomunhões", 6.528], ["Изопштења", 5.824], ["Преподобная", 6.63], ["αποξένωση", 5.42], ["მართლმადიდებლებს", 11.47], ["مقدس", 2.942], ["आजको", 2.895]] as const) {
      expect(longestWord(word), word).toBeGreaterThanOrEqual(em);
      expect(longestWord(word), word).toBeLessThan(em * 1.33);
    }
  });

  // The gate's find 7 of build 123: the phone's largest letters came on top of a size that filled the card already, and
  // "Das Johannesevangelium" and "Священномученик" were cut inside a word.
  it("holds its longest word whole when the phone makes the letters larger, and grows with them where there is room", () => {
    for (const letters of [1.15, 1.3, 1.5, 2])
      for (const [title, wide] of [["Das Johannesevangelium", 214.7], ["Священномученик Игнатий Антиохийский", 205.6]] as const)
        for (const card of [276, 316, 350, 391])
          for (const drawing of [true, false]) expect((wide * size(title, card, drawing, letters)) / 22, `${title} at ${card}, letters ${letters}`).toBeLessThanOrEqual(room(card, drawing));
    expect(size("Your first Liturgy", 391, true, 1.3)).toBeCloseTo(28.6);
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
