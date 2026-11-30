// The note when a chapter is saved, drawn for his yes (2.0; his word of 2026-11-30 with a
// screenshot of the Bible's Save on a computer: "make a small notification pop up when you click
// bookmark and then within that small notification that appears you can click where that bookmark
// actually goes too"). From the app's own page with the change built: the app's one bar at the foot
// (components/ui/UndoBar.tsx) says "Saved to bookmarks" with View, which goes to /saved.
//
//   with the website running on :3124:  node docs/plans/v2.0/bookmark-note/draw.mjs <folder>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { checkMock, printMockCheck } from "../../../../scripts/mock-check.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const OUT = path.resolve(process.argv[2] ?? "bookmark-note-stills");
fs.mkdirSync(OUT, { recursive: true });
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
const out = {};
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
  await page.goto("http://localhost:3124/bible/romans/8", { waitUntil: "load", timeout: 180000 });
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await page.waitForTimeout(3000);
  const save = page.locator("button:visible", { hasText: /^Save$/ }).first();
  await save.click();
  await page.waitForSelector("[data-undo-bar]", { timeout: 10000 });
  await page.mouse.move(700, 300);
  await page.waitForTimeout(600);
  out.saved = await page.locator("[data-undo-bar]").innerText();
  out.ok = printMockCheck(await checkMock(page, "[data-undo-bar]"), "1440: the note");
  await page.screenshot({ path: path.join(OUT, "saved-1440.png") });
  // Its View goes to where the bookmark is.
  await page.locator("[data-undo-bar] a").click();
  await page.waitForURL(/\/saved/, { timeout: 30000 });
  await page.waitForTimeout(1500);
  out.went = new URL(page.url()).pathname;
  out.listed = await page.locator("body").innerText().then((s) => s.includes("Romans 8"));
  await page.screenshot({ path: path.join(OUT, "saved-page-1440.png") });
  // Back, and removing it: the house's "Removed", Undo.
  await page.goBack();
  await page.waitForTimeout(2500);
  await page.locator("button:visible", { hasText: /^Saved$/ }).first().click();
  await page.waitForSelector("[data-undo-bar]", { timeout: 10000 });
  await page.waitForTimeout(500);
  out.removed = await page.locator("[data-undo-bar]").innerText();
  await page.close();
} finally {
  await browser.close();
}
console.log(JSON.stringify(out));
