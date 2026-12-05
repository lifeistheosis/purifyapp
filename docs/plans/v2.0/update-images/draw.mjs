// The 2.0 banner, drawn for his yes (his word, 2026-12-05: "this is gonna be the banner for our new
// update also v2.0 (find a way to incorporate images in our updates and patch notes and banners for
// announcements etc)"; the plan is docs/plans/v2.0/update-images.md).
//
// Drawn from the app's own export, nothing by hand: the export is built from draft.patch (the
// release's picture over the bell's pinned update, and as the head of What's new), opened as the
// apps open it (scripts/lib/shell-server.mjs), at 390 by 844. Two stills: the bell open on Today,
// and What's new from its top. checkMock runs on each part drawn (contrast on every palette, 44px
// targets, stripes, sparkle, rays, em dashes, mirroring, cut words).
//
//   node docs/plans/v2.0/update-images/draw.mjs <folder> <export built from draft.patch>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { checkMock, printMockCheck } from "../../../../scripts/mock-check.mjs";
import { NATIVE_UA, go, serveLikeTheShell } from "../../../../scripts/lib/shell-server.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const OUT = path.resolve(process.argv[2] ?? "update-images-stills");
const EXPORT = path.resolve(process.argv[3] ?? "out");
fs.mkdirSync(OUT, { recursive: true });

const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;
try {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    colorScheme: "dark",
    isMobile: true,
    hasTouch: true,
    userAgent: NATIVE_UA,
    reducedMotion: "reduce",
    timezoneId: "UTC",
  });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
      localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
    } catch {}
  });
  await serveLikeTheShell(ctx, EXPORT, {});
  for (const at of ["https://purifyapp.net/**", "https://purifyapp.onrender.com/**", "https://*.supabase.co/**"]) {
    await ctx.route(at, (route) => (route.request().method() === "OPTIONS" ? route.fulfill({ status: 204, headers: cors }) : route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: "[]" })));
  }
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("pageerror", e.message.slice(0, 160)));
  const settle = async () => {
    await page.waitForFunction(() => document.documentElement.dataset.launch === "ready" && document.documentElement.dataset.intro === "played", null, { timeout: 20000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1500);
  };

  // 1. The bell, open on Today: the release's picture over its pinned row.
  await go(page, "/", { timeout: 60000 });
  await settle();
  await page.locator('[aria-label="Notifications"], [aria-label^="New notifications"]').filter({ visible: true }).first().click();
  await page.locator('[data-bell="pinned"]').waitFor({ timeout: 15000 });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(OUT, "bell.png") });
  if (!printMockCheck(await checkMock(page, '[data-bell="pinned"]', { pixels: true }), "390: the bell's pinned update")) ok = false;

  // 2. What's new from its top: the same picture as the page's head.
  await go(page, "/whats-new/", { timeout: 60000 });
  await settle();
  await page.locator("[data-release-banner]").waitFor({ timeout: 15000 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, "whats-new.png") });
  if (!printMockCheck(await checkMock(page, "[data-release-banner]", { pixels: true }), "390: What's new's head")) ok = false;
  await ctx.close();
} finally {
  await browser.close();
}
console.log(ok ? "every check passed" : "a check failed");
process.exit(ok ? 0 : 1);
