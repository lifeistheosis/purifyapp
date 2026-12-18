#!/usr/bin/env node
// The product editor, drawn for his yes (2026-12-18, docs/plans/shop/product-editor.md), from the admin's own product
// sheet in its preview (app/admin/product-editor-preview; the Hodegetria & Pantocrator Icon's public listing).
//
//   (npx next dev -p 3123 &) && node docs/plans/shop/product-editor/mock.mjs [tag] [http://localhost:3123]
//
// Writes img/<tag>-computer.jpg and img/<tag>-phone.jpg (the first screen, as he sees it) and img/<tag>-*-whole.jpg
// (the dialog's whole scroll, unrolled), and holds the editor to checkMock on the admin's own theme: every rule on a
// phone, every rule but `target` on a computer (the admin's mouse-sized controls there, its standard since the SSM
// board's design, docs/plans/v2.0/admin-calm.md). With tag "before" it only takes the pictures.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const TAG = process.argv[2] ?? "after";
const BASE = process.argv[3] ?? "http://localhost:3123";
const IMG = path.join(HERE, "img");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const { checkMock, printMockCheck, PALETTES } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
fs.mkdirSync(IMG, { recursive: true });
let ok = true;
try {
  for (const [name, viewport, mobile] of [
    ["computer", { width: 1280, height: 860 }, false],
    ["phone", { width: 390, height: 844 }, true],
  ]) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, colorScheme: "dark", isMobile: mobile, hasTouch: mobile, locale: "en-US", reducedMotion: "reduce" });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(`${BASE}/admin/product-editor-preview`, { waitUntil: "load", timeout: 180000 });
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
    const dialog = page.getByRole("dialog");
    await dialog.waitFor({ state: "visible", timeout: 120000 });
    await dialog.getByRole("tab", { name: "Edit" }).or(dialog.getByRole("button", { name: "Edit", exact: true })).first().click();
    await page.waitForTimeout(4000);

    const first = path.join(IMG, `${TAG}-${name}.jpg`);
    await sharp(await page.screenshot({ type: "png" })).jpeg({ quality: 84, mozjpeg: true }).toFile(first);
    console.log(`  still: ${path.relative(ROOT, first)}`);

    if (TAG !== "before") {
      const r = await checkMock(page, '[role="dialog"]', { palettes: [PALETTES[0]] });
      printMockCheck(r, `the product editor, ${name}`);
      const misses = r.failures.filter((f) => mobile || f.check !== "target");
      if (misses.length) ok = false;
      else if (!mobile) console.log("  (the computer's mouse-sized controls: the admin's own standard, as its other drawings)");
    }

    if (TAG !== "before") {
      // The size chart maker, open in the editor's place, with the necklace's kind of figures typed in.
      await dialog.getByRole("button", { name: "Make a size chart" }).click();
      const maker = dialog.locator("[data-size-chart]");
      await maker.waitFor({ state: "visible" });
      await maker.getByLabel("Width").fill("9.4");
      await maker.getByLabel("Height").fill("12.4");
      await maker.getByLabel("Weight").fill("90");
      await page.waitForTimeout(3000);
      const tool = path.join(IMG, `${TAG}-${name}-sizechart.jpg`);
      await sharp(await page.screenshot({ type: "png" })).jpeg({ quality: 84, mozjpeg: true }).toFile(tool);
      console.log(`  still: ${path.relative(ROOT, tool)}`);
      const rt = await checkMock(page, '[role="dialog"]', { palettes: [PALETTES[0]] });
      printMockCheck(rt, `the size chart maker in the editor, ${name}`);
      if (rt.failures.filter((f) => mobile || f.check !== "target").length) ok = false;
      await dialog.getByRole("button", { name: "Back to the listing" }).click();
      await page.waitForTimeout(800);
    }

    // The whole scroll, unrolled: the dialog's own scroll area let out to its full height for the picture alone.
    await page.addStyleTag({
      content: `[role="dialog"]{max-height:none!important} [role="dialog"] > div{overflow:visible!important;max-height:none!important}
        [role="dialog"]{position:relative!important} .adm-panel-enter{animation:none!important}
        body > div:has([role="dialog"]){position:absolute!important;height:auto!important;inset:0 0 auto 0!important;overflow:visible!important}`,
    });
    await page.waitForTimeout(800);
    const box = await dialog.boundingBox();
    const whole = path.join(IMG, `${TAG}-${name}-whole.jpg`);
    const shot = await page.screenshot({ type: "png", fullPage: true, clip: box ? { x: 0, y: 0, width: viewport.width, height: Math.ceil(box.y + box.height + 24) } : undefined });
    await sharp(shot).jpeg({ quality: 80, mozjpeg: true }).toFile(whole);
    console.log(`  still: ${path.relative(ROOT, whole)} (${box ? Math.round(box.height) : "?"}px tall)`);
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
