// The door to the gift of Plus, drawn for his yes (suggestions round 1, item 1; his yes to the idea, 2026-12-18:
// "Yes to all"; the design itself waits for his yes on these stills).
//
// Drawn from the website itself, nothing by hand: main with the door's commit on it, served by `next dev`, opened as
// a new reader opens it (signed out, the default palette). Stills: the pricing page on a phone (390 by 844) and on a
// computer (1280 by 800), and the bell on a phone with the gift's row. checkMock runs on each part drawn.
//
//   node docs/plans/v2.1/suggestions/gift-door/draw.mjs <folder> [http://localhost:3123]
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

import { checkMock, printMockCheck } from "../../../../../scripts/mock-check.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const OUT = path.resolve(process.argv[2] ?? "gift-door-stills");
const BASE = process.argv[3] ?? "http://localhost:3123";
fs.mkdirSync(OUT, { recursive: true });

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;

async function open(width, height, mobile) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 2,
    isMobile: mobile,
    hasTouch: mobile,
    reducedMotion: "no-preference",
  });
  const page = await ctx.newPage();
  return { ctx, page };
}

async function settle(page) {
  await page.waitForLoadState("networkidle", { timeout: 60000 }).catch(() => {});
  // The dev server's own badge is not the website's: it is hidden from the stills.
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.waitForTimeout(2500);
}

try {
  // The pricing page on a phone: the door under Plus's own title.
  {
    const { ctx, page } = await open(390, 844, true);
    await page.goto(`${BASE}/pricing`, { waitUntil: "domcontentloaded", timeout: 180000 });
    await page.locator("[data-gift-door]").first().waitFor({ timeout: 120000 });
    await settle(page);
    await page.screenshot({ path: path.join(OUT, "pricing-phone.png") });
    if (!printMockCheck(await checkMock(page, "[data-gift-door]", { pixels: true }), "390: the gift's door on /pricing")) ok = false;
    await ctx.close();
  }
  // The same on a computer.
  {
    const { ctx, page } = await open(1280, 800, false);
    await page.goto(`${BASE}/pricing`, { waitUntil: "domcontentloaded", timeout: 180000 });
    await page.locator("[data-gift-door]").filter({ visible: true }).first().waitFor({ timeout: 120000 });
    await settle(page);
    // The left column alone: the dev server has no checkout key, so its right column shows the apps' store in place
    // of the plans the website shows there today; nothing there changes.
    const door = await page.locator("[data-gift-door]").filter({ visible: true }).first().boundingBox();
    await page.screenshot({ path: path.join(OUT, "pricing-computer.png"), clip: { x: 0, y: 0, width: Math.round(door.x + door.width + 80), height: Math.round(door.y + door.height + 190) } });
    if (!printMockCheck(await checkMock(page, "[data-gift-door]", { pixels: true }), "1280: the gift's door on /pricing")) ok = false;
    await ctx.close();
  }
  // The bell on a phone: the gift's row among the rest.
  {
    const { ctx, page } = await open(390, 844, true);
    await page.goto(`${BASE}/prayers`, { waitUntil: "domcontentloaded", timeout: 180000 });
    await settle(page);
    await page.locator('button[aria-label^="Notifications"]').filter({ visible: true }).first().click();
    const sheet = page.locator('[role="dialog"]').filter({ visible: true }).first();
    await sheet.waitFor({ timeout: 30000 });
    const gift = sheet.locator('a[href="/give"]').first();
    await gift.waitFor({ timeout: 30000 });
    await page.waitForTimeout(1800);
    await gift.scrollIntoViewIfNeeded();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(OUT, "bell-phone.png") });
    if (!printMockCheck(await checkMock(page, '[role="dialog"]', { pixels: true }), "390: the bell with the gift's row")) ok = false;
    await ctx.close();
  }
} finally {
  await browser.close();
}
console.log(ok ? "every part drawn passed checkMock" : "a part drawn failed checkMock");
process.exit(ok ? 0 : 1);
