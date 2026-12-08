#!/usr/bin/env node
// The 2.0 release email's pictures, taken from the app and never drawn
// (his word, 2026-12-07: "make the text simplified and add images to explain each card").
//
//   node docs/plans/v2.0/email-pictures/shots.mjs <export> [raw-dir] [screen ...]
//
// <export> is the native export of 2.0 (out/ after `npm run build:android`; the one used is build 111's,
// cut 2026-12-06 for the stores). Each screen is opened as 1.9's letter opened its own
// (docs/plans/v1.9/email-revamp/shots.mjs): the phone's shell, 412 by 846, a reader with no Plus, Dark,
// on 7 December 2026, and what a reader's finger would do. The whole screen is kept in [raw-dir]; the
// email's picture is a part of it, cut by cuts.json and written to public/whats-new/2.0/email-<id>.jpg,
// 720 wide, under 100 KB. Nothing is drawn over a screen, and nothing is injected into a page.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const OUT = path.resolve(process.argv[2] ?? path.join(ROOT, "out"));
const RAW = path.resolve(process.argv[3] ?? path.join(HERE, ".raw"));
const ONLY = process.argv.slice(4);
const PUB = path.join(ROOT, "public/whats-new/2.0");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const { NATIVE_UA, serveLikeTheShell, go } = await import(pathToFileURL(path.join(ROOT, "scripts/lib/shell-server.mjs")).href);

if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error(`no native export in ${OUT}`);
fs.mkdirSync(RAW, { recursive: true });

const DAY = "2026-12-07T09:30:00-05:00";
const ZONE = "America/New_York";
const VIEW = [412, 846];
const SCALE = 2;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// A reader past the welcome, with 2.0's tour taken (scripts/release-pictures.mjs does the same).
const READER = { "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:tour": JSON.stringify({ "2.0": "finished" }) };
// A reader on day 3 of the first week, the first two kept (as scripts/reminders-walk.mjs sets one up).
const WEEK = {
  "purify:firststeps.eligible": "1",
  "purify:background": "catholic",
  "purify:level": "inquirer",
  "purify:fasting-rule": "hidden",
  "purify:onboarded.day": "2026-12-05",
  "purify:week": JSON.stringify({ at: 2, day: "2026-12-06", passed: 0 }),
  "purify:keep": "in",
};

async function tap(page, selector) {
  const loc = page.locator(selector).first();
  await loc.waitFor({ state: "visible", timeout: 20000 });
  await loc.scrollIntoViewIfNeeded();
  const box = await loc.boundingBox();
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}
async function scrollBy(page, dy, steps = 6) {
  for (let i = 0; i < steps; i++) { await page.mouse.wheel(0, dy / steps); await wait(250); }
}

const SCREENS = [
  {
    // Today, with the first week's card (components/onboarding/FirstStepsNudge.tsx) in view.
    id: "week-today",
    route: "/",
    state: WEEK,
    async prepare(page, notes) {
      const card = page.locator("[data-first-step]").first();
      await card.waitFor({ state: "visible", timeout: 15000 });
      await card.scrollIntoViewIfNeeded();
      await page.evaluate(() => { const r = document.querySelector("[data-first-step]").getBoundingClientRect(); window.scrollBy(0, r.top - 120); });
      notes.push("card at " + JSON.stringify(await card.boundingBox()));
    },
  },
  {
    // The day's page, opened from that card, at its end: the week's line and Done for today (components/onboarding/DayFrame.tsx).
    id: "week-end",
    route: "/",
    state: WEEK,
    async prepare(page, notes) {
      await tap(page, "[data-first-step] a[href]");
      await wait(3000);
      const done = page.locator("[data-day-done]").first();
      for (let i = 0; i < 60 && !(await done.isVisible().catch(() => false)); i++) await scrollBy(page, 800, 2);
      if (await done.count()) {
        await done.scrollIntoViewIfNeeded();
        await page.evaluate(() => { const r = document.querySelector("[data-day-done]").getBoundingClientRect(); window.scrollBy(0, r.top - 520); });
      }
      notes.push("url " + new URL(page.url()).pathname + ", done " + (await done.count()) + " at " + JSON.stringify(await done.boundingBox().catch(() => null)));
    },
  },
  {
    // A Father's longer note told briefly: St John Chrysostom on John 1:1 (components/bible/NoteBrief.tsx).
    id: "fathers",
    route: "/bible/john/1",
    async prepare(page, notes) {
      await tap(page, 'button[aria-label="Open commentary on verse 1"]');
      await wait(3000);
      notes.push("text: " + (await page.locator('[role="dialog"]').first().innerText()).slice(0, 300).replace(/\n/g, " / "));
    },
  },
  {
    id: "bell",
    route: "/",
    async prepare(page, notes) {
      await tap(page, 'button[aria-label^="Notifications"], a[aria-label^="Notifications"]');
      await wait(2500);
      notes.push("text: " + (await page.locator('[role="dialog"]').last().innerText().catch(() => "")).slice(0, 400).replace(/\n/g, " / "));
    },
  },
  {
    id: "books",
    route: "/saints/the-twelve-apostles/the-didache",
    async prepare(page, notes) {
      await wait(1500); await scrollBy(page, 2400, 8); await wait(1500);
      await go(page, "/saints/john-of-damascus/disputation-between-a-saracen-and-a-christian");
      await wait(2500); await scrollBy(page, 1500, 6); await wait(1500);
      await go(page, "/reading/books");
      await wait(3000);
    },
  },
  {
    // The chapter's dock, its Listen pressed (Purify's own recording; the phone's voices are gone).
    id: "listen",
    route: "/bible/john/1",
    async prepare(page, notes) {
      await tap(page, 'button:has-text("Listen")');
      await wait(3000);
      notes.push("text: " + (await page.locator("body").innerText()).slice(-300).replace(/\n/g, " / "));
    },
  },
  {
    // The reading room's New in 2.0 row.
    id: "library",
    route: "/reading",
    async prepare(page, notes) {
      const row = page.getByText("New in 2.0", { exact: true }).first();
      await row.waitFor({ state: "visible", timeout: 15000 }).catch(() => {});
      await page.evaluate(() => { const el = [...document.querySelectorAll("h2,h3,p,span,div")].find((e) => e.textContent.trim() === "New in 2.0"); if (el) window.scrollBy(0, el.getBoundingClientRect().top - 140); });
      notes.push("row " + (await row.count()));
    },
  },
  {
    // Theology's four parts, each with its red count of what is new (components/theology/TheologyLibrary.tsx),
    // for the letter's Theology point (his word of 2026-12-08, in place of the first week's).
    id: "theology",
    route: "/theology",
    async prepare(page, notes) {
      await page.locator('.theology-row [data-new-count="theology"]').first().waitFor({ state: "attached", timeout: 20000 }).catch(() => {});
      await page.evaluate(() => { const el = document.querySelector('.theology-row [data-new-count="theology"]')?.closest(".theology-row"); if (el) window.scrollBy(0, el.getBoundingClientRect().top - 300); });
      notes.push("counts " + JSON.stringify(await page.locator('[data-new-count="theology"]').allInnerTexts()));
    },
  },
  { id: "chants", route: "/chants" },
  { id: "chant", route: "/chants/agni-parthene" },
];

