// The draft phone front page, drawn for his yes: Android Chrome at 412, Dark, the app's motion on,
// served from the draft copy. Stills: the first screen, the closing with its phones risen, and the
// whole page; then checkMock on each section (contrast on every palette, 44px, glyphs, palette,
// gold, stripes, mirroring, em dashes, rays, sparkle, pictures).
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const ROOT = "/home/user/purifyapp";
const require = createRequire(ROOT + "/package.json");
const { chromium } = require("playwright");
const { checkMock, printMockCheck } = await import(pathToFileURL(ROOT + "/scripts/mock-check.mjs").href);
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
let ok = true;
try {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: "dark", userAgent: UA });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3111/", { waitUntil: "load", timeout: 600000 });
  // The local server's own corner badge is not the page.
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await page.waitForTimeout(2500);
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 500) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await page.waitForTimeout(200); }
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(1200);
  await page.screenshot({ path: "after-first.png" });
  // The closing, risen as a reader's scroll brings it up.
  await page.evaluate(() => document.querySelector('[aria-labelledby="phone-closing-title"]').scrollIntoView({ block: "start" }));
  await page.waitForTimeout(400);
  await page.evaluate(() => window.scrollBy(0, 120)); await page.waitForTimeout(1500);
  await page.screenshot({ path: "after-closing.png" });
  // The whole page, each phone at the pose it rests in once a reader is there.
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(800);
  await page.evaluate(() => document.querySelectorAll('[aria-labelledby="phone-closing-title"] [style*="--p"]').forEach((el) => el.style.setProperty("--p", "1")));
  await page.waitForTimeout(300);
  await page.screenshot({ path: "after-full.png", fullPage: true });
  for (const [sel, name] of [['[aria-labelledby="phone-hero-title"]', "the hero"], ['[aria-labelledby="phone-pillars-title"]', "the pillars"], ['[aria-labelledby="phone-reviews-title"]', "the reviews"], ['[aria-labelledby="phone-closing-title"]', "the closing"]]) {
    if (!printMockCheck(await checkMock(page, sel, { pixels: true }), `412: ${name}`)) ok = false;
  }
  await ctx.close();
} finally {
  await browser.close();
}
console.log(ok ? "every check passed" : "a check failed");
process.exit(ok ? 0 : 1);
