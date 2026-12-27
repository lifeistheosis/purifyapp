#!/usr/bin/env node
// The gift's box as it opens, and the email with the new box at its head: the moving picture of the ask, its stills,
// and the mockup check on them (README.md beside this file). The taps are walk.mjs's.
//
//   git apply docs/plans/v2.1/gift-email/draft.patch && git apply docs/plans/v2.1/gift-box/draft.patch
//   node scripts/gate/export.mjs --platform android --allow-dirty                 (APP=<folder> when its out/ is elsewhere)
//   node docs/plans/v2.1/gift-box/draw.mjs film | pictures [names, by commas] | check [names, by commas]
//
// Every frame is the built app's own: its timers are held and its movements are set to each moment, so a slow machine
// drops nothing. FRAMES=<folder> keeps each frame of the film whole, to look at. A check that fails makes this fail.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { appCode, openLetter } from "../gift-email/letters.mjs";
import { GIFTS, HERE, ROOT, browser, button, failed, lastDay, opened, phase, printed, sharp, waiting } from "./app.mjs";
import { moving } from "./moving.mjs";

process.env.NEXT_PUBLIC_SITE_URL = "https://purifyapp.net";
const { checkMock, printMockCheck, PALETTES, LOOKS } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);
const { giftGivenEmail } = appCode(ROOT)("lib/email/giftGiven.ts");
const [what = "check", names] = process.argv.slice(2);
const TO = process.env.TO ?? HERE;
const FRAMES = process.env.FRAMES;

/** The email, as a phone or a computer shows it. */
async function email({ width = 390, height = 844, gift = GIFTS.ours, scale = 2 } = {}) {
  const { ctx, page } = await openLetter(browser, ROOT, giftGivenEmail({ tier: gift.tier, days: gift.days, endsAt: new Date(lastDay(gift)), message: gift.message ?? undefined }).html, { width, height, scale });
  await page.waitForTimeout(150);
  const png = await page.screenshot();
  await ctx.close();
  return png;
}

// ── The film ────────────────────────────────────────────────────────────
/** From the tap to the lid, and the lid's own way (lib/gifts/opening.ts). */
const { UNTIE_MS, LIFT_MS } = appCode(ROOT)("lib/gifts/opening.ts");
/** The box's own movements, set to one moment. What an earlier part of the film finished stays finished. */
const seek = (page, t) =>
  page.evaluate((t) => {
    window.__over ??= new WeakSet();
    for (const a of document.getAnimations()) {
      if (!a.effect?.target?.closest?.(".giftbox") || window.__over.has(a)) continue;
      a.pause();
      a.currentTime = t;
    }
  }, t);
const over = (page) =>
  page.evaluate(() => {
    for (const a of document.getAnimations()) {
      if (!a.effect?.target?.closest?.(".giftbox")) continue;
      window.__over.add(a);
      a.finish();
    }
  });
const times = (from, to, step) => Array.from({ length: Math.ceil((to - from) / step) }, (_, i) => from + i * step);

/** The box opened, moment by moment: `take(name, t)` at each of `at`'s moments. `under` is a picture laid under it. */
async function film({ under, at, take, ...how }) {
  const o = await waiting(how);
  const { page } = o;
  // The clock is held: from here only this file moves time.
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1500));
  if (under)
    await page.evaluate(async (src) => {
      const i = Object.assign(new Image(), { src });
      i.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:99";
      document.body.append(i);
      await i.decode();
    }, `data:image/png;base64,${under.toString("base64")}`);
  const all = async (name, moments, from = 0) => {
    for (const t of moments) {
      await seek(page, t - from);
      await take(name, t, () => page.screenshot());
    }
  };
  await all("in", at.in ?? []);
  await seek(page, 5000);
  await over(page);
  await take("closed", 0, () => page.screenshot());
  const b = await button(page).boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  if (at.press) {
    await page.mouse.down();
    await all("press", at.press);
    await seek(page, 90);
  } else await page.mouse.down();
  await page.mouse.up();
  await phase(page, "untied");
  await all("open", at.open.filter((t) => t < UNTIE_MS));
  await seek(page, 5000);
  await over(page);
  await page.waitForTimeout(200);
  await page.clock.runFor(UNTIE_MS + 1);
  await phase(page, "lifting");
  await all("open", at.open.filter((t) => t >= UNTIE_MS && t < UNTIE_MS + LIFT_MS), UNTIE_MS);
  await seek(page, 5000);
  await over(page);
  await phase(page, "open");
  await page.waitForTimeout(200);
  await take("rest", UNTIE_MS + LIFT_MS, () => page.screenshot());
  if (o.page.faults.length) throw new Error(o.page.faults.join("\n"));
  await o.ctx.close();
}

