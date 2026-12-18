#!/usr/bin/env node
// The shop's half of suggestions round 1 (2026-12-18, docs/plans/shop/round-1.md), drawn on the shop's own pages at
// phone width: item 3, the Nativity card on the shop home (the website), and item 4, a prayer rope's page.
//
//   (SHOP_CHECKOUT_ENABLED=true npx next dev -p 3123 &) && node docs/plans/shop/round-1/mock.mjs [http://localhost:3123]
//
// Writes img/3-nativity-card.jpg and img/4-rope-page.jpg, each held to checkMock on the five reading palettes.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const BASE = process.argv[2] ?? "http://localhost:3123";
const IMG = path.join(HERE, "img");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const { checkMock, printMockCheck } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
fs.mkdirSync(IMG, { recursive: true });
let ok = true;
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "dark", isMobile: true, hasTouch: true, locale: "en-US" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));

  // Item 3: the shop home, scrolled to the feast's card.
  await page.goto(`${BASE}/shop`, { waitUntil: "load", timeout: 180000 });
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  const feast = page.locator('section[aria-labelledby="shop-feast"]');
  await feast.waitFor({ state: "visible", timeout: 120000 });
  await feast.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(2500);
  const r3 = await checkMock(page, 'section[aria-labelledby="shop-feast"]');
  printMockCheck(r3, "item 3, the Nativity card");
  if (r3.failures.length) ok = false;
  const shot3 = path.join(IMG, "3-nativity-card.jpg");
  await sharp(await page.screenshot({ type: "png" })).jpeg({ quality: 84, mozjpeg: true }).toFile(shot3);
  console.log(`  still: ${path.relative(ROOT, shot3)}`);
  const newIn = await page.locator('section[aria-labelledby="shop-new-in"] a[href*="/shop/icons/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  const inCard = await feast.locator('a[href*="/shop/icons/"]').evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  const twice = inCard.filter((h) => newIn.includes(h));
  console.log(`  New in: ${newIn.length} pieces · the card: ${inCard.length} pieces · shown twice: ${twice.length}`);
  if (twice.length) ok = false;
  console.log(`  the gift's door on the card: ${await feast.locator("[data-gift-door]").count()}`);

  // Item 4: a prayer rope's page.
  await page.goto(`${BASE}/shop/icons/prayer-rope-cross-tassel`, { waitUntil: "load", timeout: 180000 });
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  const line = page.locator("[data-rope-prayer]");
  await line.waitFor({ state: "visible", timeout: 120000 });
  await line.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(1500);
  const r4 = await checkMock(page, "main");
  printMockCheck(r4, "item 4, the prayer rope's page");
  if (r4.failures.length) ok = false;
  const shot4 = path.join(IMG, "4-rope-page.jpg");
  await sharp(await page.screenshot({ type: "png" })).jpeg({ quality: 84, mozjpeg: true }).toFile(shot4);
  console.log(`  still: ${path.relative(ROOT, shot4)} · leads to ${await line.getAttribute("href")}`);
  if (errors.length) {
    ok = false;
    console.log(`  page errors: ${errors.join(" | ")}`);
  }
  await ctx.close();
} finally {
  await browser.close();
}
console.log(ok ? "Every check passed." : "A check failed: the drawing is not sent.");
process.exit(ok ? 0 : 1);
