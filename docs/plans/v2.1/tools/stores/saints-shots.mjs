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
// in New York, and what a reader's finger would do. The day is 2.1's own, January 1, 2027, but for the Calendar, whose
// month is February: in January days stand whose fast waits for an answer. Each whole screen is kept in [raw-dir] at three
// times its size. cuts.json says which part of it goes where: `email` to public/whats-new/2.1/email-<id>.jpg, 720 wide;
// `card` to docs/brand/kit/cards/2.1/<id>.jpg, the card's upright plate (4:5), 936 by 1170. Nothing is drawn over a screen.
//
// Refused, and nothing written: a cut that shows a picture on either heritage list, an empty one, or January 2, 3, 5 or 6.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = "/home/user/purifyapp";
const TO = "/tmp/claude-0/s/087708310585/scratchpad/stores/saints/out";
const OUT = path.resolve(process.argv[2] ?? path.join(ROOT, "out"));
const RAW = path.resolve(process.argv[3] ?? path.join(HERE, ".raw"));
const ONLY = process.argv.slice(4);
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const { NATIVE_UA, serveLikeTheShell, go } = await import(pathToFileURL(path.join(ROOT, "scripts/lib/shell-server.mjs")).href);
const { heritageNamedIn } = await import(pathToFileURL(path.join(ROOT, "lib/marketing/heritagePictures.ts")).href);

if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error(`no native export in ${OUT}`);
fs.mkdirSync(RAW, { recursive: true });

const DAY = "2027-01-01T09:30:00-05:00";
/** The Calendar's: the day of the store's pictures (../store/README.md), the first month in which no fast waits. */
const FEBRUARY = "2027-02-12T09:30:00-05:00";
const ZONE = "America/New_York";
const VIEW = [412, 846];
const SCALE = 3;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// The cuts, in the screen's own CSS pixels: [left, top, width, height].
const cuts = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/plans/v2.1/email-pictures/cuts.json"), "utf8"));

// What no letter and no card may show: a work on the heritage list, or among those its second reading names
// (docs/plans/saints/heritage-list/), and a day whose fast may still change.
const plain = (n) => n.replace(/(\.v\d+)?\.\w+$/, "");
const LISTED = fs.readFileSync(path.join(ROOT, "docs/plans/saints/heritage-list/files.txt"), "utf8").split("\n").map((l) => l.trim()).filter(Boolean).map(plain);
const heldAmong = (names) => [...new Set([...Object.keys(heritageNamedIn(names.join("\n"))), ...names.filter((n) => LISTED.some((l) => plain(n).endsWith(l)))])];
if (!LISTED.length || !heldAmong(["/saints/icons/apostle-matthew.v3.jpg"]).length) throw new Error("the heritage lists could not be read");
const MAY_CHANGE = /\b(2027-01-0[2356]|January [2356])\b(?!\d)/;