/** A picture going into the night, or coming out of it: `o` of it is there. */
const NIGHT = [16, 16, 19];
const faded = (png, o) => sharp(png).removeAlpha().linear([o, o, o], NIGHT.map((n) => n * (1 - o))).png().toBuffer();

/** The email; the box, tied; opened; the card at rest; and again. */
async function filmed(fps = 30) {
  const step = 1000 / fps;
  // How long each stands. What moves is one step long.
  const STANDS = { email: 1600, closed: 1000, rest: 3600 };
  const frames = [];
  const letter = await email();
  const night = await faded(letter, 0);
  const go = times(step, 200, step).map((t) => 1 - t / 200);
  frames.push([letter, STANDS.email]);
  for (const o of go) frames.push([await faded(letter, o), step]);
  let rest;
  await film({
    under: night,
    at: { in: times(0, 480, step), press: times(step, 110, step), open: times(0, UNTIE_MS + LIFT_MS, step) },
    take: async (name, t, shot) => {
      const png = await shot();
      frames.push([png, STANDS[name] ?? step]);
      if (name === "rest") rest = png;
    },
  });
  for (const o of go) frames.push([await faded(rest, o), step]);
  for (const o of [0, ...go.toReversed()]) frames.push([await faded(letter, o), step]);
  if (FRAMES) frames.forEach(([png], i) => fs.writeFileSync(path.join(FRAMES, `${String(i).padStart(3, "0")}.png`), png));
  const made = await moving(sharp, frames, path.join(TO, "opening.webp"));
  console.log(`  opening.webp  ${made.width} by ${made.height}, ${made.frames} frames, ${made.seconds.toFixed(1)} s, ${Math.round(made.bytes / 1024)} KB`);
}

