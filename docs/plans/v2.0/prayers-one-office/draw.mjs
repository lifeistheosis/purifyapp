// A rule as one office, drawn for his yes (2.0; his word of 2026-11-30, and his "Show me the
// revamped design with the labels" the same day). From the app's own page with the change built
// (components/prayers/service/PrayerStep.tsx): no line between prayers, each named by a small label.
//
//   with the website running on :3124:  node docs/plans/v2.0/prayers-one-office/draw.mjs <folder>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { checkMock, printMockCheck } from "../../../../scripts/mock-check.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const OUT = path.resolve(process.argv[2] ?? "prayers-one-office-stills");
fs.mkdirSync(OUT, { recursive: true });
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
const out = {};
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await page.goto("http://localhost:3124/prayers/morning", { waitUntil: "load", timeout: 180000 });
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await page.waitForTimeout(3000);
  // The chant offer at the foot, answered, so the page shows.
  await page.locator("button:visible", { hasText: /^Not now$/ }).first().click().catch(() => {});
  await page.waitForTimeout(600);
  const at = async (name) =>
    page.evaluate((name) => {
      const h = [...document.querySelectorAll("h2")].find((e) => e.textContent.trim() === name);
      return h ? h.getBoundingClientRect().top + scrollY : 0;
    }, name);
  // 1. The same place as the before: O Heavenly King into the Trisagion.
  await page.evaluate((y) => scrollTo(0, y - 360), await at("The Trisagion"));
  await page.waitForTimeout(1400);
  out.middle = printMockCheck(await checkMock(page, "[data-prayer-reader]"), "390: the middle of the rule");
  await page.screenshot({ path: path.join(OUT, "after-middle.jpg"), type: "jpeg", quality: 82 });
  // 2. The end: To the Theotokos into the dismissal.
  await page.evaluate((y) => scrollTo(0, y - 420), await at("Dismissal"));
  await page.waitForTimeout(1400);
  await page.screenshot({ path: path.join(OUT, "after-end.jpg"), type: "jpeg", quality: 82 });
  await page.close();
} finally {
  await browser.close();
}
console.log(JSON.stringify(out));
