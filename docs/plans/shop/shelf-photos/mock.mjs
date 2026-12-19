#!/usr/bin/env node
// The Catalogue's shelf without the white box behind its photos (2026-12-19, docs/plans/shop/shelf-photos.md), drawn
// for his yes from its preview (app/admin/shelf-preview: the shop's live pieces and photos, sample costs).
//
//   (npx next dev -p 3123 &) && node docs/plans/shop/shelf-photos/mock.mjs [http://localhost:3123]
//
// Writes img/before-computer.jpg (the old light well, put back by a style for the picture), img/after-computer.jpg and
// img/after-phone.jpg, each "after" held to checkMock on the admin's own theme: every rule on a phone, every rule but
// `target` on a computer (the admin's mouse-sized controls there, its own standard).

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

const OLD_WELL = '[class*="thumbCut"] { background: linear-gradient(#f4f4f4, #dedede) !important; } [class*="thumbCut"] img { filter: none !important; }';
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;
try {
  for (const [name, viewport, mobile, before] of [
    ["before-computer", { width: 1280, height: 820 }, false, true],
    ["after-computer", { width: 1280, height: 820 }, false, false],
    ["after-phone", { width: 390, height: 1500 }, true, false],
  ]) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: mobile ? 2 : 1, colorScheme: "dark", isMobile: mobile, hasTouch: mobile, locale: "en-US", reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${BASE}/admin/shelf-preview`, { waitUntil: "load", timeout: 180000 });
    await page.locator("[data-shelf-preview]").waitFor({ state: "visible", timeout: 120000 });
    // Every photo in, lazy ones brought into view first.
    await page.evaluate(() => document.querySelectorAll("img").forEach((i) => (i.loading = "eager")));
    await page.waitForFunction(() => [...document.querySelectorAll("img")].every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 60000 });
    await page.addStyleTag({ content: `nextjs-portal { display: none !important; }${before ? OLD_WELL : ""}` });
    await page.waitForTimeout(1500);
    if (!before) {
      const r = await checkMock(page, "[data-shelf-preview]", { palettes: [PALETTES[0]] });
      printMockCheck(r, `the shelf, ${name}`);
      if (r.failures.some((f) => mobile || f.check !== "target")) ok = false;
    }
    const file = path.join(IMG, `${name}.jpg`);
    await sharp(await page.screenshot({ type: "png" })).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
    console.log(`  still: ${path.relative(ROOT, file)}`);
    if (errors.length) {
      ok = false;
      console.log(`  page errors: ${errors.join(" | ")}`);
    }
    await ctx.close();
  }
} finally {
  await browser.close();
}
console.log(ok ? "Every check passed." : "A check failed: the drawing is not sent.");
process.exit(ok ? 0 : 1);