// ── The stills ──────────────────────────────────────────────────────────
const TALL = 844;
/** Its stills at these moments from the tap, and at rest. */
async function moments(how, open) {
  const got = {};
  await film({ ...how, at: { open }, take: async (name, t, shot) => (got[name === "open" ? t : name] = await shot()) });
  return got;
}
const still = async (made, how, act) => {
  const { ctx, page } = await made(how);
  await page.waitForTimeout(700);
  if (act) await act(page);
  const png = await page.screenshot();
  await ctx.close();
  return png;
};
const FACE = `@font-face{font-family:DM;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, "public/invest/fonts/dm-sans-latin.woff2")).toString("base64")}) format("woff2");font-weight:100 1000}`;
/** Side by side, a short name over each, all of one height. */
async function sideBySide(cells, { scale = 2, high = TALL } = {}) {
  const page = await browser.newPage({ viewport: { width: 1600, height: high + 140 }, deviceScaleFactor: scale });
  await page.setContent(`<style>${FACE}
*{margin:0;box-sizing:border-box}
body{background:#2a2a2e;font-family:DM;color:#fff;display:inline-flex;gap:30px;padding:34px 34px 38px}
figcaption{font-size:21px;font-weight:600;letter-spacing:-.01em;margin:0 4px 16px;white-space:nowrap}
img{display:block;height:${high}px;border-radius:30px;box-shadow:0 0 0 1px rgb(255 255 255/.12)}
</style>${cells.map(([name, png]) => `<figure><figcaption>${name}</figcaption><img src="data:image/png;base64,${png.toString("base64")}"></figure>`).join("")}`);
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  const png = await page.locator("body").screenshot();
  await page.close();
  return png;
}
/** As a PNG: a JPEG takes a dark grey a step off, and the same card looked green in one still and violet in the next. */
async function keep(name, png) {
  const made = await sharp(png).removeAlpha().png({ compressionLevel: 9, adaptiveFiltering: true }).toFile(path.join(TO, `${name}.png`));
  console.log(`  ${name}.png  ${made.width} by ${made.height}, ${Math.round(made.size / 1024)} KB`);
}
const PICTURES = {
  /** The opening, moment by moment. */
  async strip() {
    const g = await moments({}, [200, 500, 860, 980, 1110]);
    await keep("strip", await sideBySide([["1. It comes, tied", g.closed], ["2. The bow is pulled", g[200]], ["3. The cord leaves", g[500]], ["4. The lid lifts", g[860]], ["5. You lean over it", g[980]], ["6. The card comes up", g[1110]], ["7. It is theirs", g.rest]]));
  },
  /** Whoever gives it, whatever they write. */
  async gifts() {
    const [plain, friend, pro, long, slow, no] = await Promise.all([
      still(opened, { gift: GIFTS.plain }),
      still(waiting, { gift: GIFTS.friend }),
      still(opened, { gift: GIFTS.pro }),
      still(opened, { gift: GIFTS.long }),
      still(waiting, { claim: { after: 60_000, ok: true } }, async (p) => { await button(p).tap(); await p.waitForTimeout(1500); }),
      still(failed),
    ]);
    await keep("gifts", await sideBySide([["Ours, with no line", plain], ["One a friend gave", friend], ["Pro", pro], ["The longest line", long], ["A slow network", slow], ["It did not open", no]]));
  },
  /** On a computer and a tablet. */
  async computer() {
    const [tied, open] = await Promise.all([still(waiting, { width: 1280, height: TALL, touch: false, scale: 1.5 }), still(opened, { width: 1280, height: TALL, touch: false, scale: 1.5 })]);
    await keep("computer", await sideBySide([["On a computer", tied], ["Opened", open]], { scale: 1.5 }));
  },
  /** German, Georgian and Arabic, on a small, a middling and a large phone. */
  async languages() {
    const cells = await Promise.all(
      [["de", 320, "German, 320 wide"], ["ka", 360, "Georgian, 360 wide"], ["ar", 412, "Arabic, 412 wide"]].map(async ([lang, width, name]) => {
        const how = { gift: GIFTS[lang], lang, width };
        return [[name, await still(waiting, how)], ["Opened", await still(opened, how)]];
      }),
    );
    await keep("languages", await sideBySide(cells.flat()));
  },
  /** The email, on a tall phone and on a computer, as far as its foot's own lines. */
  async email() {
    const high = 800;
    const [phone, desk] = await Promise.all([email({ width: 412, height: high }), email({ width: 800, height: high })]);
    await keep("email", await sideBySide([["The email, on a phone", phone], ["On a computer", desk]], { high }));
  },
};

