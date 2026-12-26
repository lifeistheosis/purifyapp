// The front page on a phone and on a computer, moving, for his page: the mist going, and the title once through all its
// words. 18 seconds that close on themselves.
//
//   KEEP=<folder> node docs/plans/v2.1/suggestions/notes/15-front-page/film.mjs <port> <out.webp>
//
// From a built website whose own clock stands at the day shown (Monday, January 18, 2027). The movements are held and set
// to each moment by hand, so no picture is late. The phone's words change first and the computer's 0.8 s after, so the
// eye can follow both. With KEEP the raw pictures stay in that folder, and a second run takes them from there.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

import { open } from "../shoot.mjs";
import { Film, changed, cut, encode, mix } from "../webp-film.mjs";

const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const sharp = require("sharp");

const [port, out] = process.argv.slice(2);
const keep = process.env.KEEP;
/** The title's own times (app/globals.css, front-turn): five turns of 3.6 s, and what it rests of each. */
const TURN = 3.6;
const REST = 3;
const WORDS = 5;
const SECONDS = TURN * WORDS;
/** Pictures a second: of the words, and of the mist, which is slow. */
const WORD_RATE = 30;
const MIST_RATE = 15;
/** The mist does not come round in 18 seconds: its last three are laid over the three before its first. */
const OVER = 3 * MIST_RATE;
const MISTS = Math.round(SECONDS * MIST_RATE);
/** Where the mist's own movement is taken from, in seconds. */
const FROM = 4;

const EDGE = 26;
const TOP = 62;
const HIGH = 900;
// `at`: how far into its first rest the title is when the film begins.
const SHOTS = [
  { name: "phone", say: "On a phone", viewport: { width: 390, height: 844 }, deviceScaleFactor: (2 * HIGH) / 844, wide: 416, left: EDGE, round: 42, at: 1.5 },
  { name: "desk", say: "On a computer", viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, wide: 1440, left: EDGE * 2 + 416, round: 14, at: 0.7 },
];
const WIDTH = EDGE * 3 + 416 + 1440;
const HEIGHT = TOP + HIGH + EDGE;

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });

/** The dark ground the two stand on, with a word over each. */
async function board() {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
  const font = readFileSync(new URL("../../../../../../public/invest/fonts/dm-sans-latin.woff2", import.meta.url)).toString("base64");
  await page.setContent(`<style>
    @font-face { font-family: DM; src: url(data:font/woff2;base64,${font}) format("woff2"); font-weight: 100 1000 }
    body { margin: 0; background: #26262a; color: #fff; font: 600 23px/30px DM; letter-spacing: -.01em }
    b { position: absolute; top: 17px; font-weight: 600 }
  </style>${SHOTS.map((s) => `<b style="left:${s.left + 4}px">${s.say}</b>`).join("")}`);
  await page.evaluate(() => document.fonts.ready);
  return sharp(await page.screenshot()).removeAlpha().raw().toBuffer();
}
const ground = await board();

/** A window's corners are round: what is outside them is the ground's. */
async function rounded({ wide, left, round }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${wide}" height="${HIGH}"><rect width="${wide}" height="${HIGH}"/><rect width="${wide}" height="${HIGH}" rx="${round}" fill="#fff"/></svg>`;
  const inside = await sharp(Buffer.from(svg)).grayscale().raw().toBuffer();
  return (picture) => {
    const laid = Buffer.from(picture);
    for (let y = 0; y < HIGH; y++) {
      for (let x = 0; x < wide; x++) {
        const share = inside[y * wide + x];
        if (share === 255) continue;
        for (let c = 0; c < 3; c++) {
          const i = (y * wide + x) * 3 + c;
          laid[i] = (laid[i] * share + ground[((y + TOP) * WIDTH + x + left) * 3 + c] * (255 - share)) / 255 + 0.5;
        }
      }
    }
    return laid;
  };
}

/** The part of a window that is ever different in these pictures. */
function moving(pictures, wide) {
  const parts = pictures.slice(1).map((p) => changed(pictures[0], p, wide, HIGH)).filter(Boolean);
  const x = Math.min(...parts.map((p) => p.x));
  const y = Math.min(...parts.map((p) => p.y));
  return { x, y, w: Math.max(...parts.map((p) => p.x + p.w)) - x, h: Math.max(...parts.map((p) => p.y + p.h)) - y };
}

