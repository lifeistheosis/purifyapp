#!/usr/bin/env node
// What an EIKON Box costs (2026-12-18, docs/plans/shop/eikon-box-packing.md, part 5): purchases on the shelf, the
// month's box cost against what a member pays, and the shopping list, drawn for his yes from the whole packing screen
// on sample counts (app/admin/eikon-box-preview), then walked with real taps.
//
//   (npx next dev -p 3123 &) && node docs/plans/shop/eikon-box-packing/mock-5.mjs [http://localhost:3123]
//
// Writes img/phone-5-purchase.jpg, img/phone-5-cost.jpg and img/phone-5-over.jpg (390 wide), each state held to
// checkMock on the admin's own theme, and fails on a tap that changes nothing it should.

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

/**
 * One picture of what lies between the top of `from` and the bottom of `to`, at the phone's full width. The screen is
 * made as tall as the picture for it and put back after: a full-page shot would turn the phone's finger into a mouse
 * (Playwright's own, found 2026-12-18), and draw the mouse-sized controls a phone never shows.
 */
async function still(page, name, from, to = from) {
  const span = async () => {
    const a = await page.locator(from).first().boundingBox();
    const b = await page.locator(to).first().boundingBox();
    return { top: Math.floor(Math.min(a.y, b.y)) - 16, bottom: Math.ceil(Math.max(a.y + a.height, b.y + b.height)) + 16 };
  };
  const was = await page.evaluate(() => window.scrollY);
  const first = await span();
  await page.setViewportSize({ width: 390, height: Math.max(844, first.bottom - first.top) });
  await page.evaluate((y) => window.scrollTo(0, y), was + first.top);
  await page.waitForTimeout(300);
  const at = await span();
  const shot = await page.screenshot({ type: "png", clip: { x: 0, y: Math.max(0, at.top), width: 390, height: at.bottom - at.top } });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate((y) => window.scrollTo(0, y), was);
  const file = path.join(IMG, `${name}.jpg`);
  await sharp(shot).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
  console.log(`  still: ${path.relative(ROOT, file)}`);
  // Still a finger after it.
  if (await page.evaluate(() => matchMedia("(pointer: fine)").matches)) throw new Error("the picture turned the phone's finger into a mouse");
}

async function held(page, label) {
  const r = await checkMock(page, "[data-packing-panel]", { palettes: [PALETTES[0]] });
  printMockCheck(r, label);
  if (r.failures.length) ok = false;
}

const text = (page, sel) => page.locator(sel).first().innerText();