// ── The mockup check ────────────────────────────────────────────────────
/** Everything it can show: [what, how]. Every palette and look, and Arabic's own way round, are in each. */
const CHECKS = {
  "tied-320": [waiting, { width: 320, height: 640 }],
  "tied-390": [waiting, {}],
  "tied-1032": [waiting, { width: 1032, height: 800, touch: false }],
  "open-320": [opened, { width: 320, height: 640 }],
  "open-360": [opened, { width: 360, height: 780, gift: GIFTS.plain }],
  "open-390": [opened, {}],
  "open-412": [opened, { width: 412, height: 915, gift: GIFTS.friend }],
  "open-800": [opened, { width: 800, height: 1024 }],
  "open-1032": [opened, { width: 1032, height: 800, touch: false }],
  "open-1440": [opened, { width: 1440, height: 900, touch: false, gift: GIFTS.pro }],
  "open-long": [opened, { width: 360, height: 780, gift: GIFTS.long }],
  "open-side": [opened, { width: 844, height: 390 }],
  "german-320": [opened, { width: 320, height: 640, lang: "de", gift: GIFTS.de }],
  "georgian-320": [opened, { width: 320, height: 640, lang: "ka", gift: GIFTS.ka }],
  "arabic-320": [opened, { width: 320, height: 640, lang: "ar", gift: GIFTS.ar }],
  "arabic-412": [opened, { width: 412, height: 915, lang: "ar", gift: GIFTS.ar }],
  "failed-320": [failed, { width: 320, height: 568, lang: "de", gift: GIFTS.de }],
  // The phone's own larger letters, and a name with nowhere to part.
  "large-tied": [failed, { width: 320, height: 568, lang: "de", gift: GIFTS.de, letters: 150 }],
  "large-320": [opened, { width: 320, height: 640, lang: "ka", gift: GIFTS.ka, letters: 150 }],
  "large-412": [opened, { width: 412, height: 915, lang: "pt", letters: 200 }],
  "name-320": [opened, { width: 320, height: 640, gift: GIFTS.name }],
  "name-tied": [waiting, { width: 320, height: 640, gift: GIFTS.name, letters: 150 }],
  // The printed card's own page, which has the box's button and letters.
  "printed-320": [printed, { width: 320, height: 640, lang: "de" }],
  "printed-390": [printed, {}],
  "printed-1032": [printed, { width: 1032, height: 800, touch: false }],
  "printed-arabic": [printed, { lang: "ar", gift: { ...GIFTS.ar, from_name: "Maria" } }],
};
let ok = true;
const no = (name, words) => {
  ok = false;
  console.log(`  NO   ${name}: ${words}`);
};
/** Anything drawn past the edge of the box it stands in, cut by the window's sides, or under the button. */
const past = (page) =>
  page.evaluate(() => {
    const out = [];
    const card = document.querySelector(".giftbox-card");
    const c = card.getBoundingClientRect();
    const ink = (e) => {
      const r = document.createRange();
      r.selectNodeContents(e);
      return [...r.getClientRects()].filter((b) => b.width);
    };
    if (document.querySelector(".giftbox").dataset.phase === "open")
      for (const p of card.querySelectorAll("p")) {
        if (ink(p).some((b) => b.left < c.left + 8 || b.right > c.right - 8 || b.top < c.top + 8 || b.bottom > c.bottom - 8)) out.push(`"${p.innerText.slice(0, 24)}" past the card`);
      }
    else {
      const button = document.querySelector(".giftbox-foot button").getBoundingClientRect();
      for (const e of document.querySelectorAll('.giftbox h2, .giftbox [role="alert"]'))
        if (ink(e).some((b) => b.left < 8 || b.right > innerWidth - 8 || b.bottom > button.top - 4)) out.push(`"${e.innerText.slice(0, 24)}" past the window or on the button`);
    }
    for (const e of document.querySelectorAll(".giftbox h2, .giftbox button, .giftbox-side")) {
      const b = e.getBoundingClientRect();
      if (b.width && (b.left < -0.5 || b.right > innerWidth + 0.5)) out.push(`${e.className || e.tagName} past the window`);
    }
    if (document.querySelector(".giftbox").scrollWidth > innerWidth) out.push("it slides sideways");
    return [...new Set(out)];
  });
async function check(name) {
  const [made, how] = CHECKS[name];
  const { ctx, page } = await made({ scale: 1, ...how });
  await page.waitForTimeout(700);
  const box = made !== printed;
  for (const p of box ? await past(page) : []) no(name, p);
  const held = await checkMock(page, box ? ".giftbox" : ".gift-page", { pixels: true, palettes: [...PALETTES, ...LOOKS] });
  // Closed, the card's words are under the lid, where no one reads them.
  if (box && made !== opened) held.unmeasured = held.unmeasured.filter((u) => !/a picture is drawn across it/.test(u));
  if (!printMockCheck(held, name)) ok = false;
  for (const f of page.faults) no(name, f);
  await ctx.close();
}

try {
  if (what === "film") await filmed();
  else {
    const list = names ? names.split(",") : Object.keys(what === "pictures" ? PICTURES : CHECKS);
    const queue = [...list];
    const one = (n) => (what === "pictures" ? PICTURES[n]() : check(n));
    await Promise.all(Array.from({ length: what === "pictures" ? 2 : 3 }, async () => { while (queue.length) { const n = queue.shift(); await one(n).catch((e) => no(n, String(e).slice(0, 400))); } }));
    if (what === "check") console.log(ok ? "\nEvery check passed." : "\nA check failed: the drawing is not shown.");
  }
} finally {
  await browser.close();
}
process.exit(ok ? 0 : 1);
