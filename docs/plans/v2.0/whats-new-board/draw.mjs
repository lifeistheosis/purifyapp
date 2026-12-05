// What's new as one announcement board, drawn for his yes (his word, 2026-12-05: "clean up the
// update board, because there's 3 ... the first thing they see is like the most recent update ...
// Throw away the weekly notes ... the release notes will still be at the bottom").
//
// Drawn from the app's own export built from draft.patch, never by hand, at 390 by 844: the page from
// its top, and further down where the small post about Purify and the release notes begin. checkMock
// runs on the announcement and on the post.
//
//   node docs/plans/v2.0/whats-new-board/draw.mjs <folder> <export built from draft.patch>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { checkMock, printMockCheck } from "../../../../scripts/mock-check.mjs";
import { NATIVE_UA, go, serveLikeTheShell } from "../../../../scripts/lib/shell-server.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const sharp = require("sharp");
const OUT = path.resolve(process.argv[2] ?? "whats-new-board-stills");
const EXPORT = path.resolve(process.argv[3] ?? "out");
fs.mkdirSync(OUT, { recursive: true });
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA, reducedMotion: "reduce", timezoneId: "UTC" });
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
  await go(page, "/whats-new/", { timeout: 60000 });
  await page.waitForFunction(() => document.documentElement.dataset.launch === "ready", null, { timeout: 20000 }).catch(() => {});
  await page.locator("[data-about-purify]").waitFor({ timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, "top.png") });
  if (!printMockCheck(await checkMock(page, "article", { pixels: true }), "390: What's new, the announcement")) ok = false;
  await page.locator("[data-about-purify]").evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: "instant" }));
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, "post.png") });
  if (!printMockCheck(await checkMock(page, "[data-about-purify]", { pixels: true }), "390: About Purify")) ok = false;
  await ctx.close();
  const a = await sharp(path.join(OUT, "top.png")).resize(390).png().toBuffer();
  const b = await sharp(path.join(OUT, "post.png")).resize(390).png().toBuffer();
  await sharp({ create: { width: 800, height: 844, channels: 3, background: "#0b0b0d" } }).composite([{ input: a, left: 0, top: 0 }, { input: b, left: 410, top: 0 }]).jpeg({ quality: 88 }).toFile(path.join(OUT, "look.jpg"));
} finally {
  await browser.close();
}
console.log(ok ? "every check passed" : "a check failed");
process.exit(ok ? 0 : 1);
