// A story card (1080 x 1920) drawn to a PNG, from its page in this folder.
//
//   node docs/brand/kit/cards/render.mjs story-fall-of-constantinople [out.png]
//
// The card's own fonts load from Google Fonts and its pictures from the app's
// public/ folder, so it is drawn exactly as the page shows it. The PNG goes to
// the path given, or beside the page; it is not committed.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const name = process.argv[2] ?? "story-fall-of-constantinople";
const out = process.argv[3] ?? path.join(here, `${name}.png`);
const { chromium } = await import("playwright");
// The browser this machine keeps, as the kit's own check finds it (docs/brand/kit/check.mjs).
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
try {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto(`file://${path.join(here, `${name}.html`)}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const missing = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.src));
  if (missing.length) throw new Error(`pictures that did not load: ${missing.join(", ")}`);
  await page.screenshot({ path: out });
  console.log(`drawn: ${out}`);
} finally {
  await browser.close();
}
