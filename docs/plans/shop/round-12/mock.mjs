#!/usr/bin/env node
// Round 12's items 12 and 13 in the shop (his yes, 2026-12-20; docs/plans/shop/round-12.md), drawn from the shop
// itself at phone width: the bar a first visit sees (Explore and the cart), and the foot of the shop in the apps (one
// small Sell on Purify line) beside the website's (the whole invitation).
//
//   (npx next dev -p 3123 &) && node docs/plans/shop/round-12/mock.mjs [http://localhost:3123]
//
// Writes img/tabs.jpg, img/foot-app.jpg and img/foot-web.jpg, each held to checkMock: every rule.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const BASE = process.argv[2] ?? "http://localhost:3123";
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const { checkMock, printMockCheck } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);
const { NATIVE_UA, go, serveLikeTheShell } = await import(pathToFileURL(path.join(ROOT, "scripts/lib/shell-server.mjs")).href);
const OUT = path.join(ROOT, "out");

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;
const fail = (what) => {
  ok = false;
  console.log(`FAIL  ${what}`);
};

// The apps: the Android export (npm run build:android) served as the shell serves it, Capacitor saying it is native
// (lib/platform/native.ts), reached the app's own way (a cold start, then the router). The website: a running server.
async function open(app) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    colorScheme: "dark",
    isMobile: true,
    hasTouch: true,
    locale: "en-US",
    reducedMotion: "reduce",
    ...(app ? { userAgent: NATIVE_UA } : {}),
  });
  await ctx.addInitScript((inApp) => {
    try {
      localStorage.setItem("purify.motion.notice", "1");
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
    } catch {}
    if (inApp) window.Capacitor = { isNativePlatform: () => true, getPlatform: () => "android", Plugins: {} };
  }, app);
  const errors = [];
  if (app) await serveLikeTheShell(ctx, OUT, {});
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  if (app) {
    await go(page, "/shop/", { timeout: 60000 });
  } else {
    await page.goto(`${BASE}/shop`, { waitUntil: "load", timeout: 240000 });
    await page.waitForTimeout(5000);
    await page.waitForLoadState("load");
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  }
  await page.waitForTimeout(2500);
  return { page, errors };
}

try {
  // 12. The bar on a first visit, signed out: Explore and the cart.
  {
    const { page, errors } = await open(true);
    const bar = page.locator("nav[aria-label]").filter({ has: page.locator('a[href="/shop"], a[href="/shop/"]') }).first();
    const tabs = await bar.locator("a").allInnerTexts();
    console.log(`  the bar's tabs: ${tabs.join(", ")}`);
    if (tabs.length !== 1 || !/Explore/.test(tabs[0])) fail("a first visit sees Explore alone");
    if (!(await bar.locator("button").count())) fail("the cart stands beside the bar");
    const r = await checkMock(page, "nav[aria-label]");
    printMockCheck(r, "the shop's bar, a first visit");
    if (r.failures.length) ok = false;
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    const box = await bar.boundingBox();
    const shot = await page.screenshot({ type: "png", clip: { x: 0, y: 0, width: 390, height: box.y + box.height + 120 } });
    await sharp(shot).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(HERE, "img", "tabs.jpg"));
    console.log("  still: docs/plans/shop/round-12/img/tabs.jpg");
    if (errors.length) fail(`page errors: ${errors.join(" | ")}`);
  }
  // 13. The foot: the apps' one small line, and the website's whole invitation.
  for (const app of [true, false]) {
    const { page, errors } = await open(app);
    const request = page.locator('a[href="/shop/request"], a[href="/shop/request/"]').last();
    await request.waitFor({ state: "visible", timeout: 60000 });
    const foot = page.locator("section[aria-label]").filter({ has: request }).first();
    const text = (await page.locator("main, body").first().innerText()).replace(/\s+/g, " ");
    const heading = /Do you make or sell icons\?/.test(text);
    const note = /Merchants join Purify Shop by application and review/.test(text);
    const sell = await page.locator('a[href="/shop/sell"], a[href="/shop/sell/"]').count();
    console.log(`  ${app ? "apps" : "website"}: heading ${heading}, merchants' note ${note}, links to Sell on Purify ${sell}`);
    if (app && (heading || note || sell !== 1)) fail("the apps end with one small Sell on Purify line, nothing more");
    if (!app && (!heading || !note || sell < 1)) fail("the website keeps the whole invitation");
    // The request section and what follows it, in one picture.
    await page.evaluate(() => document.querySelectorAll("footer").forEach((f) => f.setAttribute("data-round12-foot", "")));
    const both = page.locator("[data-round12-foot]").last();
    const r = await checkMock(page, `section[aria-label="${await foot.getAttribute("aria-label")}"]`);
    printMockCheck(r, `the shop's foot, ${app ? "apps" : "website"}`);
    if (r.failures.length) ok = false;
    const r2 = await checkMock(page, "[data-round12-foot]");
    printMockCheck(r2, `the shop's last line, ${app ? "apps" : "website"}`);
    if (r2.failures.length) ok = false;
    await page.setViewportSize({ width: 390, height: 1400 });
    await foot.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 160));
    await page.waitForTimeout(600);
    const a = await foot.boundingBox();
    const b = await both.boundingBox();
    const shot = await page.screenshot({ type: "png", clip: { x: 0, y: Math.max(0, a.y - 16), width: 390, height: b.y + b.height - a.y + 48 } });
    const file = app ? "foot-app.jpg" : "foot-web.jpg";
    await sharp(shot).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(HERE, "img", file));
    console.log(`  still: docs/plans/shop/round-12/img/${file}`);
    if (errors.length) fail(`page errors: ${errors.join(" | ")}`);
  }
} finally {
  await browser.close();
}
console.log(ok ? "Every check passed." : "A check failed: the drawing is not sent.");
process.exit(ok ? 0 : 1);
