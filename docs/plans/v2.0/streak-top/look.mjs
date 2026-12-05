// What the streak looks like, every part of it, for the talk he asked for (2026-12-05 about 19:55
// UTC: "yes for all but let's talk about the streaks show me a image on what the streaks look
// like"). Drawn from the export built from draft.patch (the flame at the top right), never by hand:
// the bar in its three states, the five flames a streak grows through, the sheet a tap opens, and
// Today's evening card. Each part is cut from the screen as the app draws it, at 390 wide, and laid
// out on one sheet with its name under it.
//
//   node docs/plans/v2.0/streak-top/look.mjs <out.png> <export built from draft.patch>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { NATIVE_UA, go, serveLikeTheShell } from "../../../../scripts/lib/shell-server.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const sharp = require("sharp");
const OUT = path.resolve(process.argv[2] ?? "streak-look.png");
const EXPORT = path.resolve(process.argv[3] ?? "out");

/** `n` day keys in a row, ending `endsAgo` days before today (0: today kept). */
function days(n, endsAgo = 0) {
  const out = [];
  const now = new Date();
  for (let i = endsAgo; out.length < n; i++) out.push(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i, 12)).toISOString().slice(0, 10));
  return out.reverse();
}

const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});

/** Today for a reader with these days kept, and a callback for what to take from it. */
async function withReader(dates, take) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA, reducedMotion: "reduce", timezoneId: "UTC" });
  await ctx.addInitScript(({ dates }) => {
    try {
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
      localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
      localStorage.setItem("purify.prayers.morning.dates", JSON.stringify(dates));
    } catch {}
  }, { dates });
  await serveLikeTheShell(ctx, EXPORT, {});
  for (const at of ["https://purifyapp.net/**", "https://purifyapp.onrender.com/**", "https://*.supabase.co/**"]) {
    await ctx.route(at, (route) => (route.request().method() === "OPTIONS" ? route.fulfill({ status: 204, headers: cors }) : route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: "[]" })));
  }
  const page = await ctx.newPage();
  await go(page, "/", { timeout: 60000 });
  await page.waitForFunction(() => document.documentElement.dataset.launch === "ready" && document.documentElement.dataset.intro === "played", null, { timeout: 20000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  try {
    return await take(page);
  } finally {
    await ctx.close();
  }
}

/** The bar's right end, where the flame stands: from the flame's own left edge to the screen's, the bar's height. */
const barStrip = async (page) => {
  const box = await page.locator("[data-bar-streak]").first().boundingBox();
  const x = Math.max(0, Math.floor((box?.x ?? 170) - 14));
  return page.screenshot({ clip: { x, y: 0, width: 390 - x, height: 64 } });
};

const parts = [];
// 1. The bar in its three states.
parts.push({ group: "In the top bar", name: "Kept today: lit", png: await withReader(days(12, 0), barStrip) });
parts.push({ group: "In the top bar", name: "Not yet today: waiting", png: await withReader(days(12, 1), barStrip) });
parts.push({ group: "In the top bar", name: "Missed: out, back to 0", png: await withReader(days(12, 6), barStrip) });
// 2. The five flames.
for (const [n, name] of [[1, "Spark: day 1"], [7, "Candle: 7 days"], [40, "Lamp: 40 days"], [100, "Crown: 100 days"], [365, "All flame: a year"]]) {
  parts.push({ group: "The five flames", name, png: await withReader(days(n, 0), barStrip) });
}
// 3. The sheet a tap opens, and 4. Today's evening card (from 6 pm, a streak going, today not kept).
const sheet = await withReader(days(12, 0), async (page) => {
  await page.locator("[data-bar-streak]").first().click();
  await page.waitForTimeout(1600);
  return page.screenshot();
});
const evening = await withReader(days(12, 1), async (page) => {
  const card = page.locator("#streak-at-risk").locator("xpath=..");
  if (!(await card.count())) return null;
  await card.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const box = await card.boundingBox();
  return page.screenshot({ clip: { x: 0, y: Math.max(0, box.y - 12), width: 390, height: Math.min(844 - Math.max(0, box.y - 12), box.height + 24) } });
});
await browser.close();

// One sheet: the bar's states and the flames on the left, the sheet and the evening card on the right.
const W = 1640;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const label = (text, width, size = 26, weight = 600, fill = "#e9e6df") => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${size + 18}"><text x="0" y="${size}" font-family="DM Sans, Inter, Helvetica, Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${fill}">${esc(text)}</text></svg>`);
const comps = [];
let y = 40;
const leftX = 40;
let group = "";
for (const p of parts) {
  if (p.group !== group) {
    group = p.group;
    comps.push({ input: label(group, 700, 34, 700), left: leftX, top: y });
    y += 60;
  }
  const meta = await sharp(p.png).metadata();
  const strip = await sharp(p.png).resize(Math.round(meta.width * 0.95)).png().toBuffer();
  const sw = Math.round(meta.width * 0.95);
  comps.push({ input: strip, left: leftX + 440 - sw, top: y });
  comps.push({ input: label(p.name, 300, 24, 500, "#b9b4aa"), left: leftX + 460, top: y + 44 });
  y += 128 + 14;
  if (p === parts[2]) y += 30;
}
const right = 840;
comps.push({ input: label("Tap the flame: the streak sheet", 760, 34, 700), left: right, top: 40 });
const sheetImg = await sharp(sheet).resize(390 * 1.9 | 0).png().toBuffer();
const sheetMeta = await sharp(sheetImg).metadata();
comps.push({ input: sheetImg, left: right, top: 100 });
let ry = 100 + sheetMeta.height + 40;
if (evening) {
  comps.push({ input: label("On Today from 6 pm, if today is not kept yet", 760, 30, 700), left: right, top: ry });
  const ev = await sharp(evening).resize(390 * 1.9 | 0).png().toBuffer();
  comps.push({ input: ev, left: right, top: ry + 54 });
  ry += 54 + (await sharp(ev).metadata()).height + 30;
}
const H = Math.max(y, ry) + 30;
await sharp({ create: { width: W, height: H, channels: 3, background: "#0d0d10" } }).composite(comps).jpeg({ quality: 86 }).toFile(OUT);
console.log("written", OUT, W, "x", H, evening ? "with the evening card" : "no evening card drawn");