try {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    colorScheme: "dark",
    isMobile: true,
    hasTouch: true,
    locale: "en-US",
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${BASE}/admin/eikon-box-preview`, { waitUntil: "load", timeout: 180000 });
  await page.locator("[data-packing-panel]").waitFor({ state: "visible", timeout: 120000 });
  // The dev server's own badge is not the admin's: hidden from the picture.
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.waitForTimeout(1500);

  // 1. A purchase, typed: three rolls of tape for $15.
  const tapeCard = page.locator('[data-shelf-kind="packaging"] li', { hasText: "Tape" });
  const costBefore = await text(page, "[data-box-cost]");
  await page.getByRole("button", { name: "Add a purchase of Tape" }).tap();
  const panel = page.locator("[data-buy-panel]");
  await panel.waitFor({ state: "visible" });
  await page.waitForTimeout(600);
  const box = await panel.boundingBox();
  check("Add a purchase opens its panel on the screen, not below it", !!box && box.y + 60 < 844 && box.y > -box.height);
  await panel.getByLabel("How many").tap();
  await page.keyboard.type("3");
  await panel.getByLabel("Paid in all").tap();
  for (const k of "15") await page.keyboard.type(k);
  await page.waitForTimeout(300);
  check("what one costs shows as he types ($5.00 each)", (await panel.innerText()).includes("$5.00 each"));
  await page.keyboard.press("Tab");
  await held(page, "the shelf, a purchase typed");
  await still(page, "phone-5-purchase", '[data-shelf-kind="packaging"]');

  // 2. The month's box cost and the shopping list, as they stand.
  await held(page, "the box cost and the shopping list");
  await still(page, "phone-5-cost", "[data-box-cost]", "[data-shopping-list]");

  // 3. Saved: the count rises, the cost is all paid over all that came, and the box and the list follow.
  await panel.getByRole("button", { name: "Add to the shelf" }).tap();
  await page.waitForTimeout(300);
  check("the panel closes on Add to the shelf", (await panel.count()) === 0);
  check("the tape's count rises by three", (await tapeCard.locator("input").inputValue()) === "3");
  check("the tape costs all paid over all that came ($27 over 6: $4.50 each)", (await tapeCard.innerText()).includes("$4.50 each"));
  check("the tape now covers 60 boxes", (await tapeCard.innerText()).includes("Enough for 60 boxes"));
  const costAfter = await text(page, "[data-box-cost]");
  check("the box's packing moves with the tape's price ($1.55 to $1.58)", costBefore.includes("$1.55") && costAfter.includes("$1.58"));
  check("the shopping list no longer buys tape", (await page.locator("[data-shopping-list] li", { hasText: "Tape" }).innerText()).includes("Covered"));

  // 4. A mistake taken back: the newest purchase removed, the count and the cost as they were.
  await page.getByRole("button", { name: "Add a purchase of Tape" }).tap();
  await panel.waitFor({ state: "visible" });
  const removes = panel.getByRole("button", { name: /^Remove the purchase/ });
  check("the earlier purchases are listed, newest first", (await removes.count()) === 2);
  await removes.first().tap();
  await page.waitForTimeout(300);
  check("Remove takes the three rolls off the shelf", (await tapeCard.locator("input").inputValue()) === "0");
  check("and the price back to $4.00 each", (await tapeCard.innerText()).includes("$4.00 each"));
  await panel.getByRole("button", { name: "Cancel" }).tap();

  // 5. Over: what a member pays typed below what the box costs.
  const price = page.locator("#box-price");
  await price.tap();
  await price.press("Control+a");
  for (const k of "12") await page.keyboard.type(k);
  await page.keyboard.press("Tab");
  await page.waitForTimeout(300);
  const over = await text(page, "[data-box-cost]");
  check("a box that costs more than a member pays says how far over, on a line of its own", /\$1\.70 over what a member pays/.test(over) && (await page.locator("[data-over]").count()) === 1);
  check("Save shows once a figure has changed", (await page.locator("[data-box-cost]").getByRole("button", { name: "Save" }).count()) === 1);
  await held(page, "the box cost, over");
  await still(page, "phone-5-over", "[data-box-cost]");
  await page.locator("[data-box-cost]").getByRole("button", { name: "Cancel" }).tap();
  check("Cancel puts the figure back, and Save goes", (await price.inputValue()) === "20.00" && (await page.locator("[data-box-cost]").getByRole("button", { name: "Save" }).count()) === 0);

  // 6. The list follows the boxes: one more planned, then a member packed.
  const list = page.locator("[data-shopping-list]");
  const before = await list.innerText();
  await list.getByRole("button", { name: "Plan for one box more" }).tap();
  const planned = await list.innerText();
  check("planning a box more raises what to buy", before !== planned && planned.includes("6"));
  await list.getByRole("button", { name: "Plan for one box fewer" }).tap();
  await page.getByRole("button", { name: "Pack" }).first().tap();
  await page.waitForTimeout(300);
  check("a box packed leaves the list (5 to pack, then 4)", before.includes("5") && (await list.innerText()).match(/\b4\b/) != null);

  if (errors.length) {
    ok = false;
    console.log(`  page errors: ${errors.join(" | ")}`);
  }
  await ctx.close();

  // On a computer: every rule but `target` (the admin's controls are mouse-sized there, its own standard since the SSM
  // board's design, docs/plans/v2.0/admin-calm.md), with a purchase open.
  const wide = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, colorScheme: "dark", locale: "en-US", reducedMotion: "reduce" });
  const desk = await wide.newPage();
  await desk.goto(`${BASE}/admin/eikon-box-preview`, { waitUntil: "load", timeout: 180000 });
  await desk.locator("[data-packing-panel]").waitFor({ state: "visible", timeout: 120000 });
  await desk.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await desk.getByRole("button", { name: "Add a purchase of Tape" }).click();
  const r = await checkMock(desk, "[data-packing-panel]", { palettes: [PALETTES[0]] });
  printMockCheck(r, "the whole screen on a computer");
  if (r.failures.some((f) => f.check !== "target")) ok = false;
  await wide.close();
} finally {
  await browser.close();
}
console.log(walk.join("\n"));
console.log(ok ? "Every check passed." : "A check failed: the drawing is not sent.");
process.exit(ok ? 0 : 1);
