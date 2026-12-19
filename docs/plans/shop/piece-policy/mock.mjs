#!/usr/bin/env node
// One paragraph of the shipping policy for each piece, and a link to the whole (2026-12-19, docs/plans/shop/
// piece-policy.md), drawn for his yes on the tassel prayer rope's own page (a special order) and the wall cross's.
//
//   (npx next dev -p 3123 &) && node docs/plans/shop/piece-policy/mock.mjs [http://localhost:3123]
//
// Writes img/tassel-rope.jpg (the Shipping & returns section, phone width), held to checkMock: every rule.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const BASE = process.argv[2] ?? "http://localhost:3123";
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const { checkMock, printMockCheck } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "dark", isMobile: true, hasTouch: true, locale: "en-US", reducedMotion: "reduce" });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("purify.motion.notice", "1");
    } catch {}
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${BASE}/shop/icons/prayer-rope-cross-tassel`, { waitUntil: "load", timeout: 240000 });
  const section = page.locator("section", { has: page.locator("[data-whole-policy]") });
  await section.waitFor({ state: "visible", timeout: 120000 });
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await section.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  const text = await section.innerText();
  const said = (re) => re.test(text);
  for (const [what, pass] of [
    ["the special order's own paragraph", said(/Special order items are first obtained/)],
    ["no promise made for a piece in hand", !said(/1–2 business days/)],
    ["a link to the whole policy", said(/The full shipping and returns policy/)],
  ]) {
    console.log(`${pass ? "pass" : "FAIL"}  ${what}`);
    if (!pass) ok = false;
  }
  const r = await checkMock(page, "section:has([data-whole-policy])");
  printMockCheck(r, "Shipping & returns, a special order");
  if (r.failures.length) ok = false;
  // The whole section in one picture: the screen made as tall as it, then put back (a full-page shot would turn the
  // phone's finger into a mouse, Playwright's own).
  const tall = Math.ceil((await section.boundingBox()).height) + 64;
  await page.setViewportSize({ width: 390, height: Math.max(844, tall + 200) });
  await section.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(600);
  const box = await section.boundingBox();
  const shot = await page.screenshot({ type: "png", clip: { x: 0, y: Math.max(0, box.y - 16), width: 390, height: box.height + 32 } });
  await page.setViewportSize({ width: 390, height: 844 });
  const file = path.join(HERE, "img", "tassel-rope.jpg");
  await sharp(shot).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
  console.log(`  still: ${path.relative(ROOT, file)}`);
  if (errors.length) {
    ok = false;
    console.log(`  page errors: ${errors.join(" | ")}`);
  }
} finally {
  await browser.close();
}
console.log(ok ? "Every check passed." : "A check failed: the drawing is not sent.");
process.exit(ok ? 0 : 1);
