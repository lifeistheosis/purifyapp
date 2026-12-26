#!/usr/bin/env node
// The pictures of 2.1's release email and of its story cards, taken from the app and never drawn.
//
//   node docs/plans/v2.1/email-pictures/shots.mjs <export> [raw-dir] [screen ...]
//
// <export> is 2.1's Android export (`node scripts/gate/export.mjs --platform android` leaves it in out/). Take them again
// from the export the store builds are cut from: one command, about 20 seconds, and the email and the cards show what
// readers get. What each picture shows and why: README.md beside this.
//
// The way of 2.0's (docs/plans/v2.0/email-pictures/shots.mjs): the phone's shell, 412 by 846, a reader with no Plus, Dark,
// on 2.1's own day, January 1, 2027, in New York, and what a reader's finger would do. Each whole screen is kept in
// [raw-dir] at three times its size. cuts.json says which part of it goes where: `email` to
// public/whats-new/2.1/email-<id>.jpg, 720 wide; `card` to docs/brand/kit/cards/2.1/<id>.jpg, the card's upright plate
// (4:5), 936 by 1170. The invitation is the file the app itself makes for a friend, whole. Nothing is drawn over a screen.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const OUT = path.resolve(process.argv[2] ?? path.join(ROOT, "out"));
const RAW = path.resolve(process.argv[3] ?? path.join(HERE, ".raw"));
const ONLY = process.argv.slice(4);
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const { NATIVE_UA, serveLikeTheShell, go } = await import(pathToFileURL(path.join(ROOT, "scripts/lib/shell-server.mjs")).href);

if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error(`no native export in ${OUT}`);
fs.mkdirSync(RAW, { recursive: true });

const DAY = "2027-01-01T09:30:00-05:00";
const ZONE = "America/New_York";
const VIEW = [412, 846];
const SCALE = 3;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// A reader past the welcome, with the tours taken.
const READER = {
  "purify:onboarded": "99",
  "purify:whatsNewSeen": "99",
  "purify:tour": JSON.stringify({ "2.0": "finished", "2.1": "finished" }),
};

async function tap(page, locator) {
  const loc = locator.first();
  await loc.waitFor({ state: "visible" });
  await loc.scrollIntoViewIfNeeded();
  const box = await loc.boundingBox();
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}
/** The page moved so that what reads `words` stands `at` pixels from the top; `row` moves by its whole row. */
async function place(page, words, at, row = "") {
  const ok = await page.evaluate(
    ([w, y, up]) => {
      const el = [...document.querySelectorAll("h1,h2,h3,h4,p,span")].find((e) => e.textContent.trim() === w);
      const at = el && up ? el.closest(up) : el;
      if (at) window.scrollBy({ top: at.getBoundingClientRect().top - y, behavior: "instant" });
      return Boolean(at);
    },
    [words, at, row],
  );
  if (!ok) throw new Error(`no "${words}" on this page`);
  await wait(900);
}

const SCREENS = [
  {
    // Settings, The calendar, Your Church: every Church by its own name in the order of the alphabet, none chosen.
    id: "church",
    route: "/settings/calendar/",
    async prepare(page) {
      await tap(page, page.locator("[data-church-choose]"));
      await wait(1500);
    },
  },
  {
    // Find a parish, Come with me on Sunday, Share: the picture a friend receives, as the app makes it (4:5).
    id: "invitation",
    route: "/parishes/",
    async file(page) {
      await tap(page, page.getByText("Come with me on Sunday", { exact: true }));
      await wait(2000);
      await tap(page, page.getByText("Size", { exact: true }));
      await wait(500);
      await tap(page, page.getByText("Post"));
      await wait(900);
      await tap(page, page.getByText("Share", { exact: true }).last());
      await page.waitForFunction(() => window.shared?.length > 0);
      return Buffer.from(await page.evaluate(() => window.shared[0]), "base64");
    },
  },
  {
    // The prayer rope, twelve knots prayed.
    id: "rope",
    route: "/prayers/prayer-rope/",
    async prepare(page) {
      for (let i = 0; i < 12; i++) {
        await page.touchscreen.tap(120, 430);
        await wait(460);
      }
      await wait(900);
    },
  },
  {
    // The morning prayers with Modern chosen in Settings, Prayers: O Heavenly King.
    id: "english",
    route: "/prayers/morning/",
    state: { "purify:prayers.english": "modern" },
    prepare: (page) => place(page, "O Heavenly King", 118),
  },
  {
    // The Saints, their New group, from the Prophet Moses on. Every icon in view is held in Sinai, Russia or Istanbul:
    // none on the heritage list, and St James above them, whose icon's keeper is not on record, stays out of the cut.
    id: "saints",
    route: "/saints/",
    async prepare(page) {
      await tap(page, page.locator('button:has-text("New"):has-text("30")'));
      await wait(1200);
      await place(page, "The Prophet Moses", 62, "a,li,button");
    },
  },
  // The Calendar, its month.
  { id: "calendar", route: "/calendar/" },
];

