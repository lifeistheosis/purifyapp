#!/usr/bin/env node
// The admin's Mailings with each email's taps (his yes of 2026-12-19, "yes to counting taps": per email and per link,
// never per reader), drawn from the real Email page in its preview (app/admin/email-preview, made-up figures) at a
// phone's width and a computer's, and held to checkMock on the admin's palette.
//
//   (npx next dev -p 3123 &) && node docs/plans/v2.1/release-email-tag/draw.mjs [http://localhost:3123]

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

fs.mkdirSync(IMG, { recursive: true });
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;
try {
  for (const [label, viewport, mobile] of [["phone", { width: 390, height: 844 }, true], ["computer", { width: 1280, height: 1000 }, false]]) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, colorScheme: "dark", isMobile: mobile, hasTouch: mobile, locale: "en-US", reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${BASE}/admin/email-preview`, { waitUntil: "load", timeout: 180000 });
    await page.locator("[data-email-rows]").waitFor({ state: "visible", timeout: 120000 });
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
    await page.waitForTimeout(1200);
    const row = page.locator("[data-email-rows]").getByRole("button", { name: /Mailings/ });
    if (mobile) await row.tap(); else await row.click();
    await page.locator("[data-mailing-links]:visible").first().waitFor({ state: "visible", timeout: 60000 });
    await page.waitForTimeout(800);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    if (wide > viewport.width) { ok = false; console.log(`  ${label}: the page is ${wide}px wide`); }
    // On a computer the admin's controls are mouse-sized (34px), its standard (docs/plans/v2.0/admin-calm.md).
    const r = await checkMock(page, "[data-email-rows]", { palettes: [PALETTES[0]] });
    printMockCheck(r, `Mailings with taps, ${label}`);
    if (r.failures.some((f) => mobile || f.check !== "target")) ok = false;
    await page.evaluate(() => {
      // The table on a computer, a card for each mailing on a phone: the one on show.
      const links = [...document.querySelectorAll("[data-mailing-links]")].find((e) => e.getClientRects().length > 0);
      window.scrollTo(0, links.getBoundingClientRect().top + window.scrollY - 160);
    });
    await page.waitForTimeout(500);
    const name = mobile ? "1-mailings-phone" : "2-mailings-computer";
    await sharp(await page.screenshot({ type: "png" })).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(IMG, `${name}.jpg`));
    console.log(`  still: img/${name}.jpg`);
    if (errors.length) { ok = false; console.log(`  page errors: ${errors.join(" | ")}`); }
    await ctx.close();
  }
} finally {
  await browser.close();
}
console.log(ok ? "Every check passed." : "A check failed: the drawing is not sent.");
process.exit(ok ? 0 : 1);
