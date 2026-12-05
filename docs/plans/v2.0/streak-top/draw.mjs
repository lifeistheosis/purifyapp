// The streak at the top right, drawn for his yes (2.0). His word, 2026-12-05: "also bring back the
// streak on the app (yes technically we still have the streak but put it visually on the top right
// and we will work on the streak system based off what I tell you".
//
// Drawn from the app's own export, nothing by hand: the export is built from draft.patch (the
// flame of lib/streak/flames.ts and the count, components/streak/TopBarStreak.tsx, first in the
// one bar's row), opened as the apps open it (scripts/lib/shell-server.mjs) by a stand-in reader
// twelve days into a streak, at 390 by 844. Three tabs, since the bar is one bar: Today (today
// kept, the flame lit), the Bible and Prayers (where the bar stands over the Pantocrator). Then
// today not kept yet, the flame waiting. checkMock runs on the bar's row each time (contrast on
// every palette, 44px targets, stripes, sparkle, rays, em dashes, mirroring, cut words).
//
//   node docs/plans/v2.0/streak-top/draw.mjs <folder> <export built from draft.patch>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { checkMock, printMockCheck } from "../../../../scripts/mock-check.mjs";
import { NATIVE_UA, go, serveLikeTheShell } from "../../../../scripts/lib/shell-server.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const OUT = path.resolve(process.argv[2] ?? "streak-top-stills");
const EXPORT = path.resolve(process.argv[3] ?? "out");
fs.mkdirSync(OUT, { recursive: true });

/** The day keys of the last `n` days, ending today (`kept`) or yesterday. */
function days(n, kept) {
  const out = [];
  const now = new Date();
  for (let i = kept ? 0 : 1; out.length < n; i++) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i, 12));
    out.push(d.toISOString().slice(0, 10));
  }
  return out.reverse();
}

const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;
try {
  for (const kept of [true, false]) {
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
    await ctx.addInitScript(({ dates }) => {
      try {
        localStorage.setItem("purify:onboarded", "99");
        localStorage.setItem("purify:whatsNewSeen", "99");
        localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
        localStorage.setItem("purify.prayers.morning.dates", JSON.stringify(dates));
      } catch {}
    }, { dates: days(12, kept) });
    await serveLikeTheShell(ctx, EXPORT, {});
    for (const at of ["https://purifyapp.net/**", "https://purifyapp.onrender.com/**", "https://*.supabase.co/**"]) {
      await ctx.route(at, (route) => (route.request().method() === "OPTIONS" ? route.fulfill({ status: 204, headers: cors }) : route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: "[]" })));
    }
    const page = await ctx.newPage();
    page.on("pageerror", (e) => console.log("pageerror", e.message.slice(0, 160)));
    const shots = kept ? [["today", "/"], ["bible", "/bible/"], ["prayers", "/prayers/"]] : [["today-waiting", "/"]];
    for (const [name, at] of shots) {
      await go(page, at, { timeout: 60000 });
      await page.locator("[data-bar-streak]").first().waitFor({ timeout: 30000 });
      // The apps' launch cover lifts once the page says it is ready and the intro has played (app/globals.css).
      await page.waitForFunction(() => document.documentElement.dataset.launch === "ready" && document.documentElement.dataset.intro === "played", null, { timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(1500);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(OUT, `${name}.png`) });
      const result = await checkMock(page, "[data-tab-actions]", { pixels: true });
      if (!printMockCheck(result, `390: ${name}, the bar's row`)) ok = false;
    }
    await ctx.close();
  }
} finally {
  await browser.close();
}
console.log(ok ? "every check passed" : "a check failed");
process.exit(ok ? 0 : 1);
