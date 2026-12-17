#!/usr/bin/env node
// Proposals 8, 9 and 10 of docs/plans/v2.1/overseer-ui-10.md as built (his word, 2026-12-17: "8, yes. 9, yes. 10,
// yes."), drawn from the real admin on a dev machine at a phone's width: Traffic with its two live figures alone
// (app/admin/shell-preview, its reads refused as everywhere off the main web, so the figures say "Not measured"),
// the More sheet as one list (the same), and Money's figures in the words' face on the preview's made-up numbers
// (app/admin/money-preview). Each held to checkMock on the admin's own palette.
//
//   (npx next dev -p 3123 &) && node docs/plans/v2.1/overseer-ui-10/built/draw.mjs [http://localhost:3123]

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../../..");
const BASE = process.argv[2] ?? "http://localhost:3123";
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const { checkMock, printMockCheck, PALETTES } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: "dark", locale: "en-US", reducedMotion: "reduce" });
let ok = true;
// Held where the change stands (the two cards, each list of More, the figures), as the shop's drawings are: what
// the rest of each screen shows was there before and is named in the README, not changed here.
const shot = async (page, name, selectors, what) => {
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.waitForTimeout(800);
  for (const selector of selectors) {
    const r = await checkMock(page, selector, { palettes: [PALETTES[0]] });
    ok = printMockCheck(r, `${what} (${selector})`) && ok;
  }
  await sharp(await page.screenshot({ type: "png" })).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(HERE, `${name}.jpg`));
  console.log(`  still: ${name}.jpg`);
};
try {
  // 8: Traffic, its two live figures.
  let page = await ctx.newPage();
  await page.goto(`${BASE}/admin/shell-preview`, { waitUntil: "load", timeout: 180000 });
  await page.waitForTimeout(3000);
  await page.evaluate(() => { location.hash = "tab=traffic"; });
  await page.waitForTimeout(6000);
  await shot(page, "08-traffic", ["[data-adm-view] div.grid.grid-cols-2.gap-3"], "8, Traffic's two live figures");
  // 9: More, one list.
  await page.getByRole("button", { name: /^More/ }).last().tap();
  await page.waitForTimeout(1200);
  await shot(page, "09-more", ["[data-more-group]:nth-of-type(1)", "[data-more-group]:nth-of-type(2)"], "9, More as one list");
  await page.close();
  // 10: Money's figures in the words' face.
  page = await ctx.newPage();
  await page.goto(`${BASE}/admin/money-preview`, { waitUntil: "load", timeout: 180000 });
  await page.waitForTimeout(5000);
  await shot(page, "10-figures", ["main section:first-of-type, main > div > div:first-child"], "10, figures in the words' face");
  await page.close();
} finally {
  await browser.close();
}
console.log(ok ? "Every check passed." : "A check failed: the drawing is not sent.");
process.exit(ok ? 0 : 1);
