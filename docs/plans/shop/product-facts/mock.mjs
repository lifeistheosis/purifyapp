#!/usr/bin/env node
// A product's Listing and Sourcing, minimal, drawn for his yes (2026-12-17, docs/plans/shop/product-facts.md), from the admin's own parts in
// its preview (app/admin/product-facts-preview; the shop's two Christ flags as one, set apart by Style).
//
//   (npx next dev -p 3123 &) && node docs/plans/shop/product-facts/mock.mjs [http://localhost:3123]
//
// Writes img/phone.jpg (390 wide, the whole section), held to checkMock on the admin's own theme.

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
try {
  for (const [name, viewport, mobile] of [["phone", { width: 390, height: 900 }, true]]) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, colorScheme: "dark", isMobile: mobile, hasTouch: mobile, locale: "en-US", reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${BASE}/admin/product-facts-preview`, { waitUntil: "load", timeout: 180000 });
    await page.locator("[data-product-facts]").waitFor({ state: "visible", timeout: 120000 });
    // The dev server's own badge is not the admin's: hidden from the picture.
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
    await page.waitForTimeout(1500);
    // On a computer the admin's controls are mouse-sized (34 to 42 px), its standard since the SSM board's design
    // (docs/plans/v2.0/admin-calm.md, "Checks on the drawing"): every rule but `target` there; every rule on a phone.
    const r = await checkMock(page, "[data-product-facts]", { palettes: [PALETTES[0]] });
    printMockCheck(r, `the product's facts, ${name}`);
    const misses = r.failures.filter((f) => mobile || f.check !== "target");
    if (misses.length) ok = false;
    else if (!mobile) console.log("  (the computer's mouse-sized controls: the admin's own standard, as its other drawings)");
    const file = path.join(IMG, `${name}.jpg`);
    // One screen: on a phone the choices and the first type (the others are drawn as it is); on a computer the whole.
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
