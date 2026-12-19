#!/usr/bin/env node
// "Waiting for an answer" on the admin's Home (his yes, 2026-12-19, round 11 item 1: docs/plans/v2.1/suggestions/
// round-11.md), drawn from the real Home in its preview (app/admin/shell-preview) at a phone's width, the queue's
// read answered with made-up posts: their words are samples, never a reader's. Held to checkMock on the admin's own
// palette where the queue stands.
//
//   (npx next dev -p 3123 &) && node docs/plans/v2.1/answer-queue/draw.mjs [http://localhost:3123]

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

const NOW = Date.now();
const daysAgo = (d) => new Date(NOW - d * 86_400_000 - 3_600_000).toISOString();
const SAMPLE = [
  ["How do I start praying the Hours?", "Discussion", 11],
  ["A question about fasting before Communion", "Ask a Priest", 9],
  ["Which saint is remembered on my name day?", "Discussion", 6],
  ["Psalm 50, the verse about a clean heart", "Scripture", 4],
  ["Thank you for the Sunday calendar", "Discussion", 3],
  ["First time at a parish this Sunday", "Discussion", 2],
  ["Is there a prayer before reading the Bible?", "Discussion", 2],
  ["Saint Basil on almsgiving", "A Father's words", 1],
];
const WAITING = {
  readAt: new Date(NOW).toISOString(),
  posts: SAMPLE.map(([words, what, d], i) => ({ id: `sample-${i + 1}`, words, what, createdAt: daysAgo(d) })),
};

fs.mkdirSync(IMG, { recursive: true });
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, colorScheme: "dark", locale: "en-US", reducedMotion: "reduce" });
  await ctx.route("**/api/admin/community/waiting", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(WAITING) }));
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`${BASE}/admin/shell-preview`, { waitUntil: "load", timeout: 180000 });
  await page.locator("[data-waiting-list]").waitFor({ state: "visible", timeout: 120000 });
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.waitForTimeout(1500);
  const panel = page.locator("[data-waiting-list]").locator("xpath=ancestor::*[contains(@class,'adm')][1]");
  const sel = "section:has([data-waiting-list]), div:has(> [data-waiting-count])";
  const r = await checkMock(page, sel, { palettes: [PALETTES[0]] });
  ok = printMockCheck(r, "Waiting for an answer, phone") && ok;
  await page.evaluate(() => {
    const list = document.querySelector("[data-waiting-count]");
    window.scrollTo(0, list.getBoundingClientRect().top + window.scrollY - 150);
  });
  await page.waitForTimeout(500);
  await sharp(await page.screenshot({ type: "png" })).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(IMG, "1-phone.jpg"));
  console.log("  still: img/1-phone.jpg");
  const wide = await page.evaluate(() => document.documentElement.scrollWidth);
  if (wide > 390) { ok = false; console.log(`  the page is ${wide}px wide`); }
  void panel;
  if (errors.length) { ok = false; console.log(`  page errors: ${errors.join(" | ")}`); }
  await ctx.close();
} finally {
  await browser.close();
}
console.log(ok ? "Every check passed." : "A check failed: the drawing is not sent.");
process.exit(ok ? 0 : 1);
