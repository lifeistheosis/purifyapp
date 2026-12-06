// The season's look, Christmas, drawn for his yes (2.0). His word, 2026-12-06: "I also want you to make
// a Christmas theme and allow everyone (doesn't need plus) to have it on and ensure its turned on
// automatically when they load up the [app] (also allow them to turn it on in settings if they want)".
//
// Drawn from the app's own export built from the draft, never by hand, at 390 by 844, by a new reader
// with no Plus and nothing chosen, on a day in December: Today as the app opens (the look on by itself),
// a chapter of John (reading over the garland at the foot), and Settings' Reading mode page (the season's
// shelf, its page checked); then Settings on 5 January 2027 for a reader who kept it (kept.png). checkMock
// runs on each.
//
//   node docs/plans/v2.0/christmas-look/draw.mjs <folder> <export built from the draft>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { checkMock, printMockCheck } from "../../../../scripts/mock-check.mjs";
import { NATIVE_UA, go, serveLikeTheShell } from "../../../../scripts/lib/shell-server.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const sharp = require("sharp");
const OUT = path.resolve(process.argv[2] ?? "christmas-look-stills");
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
  // A day in December, whatever the machine's clock says.
  await page.clock.setFixedTime(new Date("2026-12-12T15:00:00Z"));
  page.on("pageerror", (e) => console.log("pageerror", e.message.slice(0, 160)));
  for (const [name, at, scope] of [["today", "/", "main"], ["john", "/bible/john/1/", "main"], ["reading-mode", "/settings/reading-mode/", "[data-reading-modes]"]]) {
    await go(page, at, { timeout: 60000 });
    // The apps' launch cover lifts once the page says it is ready and the intro has played (app/globals.css).
    await page.waitForFunction(() => document.documentElement.dataset.launch === "ready" && document.documentElement.dataset.intro === "played", null, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    await page.evaluate(() => document.fonts.ready);
    const look = await page.evaluate(() => [document.documentElement.getAttribute("data-look"), document.documentElement.getAttribute("data-season")]);
    console.log(name, "wears", look);
    await page.screenshot({ path: path.join(OUT, `${name}.png`) });
    const target = (await page.locator(scope).count()) > 0 ? scope : "body";
    if (!printMockCheck(await checkMock(page, target, { pixels: true }), `390: ${name}`)) ok = false;
  }
  await ctx.close();
  // After the season, a reader who kept it (2.0, "Theirs for good"): Settings on 5 January 2027, the look
  // put away by the season's end, its page on the shelf under "Kept".
  {
    const kept = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA, reducedMotion: "reduce" });
    await kept.addInitScript(() => {
      try {
        localStorage.setItem("purify:onboarded", "99");
        localStorage.setItem("purify:whatsNewSeen", "99");
        localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
        localStorage.setItem("purify.keepsake.christmas2026", "2026-12-12");
      } catch {}
    });
    await serveLikeTheShell(kept, EXPORT, {});
    for (const at of ["https://purifyapp.net/**", "https://purifyapp.onrender.com/**", "https://*.supabase.co/**"]) {
      await kept.route(at, (route) => (route.request().method() === "OPTIONS" ? route.fulfill({ status: 204, headers: cors }) : route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: "[]" })));
    }
    const after = await kept.newPage();
    await after.clock.setFixedTime(new Date("2027-01-05T15:00:00Z"));
    await go(after, "/settings/reading-mode/", { timeout: 60000 });
    await after.waitForFunction(() => document.documentElement.dataset.launch === "ready" && document.documentElement.dataset.intro === "played", null, { timeout: 20000 }).catch(() => {});
    await after.waitForTimeout(1500);
    await after.evaluate(() => document.fonts.ready);
    console.log("kept wears", await after.evaluate(() => [document.documentElement.getAttribute("data-look"), document.documentElement.getAttribute("data-season"), document.documentElement.getAttribute("data-keepsakes")]));
    await after.screenshot({ path: path.join(OUT, "kept.png") });
    if (!printMockCheck(await checkMock(after, "[data-reading-modes]", { pixels: true }), "390: Reading mode after the season, kept")) ok = false;
    await kept.close();
  }
  const shots = await Promise.all(["today", "john", "reading-mode"].map((n) => sharp(path.join(OUT, `${n}.png`)).resize(390).png().toBuffer()));
  await sharp({ create: { width: 1210, height: 844, channels: 3, background: "#0b0b0d" } })
    .composite(shots.map((input, i) => ({ input, left: i * 410, top: 0 })))
    .jpeg({ quality: 86 })
    .toFile(path.join(OUT, "drawing.jpg"));
} finally {
  await browser.close();
}
console.log(ok ? "every check passed" : "a check failed");
process.exit(ok ? 0 : 1);
