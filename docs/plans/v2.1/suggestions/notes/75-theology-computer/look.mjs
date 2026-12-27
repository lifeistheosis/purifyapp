// Photographs a page of these two notes at any width, in any state, and says whether it runs off its side.
//
//   node docs/plans/v2.1/suggestions/notes/75-theology-computer/look.mjs <port> <outDir> <path> <name> <width[xheight]> ...
//
// STEPS='{"walked":["trinity"],"read":["q:the-incarnation"],"at":"christ","parts":{}}'   how far a reader is in Theology
// WALK='{"v":1,"done":{"1":1},"opened":[1],"ledger":{},"days":[],"last":1}'              how far a reader is with Job
// LOCALE=ar   the language       MODE=parchment   the palette (Light)       FULL=1   the whole page       SCALE=2
// APP=1       as the Android app sees it
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const AGENT = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0";

/** Opens the page as that reader would see it, its pictures in and its first movement over. */
export async function openAt(browser, port, path, w, h, scale = 1) {
  const phone = w < 768;
  const app = !!process.env.APP;
  const ctx = await browser.newContext({
    viewport: { width: w, height: h || (phone ? 844 : 900) },
    deviceScaleFactor: scale,
    colorScheme: "dark",
    timezoneId: "America/New_York",
    locale: "en-US",
    ...(phone || app ? { isMobile: true, hasTouch: true, userAgent: `${AGENT}${phone ? " Mobile" : ""} Safari/537.36${app ? " PurifyNative" : ""}` } : {}),
  });
  await ctx.addInitScript(
    ({ steps, walk, app }) => {
      if (app) {
        window.androidBridge = { postMessage() {} };
        window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
      }
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
      localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
      localStorage.setItem("purify.motion.notice", "1");
      if (steps) localStorage.setItem("purify:theology:path", steps);
      if (walk) localStorage.setItem("purify:walk:job", walk);
    },
    { steps: process.env.STEPS, walk: process.env.WALK, app },
  );
  if (process.env.LOCALE) await ctx.addCookies([{ name: "purify_locale", value: process.env.LOCALE, url: `http://localhost:${port}` }]);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("  page error:", String(e).slice(0, 200)));
  await page.goto(`http://localhost:${port}${path}`, { waitUntil: "load", timeout: 90_000 });
  await page.addStyleTag({ content: "nextjs-portal{display:none!important} html{scrollbar-gutter:auto!important}" });
  await page.waitForTimeout(1200);
  if (process.env.MODE) await page.evaluate((mode) => document.documentElement.setAttribute("data-reading-mode", mode), process.env.MODE);
  const tall = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < tall; y += 600) {
    await page.evaluate((y) => scrollTo(0, y), y);
    await page.waitForTimeout(130);
  }
  await page.evaluate(() => scrollTo(0, 0));
  await page.waitForTimeout(500);
  return { ctx, page, tall };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [port, out, path, name, ...sizes] = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
  for (const size of sizes) {
    const [w, h] = size.split("x").map(Number);
    const { ctx, page, tall } = await openAt(browser, port, path, w, h, +(process.env.SCALE ?? 1));
    const sideways = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await page.screenshot({ path: `${out}/${name}-${size}${process.env.FULL ? "-whole" : ""}.png`, fullPage: !!process.env.FULL });
    console.log(`${name} ${size}: ${tall} tall, runs off its side by ${sideways}`);
    await ctx.close();
  }
  await browser.close();
}
