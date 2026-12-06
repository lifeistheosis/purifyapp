// The front page's phone pictures, taken from the 2.0 app and never drawn: build 111's export
// (out/ of f051c595), the Android shell, 390 by 844 at twice, Dark, a reader past the welcome
// and the tour, on 6 December 2026 at 09:30 in New York, as the 1.9 letter's screens were.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
const ROOT = "/home/user/purifyapp";
const RAW = process.argv[2];
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const { NATIVE_UA, serveLikeTheShell, go } = await import(pathToFileURL(path.join(ROOT, "scripts/lib/shell-server.mjs")).href);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const SCREENS = [
  { id: "today", route: "/" },
  { id: "bible", route: "/bible/john/1" },
  { id: "saint", route: "/saints/nicholas-the-wonderworker" },
];
function android() {
  window.androidBridge = { postMessage() {} };
  window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
}
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
for (const s of SCREENS) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA, locale: "en-US", timezoneId: "America/New_York", reducedMotion: "reduce" });
  await ctx.addInitScript((values) => { for (const [k, v] of Object.entries(values)) localStorage.setItem(k, v); },
    { "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:tour": JSON.stringify({ "2.0": "finished" }) });
  await ctx.addInitScript(android);
  await serveLikeTheShell(ctx, path.join(ROOT, "out"), {});
  await ctx.route(/^https:\/\/purifyapp\.net\/.*\.(avif|jpe?g|png|webp)(\?.*)?$/, (route) => route.continue());
  const page = await ctx.newPage();
  await page.clock.install({ time: new Date("2026-12-06T09:30:00-05:00") });
  await go(page, s.route);
  await page.waitForLoadState("networkidle").catch(() => {});
  await wait(2500);
  const dismiss = page.locator('button[aria-label="Dismiss"]').first();
  for (let tries = 0; tries < 4 && (await dismiss.isVisible().catch(() => false)); tries++) { await dismiss.click().catch(() => {}); await wait(600); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(() => document.fonts.ready);
  await wait(1500);
  await page.screenshot({ path: path.join(RAW, `${s.id}.png`) });
  console.log("taken", s.id);
  await ctx.close();
}
await browser.close();