/** One window's pictures: the first of all, the mist's part of each moment, and the words' part of each change. */
async function shoot(shot) {
  const kept = keep && join(keep, `${shot.name}.json`);
  if (kept && existsSync(kept)) {
    const { mistAt, wordsAt } = JSON.parse(readFileSync(kept, "utf8"));
    const each = (file, size) => {
      const all = readFileSync(join(keep, `${shot.name}-${file}.bin`));
      return Array.from({ length: all.length / size }, (_, k) => all.subarray(k * size, (k + 1) * size));
    };
    return { ...shot, mistAt, wordsAt, first: each("first", shot.wide * HIGH * 3)[0], mist: each("mist", mistAt.w * mistAt.h * 3), words: each("words", wordsAt.w * wordsAt.h * 3) };
  }
  const { viewport, deviceScaleFactor, wide, name } = shot;
  const { page, ctx } = await open(browser, port, { kind: name, path: "/", day: "2027-01-18", time: "09:20" }, { viewport, deviceScaleFactor });
  await page.waitForSelector(".mist-hero-mist[data-on]", { timeout: 20_000 });
  await page.evaluate(() => {
    for (const a of document.getAnimations()) {
      a.pause();
      if (a.animationName === "mist-come") a.currentTime = 1e6;
    }
  });
  const set = (animation, seconds) =>
    page.evaluate(
      ([wanted, ms]) => {
        for (const a of document.getAnimations()) if (a.animationName === wanted) a.currentTime = ms;
        return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      },
      [animation, seconds * 1000],
    );
  const take = async () => sharp(await page.screenshot()).removeAlpha().resize(wide, HIGH, { fit: "fill", kernel: "lanczos3" }).raw().toBuffer();

  // The mist, with the title at rest on its first words.
  await set("front-turn", SECONDS + 1);
  const mists = [];
  for (let i = 0; i < MISTS + OVER; i++) {
    await set("mist-go", FROM + i / MIST_RATE);
    mists.push(await take());
  }
  // The words, with the mist at rest: from the last moment of one rest to the first of the next.
  await set("mist-go", FROM + OVER / MIST_RATE);
  const changes = [];
  for (let turn = 0; turn < WORDS; turn++) {
    for (let j = 1; j <= Math.round((TURN - REST) * WORD_RATE); j++) {
      await set("front-turn", SECONDS + turn * TURN + REST + j / WORD_RATE);
      changes.push(await take());
    }
  }
  await ctx.close();

  const mistAt = moving(mists, wide);
  const wordsAt = moving([mists[OVER], ...changes], wide);
  if (wordsAt.y + wordsAt.h > mistAt.y && wordsAt.y < mistAt.y + mistAt.h) throw new Error(`${name}: the mist goes behind the words`);
  const round = await rounded(shot);
  const mistOf = (i) => cut(round(mists[i]), wide, mistAt);
  const mist = Array.from({ length: MISTS }, (_, k) => {
    const into = k - (MISTS - OVER);
    return into < 0 ? mistOf(OVER + k) : mix(mistOf(OVER + k), mistOf(into), (into + 1) / (OVER + 1));
  });
  const taken = { ...shot, mistAt, wordsAt, first: round(mists[OVER]), mist, words: changes.map((p) => cut(round(p), wide, wordsAt)) };
  if (kept) {
    mkdirSync(keep, { recursive: true });
    writeFileSync(kept, JSON.stringify({ mistAt, wordsAt }));
    for (const [file, all] of Object.entries({ first: [taken.first], mist: taken.mist, words: taken.words })) writeFileSync(join(keep, `${name}-${file}.bin`), Buffer.concat(all));
  }
  return taken;
}

const windows = await Promise.all(SHOTS.map(shoot));
await browser.close();

// All that is sent after the first picture, by the moment it is due: the mist of the two in turns, a change of the words
// half a step after it. So no two are closer than a sixtieth of a second.
const due = [];
windows.forEach((w, second) => {
  w.mist.forEach((raw, k) => {
    if (k || second) due.push({ at: (k + second / 2) / MIST_RATE, raw, part: w.mistAt, quality: 95, left: w.left, what: `${w.name}, mist` });
  });
  const each = w.words.length / WORDS;
  w.words.forEach((raw, i) => {
    const seconds = Math.floor(i / each) * TURN + REST + ((i % each) + 1) / WORD_RATE;
    due.push({ at: ((seconds - w.at + SECONDS) % SECONDS) + 1 / 60, raw, part: w.wordsAt, quality: 92, left: w.left, what: `${w.name}, words` });
  });
});
due.sort((a, b) => a.at - b.at);
const times = [0, ...due.map((d) => Math.round(d.at * 1000)), SECONDS * 1000];

const whole = Buffer.from(ground);
for (const w of windows) for (let y = 0; y < HIGH; y++) w.first.copy(whole, ((y + TOP) * WIDTH + w.left) * 3, y * w.wide * 3, (y + 1) * w.wide * 3);
const film = new Film(WIDTH, HEIGHT);
film.add(await encode(whole, WIDTH, HEIGHT, 90, 6), { x: 0, y: 0, w: WIDTH, h: HEIGHT }, times[1]);
const size = {};
let shortest = Infinity;
for (let i = 0; i < due.length; i += 8) {
  const some = due.slice(i, i + 8);
  const pictures = await Promise.all(some.map((d) => encode(d.raw, d.part.w, d.part.h, d.quality)));
  pictures.forEach((picture, j) => {
    const { part, left, what } = some[j];
    const lasts = times[i + j + 2] - times[i + j + 1];
    shortest = Math.min(shortest, lasts);
    size[what] = (size[what] ?? 0) + picture.length / 1e6;
    film.add(picture, { ...part, x: left + part.x, y: TOP + part.y }, lasts);
  });
}
const bytes = film.save(out);
console.log(`${out}: ${WIDTH} by ${HEIGHT}, ${SECONDS} s, ${due.length + 1} pictures, the shortest ${shortest} ms, ${(bytes / 1e6).toFixed(2)} MB`);
console.log(Object.entries(size).map(([what, mb]) => `  ${what}: ${mb.toFixed(2)} MB`).join("\n"));