function android() {
  window.androidBridge = { postMessage() {} };
  window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
}

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
for (const s of SCREENS) {
  if (ONLY.length && !ONLY.includes(s.id)) continue;
  const notes = [];
  const ctx = await browser.newContext({ viewport: { width: VIEW[0], height: VIEW[1] }, deviceScaleFactor: SCALE, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA, locale: "en-US", timezoneId: ZONE });
  await ctx.addInitScript((values) => { for (const [k, v] of Object.entries(values)) if (localStorage.getItem(k) == null) localStorage.setItem(k, v); }, { ...READER, ...(s.state || {}) });
  await ctx.addInitScript(android);
  await serveLikeTheShell(ctx, OUT, {});
  await ctx.route(/^https:\/\/purifyapp\.net\/.*\.(avif|jpe?g|png|webp)(\?.*)?$/, (route) => route.continue());
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 160)));
  await page.clock.install({ time: new Date(DAY) });
  await go(page, s.route);
  await page.waitForLoadState("networkidle").catch(() => {});
  await wait(1500);
  try { if (s.prepare) await s.prepare(page, notes); } catch (e) { notes.push("prepare failed: " + String(e.message).split("\n")[0].slice(0, 200)); }
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState("networkidle").catch(() => {});
  await wait(1500);
  await page.screenshot({ path: path.join(RAW, `${s.id}.png`), type: "png" });
  console.log(`${s.id}: ${notes.join(" | ")}${errors.length ? " | errors: " + errors.slice(0, 3).join(" / ") : ""}`);
  await ctx.close();
}
await browser.close();

// The cuts, once chosen: [top, height] in the screen's own CSS pixels (412 wide).
const CUTS_FILE = path.join(HERE, "cuts.json");
if (fs.existsSync(CUTS_FILE)) {
  const cuts = JSON.parse(fs.readFileSync(CUTS_FILE, "utf8"));
  const record = {};
  for (const [id, [top, height]] of Object.entries(cuts)) {
    const raw = path.join(RAW, `${id}.png`);
    if (!fs.existsSync(raw)) continue;
    const file = path.join(PUB, `email-${id}.jpg`);
    await sharp(raw).extract({ left: 0, top: top * SCALE, width: VIEW[0] * SCALE, height: height * SCALE })
      .resize({ width: 720 }).jpeg({ quality: 80, mozjpeg: true }).toFile(file);
    record[id] = { cut: { top, height }, width: 720, height: Math.round((height * 720) / VIEW[0]), bytes: fs.statSync(file).size };
    console.log(`email-${id}.jpg: ${record[id].height} high, ${record[id].bytes} bytes`);
  }
  fs.writeFileSync(path.join(HERE, "shots.json"), `${JSON.stringify({ export: "build 111's export of 2026-12-06 (39cdaf15), as the stores have it", day: DAY, view: VIEW, screens: record }, null, 2)}\n`);
}
