// The history filters without the pills, drawn for his yes (2.0; his word of 2026-11-30 with a
// screenshot of the computer's column: "maybe a redesign on this part specifically. i dont really
// like that pill design"). Drawn from the app's own page with the change built
// (components/history/TimelineFilters.tsx): on a computer, the column's Category and Certainty as
// rows with a check; on a phone, the Filter sheet's groups the same way, two columns.
//
//   with the website running on :3124:  node docs/plans/v2.0/history-filters/draw.mjs <folder>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { checkMock, printMockCheck } from "../../../../scripts/mock-check.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const OUT = path.resolve(process.argv[2] ?? "history-filters-stills");
fs.mkdirSync(OUT, { recursive: true });
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
const results = [];
try {
  // A computer: the column, a category chosen.
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await page.goto("http://localhost:3124/history", { waitUntil: "load", timeout: 180000 });
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await page.waitForTimeout(3000);
  const column = page.locator("aside").first();
  await column.locator("button", { hasText: /^Councils$/ }).click();
  await page.waitForTimeout(800);
  await page.evaluate(() => {
    const box = document.querySelector("aside .sticky");
    const label = [...box.querySelectorAll("p")].find((p) => p.textContent.trim() === "Category");
    box.scrollTop = label.offsetTop - 120;
  });
  // The pointer off the list, so no row wears its hover.
  await page.mouse.move(1300, 860);
  await page.waitForTimeout(400);
  results.push({ at: 1440, ok: printMockCheck(await checkMock(page, "aside:first-of-type .sticky"), "1440: the column") });
  await page.screenshot({ path: path.join(OUT, "computer-1440.png") });
  await page.close();

  // A phone: the Filter sheet, an era and a category chosen.
  const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await phone.goto("http://localhost:3124/history", { waitUntil: "load", timeout: 180000 });
  await phone.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await phone.waitForTimeout(3000);
  await phone.locator('button[aria-haspopup="dialog"]:visible', { hasText: /^Filter/ }).first().click();
  await phone.waitForTimeout(900);
  const sheet = phone.locator('[role="dialog"]').last();
  await sheet.locator("button", { hasText: /^Christological$/ }).click();
  await sheet.locator("button", { hasText: /^Councils$/ }).click();
  await phone.waitForTimeout(700);
  results.push({ at: 390, ok: printMockCheck(await checkMock(phone, '[role="dialog"]'), "390: the Filter sheet") });
  await phone.screenshot({ path: path.join(OUT, "phone-390.png") });
  await phone.close();
} finally {
  await browser.close();
}
console.log(JSON.stringify(results));
