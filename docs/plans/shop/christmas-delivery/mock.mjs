#!/usr/bin/env node
// The shop's Christmas delivery note (2026-12-19, docs/plans/shop/christmas-delivery.md), drawn for his yes on the shop
// home with the live pieces, under the Nativity card.
//
//   (npx next dev -p 3123 &) && node docs/plans/shop/christmas-delivery/mock.mjs [http://localhost:3123]
//
// Writes img/phone.jpg (the Nativity card and the note, phone width), held to checkMock: every rule.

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
  await page.goto(`${BASE}/shop`, { waitUntil: "load", timeout: 240000 });
  const note = page.locator("[data-christmas-delivery]");
  await note.waitFor({ state: "visible", timeout: 120000 });
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  const text = await note.innerText();
  console.log(text);
  for (const [what, pass] of [
    ["says nothing arrives by December 25", /Nothing ordered now arrives by December 25/.test(text)],
    ["names what may come by January 7", /may arrive by January 7/.test(text)],
  ]) {
    console.log(`${pass ? "pass" : "FAIL"}  ${what}`);
    if (!pass) ok = false;
  }
  const r = await checkMock(page, "[data-christmas-delivery]");
  printMockCheck(r, "the Christmas delivery note");
  if (r.failures.length) ok = false;
  // The Nativity card and the note under it, in one picture (the screen made as tall as them).
  const band = page.locator("section[aria-labelledby='shop-feast']");
  const top = (await band.count()) ? band : note;
  await page.setViewportSize({ width: 390, height: 1600 });
  // Below the shop's sticky tabs, not under them.
  await top.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 160));
  await page.waitForTimeout(800);
  const a = await top.boundingBox();
  const b = await note.boundingBox();
  const shot = await page.screenshot({ type: "png", clip: { x: 0, y: Math.max(0, a.y - 16), width: 390, height: b.y + b.height - a.y + 32 } });
  const file = path.join(HERE, "img", "phone.jpg");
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