/** What a cut shows: its pictures, its words, and the days its links lead to. */
function inCut([left, top, width, height]) {
  const seen = (b) => b.width > 0 && b.height > 0 && b.right > left && b.left < left + width && b.bottom > top && b.top < top + height;
  const pictures = [];
  const words = [];
  // The prayer's own screen lies over its page and lets nothing through.
  const over = document.querySelector("[data-prayer-screen]");
  const page = over?.checkVisibility({ visibilityProperty: true }) ? over : document.body;
  for (const el of page.querySelectorAll("*")) {
    if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || !seen(el.getBoundingClientRect())) continue;
    if (el.tagName === "IMG") pictures.push({ src: (el.currentSrc || el.src).replace(location.origin, ""), ok: el.complete && el.naturalWidth > 0 });
    for (const m of getComputedStyle(el).backgroundImage.matchAll(/url\(["']?(.*?)["']?\)/g)) if (!m[1].startsWith("data:")) pictures.push({ src: m[1].replace(location.origin, ""), ok: true });
    if (el.tagName === "A") words.push(el.getAttribute("href") ?? "");
    if ([...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) words.push(el.textContent.trim());
  }
  return { pictures, words: words.join("\n") };
}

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
    // Find a parish, Come with me on Sunday, Share: the picture a friend receives, as the app makes it (4:5). It left the
    // letter on 2026-12-29, as its card had left the set, so cuts.json gives it no place: named alone, it is kept whole in
    // [raw-dir], for the card that can go out before a Sunday (docs/brand/kit/cards/2.1/README.md).
    id: "invitation",
    aside: true,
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
    // The morning prayers with Modern chosen in Settings, Prayers, on the prayer's own screen: O Heavenly King, lit. A
    // prayer's name in the address opens that screen at it (components/prayers/screen/PrayerScreen.tsx), as Begin and two
    // lines on would.
    id: "english",
    route: "/prayers/morning/#heavenly-king",
    state: { "purify:prayers.english": "modern" },
    async prepare(page) {
      await page.waitForFunction(() => {
        const lit = document.querySelector("[data-prayer-screen] #heavenly-king [data-lit]");
        return lit?.checkVisibility({ visibilityProperty: true }) && getComputedStyle(lit).opacity === "1";
      });
      await wait(1500);
    },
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
      console.log(await page.evaluate(() => {
        for (const e of document.querySelectorAll("[data-saint-row] [data-new-edge]")) e.remove();
        let n = 0;
        for (const row of document.querySelectorAll("[data-saint-row]")) {
          const w = [...row.querySelectorAll("span,b,strong")].find((e) => !e.children.length && e.textContent.trim() === "New");
          if (!w) continue;
          const next = w.nextSibling; w.remove(); n++;
          if (next?.nodeType === 3) next.textContent = next.textContent.replace(/^\s*·\s*/, "");
        }
        for (const row of document.querySelectorAll("[data-saint-row]")) {
          const walk = document.createTreeWalker(row, NodeFilter.SHOW_TEXT); const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
          const k = nodes.findIndex((x) => /Feast/.test(x.textContent)); if (k < 0) continue;
          for (let i = 0; i < k; i++) if (/^[\s\u00a0]*·?[\s\u00a0]*$/.test(nodes[i].textContent)) nodes[i].textContent = "";
          nodes[k].textContent = nodes[k].textContent.replace(/^[\s\u00a0]*·[\s\u00a0]*/, "");
          const line = nodes[k].parentElement; line.style.setProperty("margin-inline-start", "0"); line.style.setProperty("padding-inline-start", "0");
        }
        return n + " rows; " + document.querySelector('[data-saint-row="prophet-moses"]').innerText.replace(/\s+/g, " ");
      }));
    },
  },
  // The Calendar, its month.
  { id: "calendar", route: "/calendar/", day: FEBRUARY },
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
const shows = {};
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
  await page.clock.install({ time: new Date(s.day ?? DAY) });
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
      const shown = await Promise.all(Object.values(cuts[s.id]).map((at) => page.evaluate(inCut, at)));
      const pictures = [...new Map(shown.flatMap((c) => c.pictures).map((x) => [x.src, x])).values()];
      const held = heldAmong(pictures.map((x) => x.src));
      const empty = pictures.filter((x) => !x.ok).map((x) => x.src);
      const day = shown.map((c) => MAY_CHANGE.exec(c.words)?.[0]).find(Boolean);
      if (held.length) throw new Error(`shows a held picture: ${held.join(", ")}`);
      if (empty.length) throw new Error(`shows an empty picture: ${empty.join(", ")}`);
      if (day) throw new Error(`shows ${day}, whose fast may still change`);
      shows[s.id] = pictures.map((x) => x.src);
      await page.screenshot({ path: to, type: "png" });
    }
    console.log(`${s.id}: taken${shows[s.id]?.length ? `, with ${shows[s.id].join(", ")}` : ""}`);
  } catch (e) {
    failed.push(s.id);
    console.log(`${s.id}: FAILED, ${String(e.message).split("\n")[0].slice(0, 200)}`);
  }
  await ctx.close();
}
const queue = SCREENS.filter((s) => (ONLY.length ? ONLY.includes(s.id) : !s.aside));
await Promise.all([0, 1, 2, 3].map(async () => { while (queue.length) await shoot(queue.shift()); }));
await browser.close();
if (failed.length) process.exit(1);

const record = {};
async function cut(id, at, file, size, quality) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const [left, top, width, height] = at.map((n) => Math.round(n * SCALE));
  await sharp(path.join(RAW, `${id}.png`)).extract({ left, top, width, height }).resize(size).jpeg({ quality, mozjpeg: true }).toFile(file);
  const m = await sharp(file).metadata();
  return { cut: at, file: path.relative(ROOT, file), width: m.width, height: m.height, bytes: fs.statSync(file).size };
}
for (const [id, where] of Object.entries(cuts)) {
  if (ONLY.length && !ONLY.includes(id)) continue;
  record[id] = { shows: shows[id], email: await cut(id, where.email, path.join(TO, `email-${id}.jpg`), { width: 720 }, 82) };
  // No `card`: no story card shows this screen.
  if (where.card) record[id].card = await cut(id, where.card, path.join(TO, `card-${id}.jpg`), { width: 936, height: 1170 }, 88);
  for (const to of ["email", "card"]) if (record[id][to]) console.log(`${id} ${to}: ${record[id][to].width}x${record[id][to].height}, ${record[id][to].bytes} bytes`);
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
  fs.writeFileSync(path.join(HERE, "shots.json"), `${JSON.stringify({ day: DAY, calendar: FEBRUARY, view: VIEW, scale: SCALE, pictures: record }, null, 2)}\n`);
}
