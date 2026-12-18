#!/usr/bin/env node
// The admin's Email page redrawn, for his yes (his word, 2026-12-18, through the overseer: "The admin's Email page is
// ugly: redesign it, drawn for his yes first"). Drawn from the real parts in their preview (app/admin/email-preview,
// made-up figures but the two from his screen) at a phone's width and a computer's, held to checkMock on the admin's
// own palette.
//
//   (npx next dev -p 3123 &) && node docs/plans/v2.1/email-page/draw.mjs [http://localhost:3123]
//
// Writes img/1-phone.jpg (the first screen: what is going out), img/2-phone-rest.jpg (the send, the month, the rest
// as one list) and img/3-computer.jpg (the whole page at 1280).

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
const still = async (page, name) => {
  await sharp(await page.screenshot({ type: "png" })).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(IMG, `${name}.jpg`));
  console.log(`  still: img/${name}.jpg`);
};
try {
  for (const [label, viewport, mobile] of [["phone", { width: 390, height: 844 }, true], ["computer", { width: 1280, height: 1600 }, false]]) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, colorScheme: "dark", isMobile: mobile, hasTouch: mobile, locale: "en-US", reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${BASE}/admin/email-preview`, { waitUntil: "load", timeout: 180000 });
    await page.locator("[data-email-rows]").waitFor({ state: "visible", timeout: 120000 });
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
    await page.waitForTimeout(1500);
    const tall = await page.evaluate(() => document.documentElement.scrollHeight);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    console.log(`  ${label}: the page ${wide}px wide, ${tall}px tall`);
    if (wide > viewport.width) ok = false;
    // On a computer the admin's controls are mouse-sized (34px), its standard since the SSM board
    // (docs/plans/v2.0/admin-calm.md): every rule but `target` there; every rule on a phone.
    for (const sel of ["[data-email-going-out]", "[data-email-send]", "[data-email-month]", "[data-email-rows]"]) {
      const r = await checkMock(page, sel, { palettes: [PALETTES[0]] });
      printMockCheck(r, `Email, ${label} (${sel})`);
      if (r.failures.some((f) => mobile || f.check !== "target")) ok = false;
    }
    if (mobile) {
      await still(page, "1-phone");
      await page.evaluate(() => {
        const send = document.querySelector("[data-email-send]");
        window.scrollTo(0, send.getBoundingClientRect().top + window.scrollY - 16);
      });
      await page.waitForTimeout(500);
      await still(page, "2-phone-rest");
    } else {
      // The whole page in one screen, 1600 tall (a full-page capture draws past the admin's own ground).
      await still(page, "3-computer");
    }
    if (errors.length) { ok = false; console.log(`  page errors: ${errors.join(" | ")}`); }
    await ctx.close();
  }
} finally {
  await browser.close();
}
console.log(ok ? "Every check passed." : "A check failed: the drawing is not sent.");
process.exit(ok ? 0 : 1);
