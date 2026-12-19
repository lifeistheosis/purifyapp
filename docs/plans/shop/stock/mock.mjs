#!/usr/bin/env node
// The shop's stock (2026-12-19, docs/plans/shop/stock.md), drawn for his yes on the shop's live pieces and sample
// counts (app/admin/stock-preview), then walked with real taps.
//
//   (npx next dev -p 3123 &) && node docs/plans/shop/stock/mock.mjs [http://localhost:3123]
//
// Writes img/phone.jpg (the whole screen at 390) and img/phone-ordering.jpg (a piece being put on order), held to
// checkMock: every rule on a phone, every rule but `target` on a computer (the admin's standard there).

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
const { checkMock, printMockCheck, PALETTES } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;
const walk = [];
const check = (what, pass) => {
  walk.push(`${pass ? "pass" : "FAIL"}  ${what}`);
  if (!pass) ok = false;
};
async function open(ctx) {
  const page = await ctx.newPage();
  page.on("pageerror", (e) => {
    ok = false;
    walk.push(`FAIL  page error: ${e.message}`);
  });
  await page.goto(`${BASE}/admin/stock-preview`, { waitUntil: "load", timeout: 180000 });
  await page.locator("[data-stock-panel]").waitFor({ state: "visible", timeout: 120000 });
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.evaluate(() => document.querySelectorAll("img").forEach((i) => (i.loading = "eager")));
  await page.waitForFunction(() => [...document.querySelectorAll("img")].every((i) => i.complete), null, { timeout: 60000 });
  return page;
}
/** The whole panel in one picture: the screen made as tall as it (a full-page shot would make the finger a mouse). */
async function still(page, name) {
  const h = Math.ceil((await page.locator("[data-stock-panel]").boundingBox()).height) + 120;
  await page.setViewportSize({ width: 390, height: Math.max(844, h) });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  const b = await page.locator("[data-stock-panel]").boundingBox();
  const shot = await page.screenshot({ type: "png", clip: { x: 0, y: Math.max(0, b.y - 16), width: 390, height: b.height + 32 } });
  await page.setViewportSize({ width: 390, height: 844 });
  const file = path.join(IMG, `${name}.jpg`);
  await sharp(shot).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
  console.log(`  still: ${path.relative(ROOT, file)}`);
}

try {
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "dark", isMobile: true, hasTouch: true, locale: "en-US", reducedMotion: "reduce" });
  const page = await open(phone);
  const r = await checkMock(page, "[data-stock-panel]", { palettes: [PALETTES[0]] });
  printMockCheck(r, "the stock, on a phone");
  if (r.failures.length) ok = false;
  await still(page, "phone");

  // Ordered: the flag's purchase, prefilled with what to order.
  const flag = page.locator("[data-to-order] li", { hasText: "Christ Flag, Russian" });
  const before = await flag.innerText();
  check("the Russian flag asks for 4 (2 kept, 2 buyers waiting, never ordered)", /Order 4/.test(before) && /Never ordered/.test(before) && /2 waiting/.test(before));
  await flag.getByRole("button", { name: /^Order 4 of/ }).tap();
  const form = flag.locator("[data-ordering]");
  await form.waitFor({ state: "visible" });
  check("a tap on the piece opens its order in place, prefilled with what to order", (await form.getByLabel("How many").inputValue()) === "4");
  await form.getByLabel("Paid in all").tap();
  for (const k of "15.44") await page.keyboard.type(k);
  await page.keyboard.press("Tab");
  const r2 = await checkMock(page, "[data-stock-panel]", { palettes: [PALETTES[0]] });
  printMockCheck(r2, "a piece being put on order");
  if (r2.failures.length) ok = false;
  await still(page, "phone-ordering");
  await form.getByRole("button", { name: "Put on order" }).tap();
  await page.waitForTimeout(300);
  check("put on order, it leaves the list to order", (await page.locator("[data-to-order] li", { hasText: "Christ Flag, Russian" }).count()) === 0);
  check("and stands on order", (await page.locator("[data-on-order] li", { hasText: "Christ Flag, Russian" }).count()) === 1);

  // Received: the tassel rope's five arrive.
  await page.locator("[data-on-order] li", { hasText: "Prayer Rope with Cross & Tassel" }).getByRole("button", { name: "Received" }).tap();
  await page.waitForTimeout(300);
  const rope = page.locator("[data-in-stock] li", { hasText: "Prayer Rope with Cross & Tassel" });
  check("received, the rope is in stock with its five", (await rope.count()) === 1 && /\b5\b/.test(await rope.innerText()));
  check("each piece once: the beanie, still to order, is not also under In stock", (await page.locator("[data-in-stock] li", { hasText: "Orthodox Cross Beanie" }).count()) === 0);

  // Counted again: the wall cross's three are four on the shelf.
  const cross = page.locator("[data-in-stock] li", { hasText: "Three-Beam Byzantine Wall Cross" });
  await cross.getByRole("button", { name: /count again/ }).tap();
  const field = cross.getByLabel(/counted on the shelf/);
  await field.tap();
  await field.press("Control+a");
  await page.keyboard.type("4");
  await cross.getByRole("button", { name: "Save" }).tap();
  await page.waitForTimeout(300);
  check("counted again, the cross shows its four", /\b4\b/.test(await cross.innerText()));

  // Taken back: a purchase put on order by mistake.
  const flagOrder = page.locator("[data-on-order] li", { hasText: "Christ Flag, Russian" });
  await flagOrder.getByRole("button", { name: /^Take back/ }).tap();
  await page.waitForTimeout(300);
  check("taken back, the flag's purchase leaves On order and it is to order again", (await flagOrder.count()) === 0 && (await page.locator("[data-to-order] li", { hasText: "Christ Flag, Russian" }).count()) === 1);
  await phone.close();

  const computer = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, colorScheme: "dark", locale: "en-US", reducedMotion: "reduce" });
  const desk = await open(computer);
  const r3 = await checkMock(desk, "[data-stock-panel]", { palettes: [PALETTES[0]] });
  printMockCheck(r3, "the stock, on a computer");
  if (r3.failures.some((f) => f.check !== "target")) ok = false;
  await computer.close();
} finally {
  await browser.close();
}
console.log(walk.join("\n"));
console.log(ok ? "Every check passed." : "A check failed: the drawing is not sent.");
process.exit(ok ? 0 : 1);