function phone() {
  window.androidBridge = { postMessage() {} };
  window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
  // The phone's own share sheet: what the app hands it is kept.
  window.shared = [];
  navigator.canShare = () => true;
  navigator.share = async (what) => {
    for (const file of what.files ?? []) {
      const bytes = new Uint8Array(await file.arrayBuffer());
      let text = "";
      for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
      window.shared.push(btoa(text));
    }
  };
}

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
const failed = [];
async function shoot(s) {
  const ctx = await browser.newContext({
    viewport: { width: VIEW[0], height: VIEW[1] },
    deviceScaleFactor: SCALE,
    colorScheme: "dark",
    isMobile: true,
    hasTouch: true,
    userAgent: NATIVE_UA,
    locale: "en-US",
    timezoneId: ZONE,
  });
  ctx.setDefaultTimeout(12000);
  await ctx.addInitScript(
    (values) => {
      for (const [k, v] of Object.entries(values)) if (localStorage.getItem(k) == null) localStorage.setItem(k, v);
    },
    { ...READER, ...(s.state || {}) },
  );
  await ctx.addInitScript(phone);
  await serveLikeTheShell(ctx, OUT, {});
  await ctx.route(/^https:\/\/purifyapp\.net\/.*\.(avif|jpe?g|png|webp)(\?.*)?$/, (route) => route.continue());
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date(DAY) });
  try {
    await go(page, s.route);
    await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
    await wait(1200);
    const to = path.join(RAW, `${s.id}.png`);
    if (s.file) fs.writeFileSync(to, await s.file(page));
    else {
      if (s.prepare) await s.prepare(page);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForLoadState("networkidle", { timeout: 5000 }).catch(() => {});
      await wait(800);
      await page.screenshot({ path: to, type: "png" });
    }
    console.log(`${s.id}: taken`);
  } catch (e) {
    failed.push(s.id);
    console.log(`${s.id}: FAILED, ${String(e.message).split("\n")[0].slice(0, 200)}`);
  }
  await ctx.close();
}
const queue = SCREENS.filter((s) => !ONLY.length || ONLY.includes(s.id));
await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) await shoot(queue.shift()); }));
await browser.close();
if (failed.length) process.exit(1);

// The cuts, in the screen's own CSS pixels: [left, top, width, height], or "whole" for the invitation's own file.
const cuts = JSON.parse(fs.readFileSync(path.join(HERE, "cuts.json"), "utf8"));
const record = {};
async function cut(id, at, file, size, quality) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  let from = sharp(path.join(RAW, `${id}.png`));
  if (at !== "whole") {
    const [left, top, width, height] = at.map((n) => Math.round(n * SCALE));
    from = from.extract({ left, top, width, height });
  }
  await from.resize(size).jpeg({ quality, mozjpeg: true }).toFile(file);
  const m = await sharp(file).metadata();
  return { cut: at, file: path.relative(ROOT, file), width: m.width, height: m.height, bytes: fs.statSync(file).size };
}
for (const [id, where] of Object.entries(cuts)) {
  if (ONLY.length && !ONLY.includes(id)) continue;
  record[id] = { email: await cut(id, where.email, path.join(ROOT, `public/whats-new/2.1/email-${id}.jpg`), { width: 720 }, 82) };
  // No `card`: no story card shows this screen.
  if (where.card) record[id].card = await cut(id, where.card, path.join(ROOT, `docs/brand/kit/cards/2.1/${id}.jpg`), { width: 936, height: 1170 }, 88);
  for (const [to, r] of Object.entries(record[id])) console.log(`${id} ${to}: ${r.width}x${r.height}, ${r.bytes} bytes`);
}

// The release's own picture (docs/plans/v2.1/banner-2.1/README.md, his yes of 2026-12-18: "Use the mist church"), from the
// original: the letter's head at 16:9, and the cover card's wide plate.
if (!ONLY.length) {
  const mist = path.join(ROOT, "docs/brand/art/mist/picked/email-release.jpg");
  const { width, height } = await sharp(mist).metadata();
  const church = 516; // the church's middle in the original, 1024 wide
  for (const [name, file, w, h] of [
    ["banner", "public/whats-new/2.1/email-banner.jpg", 960, 540],
    ["cover", "docs/brand/kit/cards/2.1/cover.jpg", 1216, 880],
  ]) {
    const wide = Math.round((height * w) / h);
    const left = Math.max(0, Math.min(width - wide, Math.round(church - wide / 2)));
    await sharp(mist).extract({ left, top: 0, width: wide, height }).resize(w, h, { kernel: "lanczos3" }).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(ROOT, file));
    record[name] = { cut: [left, 0, wide, height], file, width: w, height: h, bytes: fs.statSync(path.join(ROOT, file)).size };
    console.log(`${name}: ${w}x${h}, ${record[name].bytes} bytes`);
  }
  fs.writeFileSync(path.join(HERE, "shots.json"), `${JSON.stringify({ day: DAY, view: VIEW, scale: SCALE, pictures: record }, null, 2)}\n`);
}
