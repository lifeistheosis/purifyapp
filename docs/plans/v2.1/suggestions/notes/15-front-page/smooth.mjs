// How smoothly the mist and the title go, on a production build, with the processor slowed four times: the same page still and moving.
//
//   node docs/plans/v2.1/suggestions/notes/15-front-page/smooth.mjs <port>
//
// For SECONDS seconds after the page has settled: how many pictures a second the browser gives the page, the longest wait
// between two, how long the page's own thread works in a second, how often anything is laid out anew, and how much work
// the drawing itself is (the browser's drawing process, on a machine without a graphics chip: a phone's chip does it).
// Then the same once the picture is out of sight, where nothing should be drawn at all.
import { createRequire } from "node:module";

const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const SECONDS = Number(process.env.SECONDS_ ?? 6);
const port = process.argv[2];
const PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const KINDS = {
  "phone, 3 to the point": { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: PHONE },
  "phone on its side, 3 to the point": { viewport: { width: 956, height: 440 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, userAgent: PHONE },
  computer: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  "computer, 2 to the point": { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
};
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const root = await browser.newBrowserCDPSession();
const drawing = async () => (await root.send("SystemInfo.getProcessInfo")).processInfo.filter((p) => p.type === "GPU").reduce((n, p) => n + p.cpuTime, 0);

async function watch(page, cdp) {
  const metrics = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
  const [a, g] = [await metrics(), await drawing()];
  const gaps = await page.evaluate(
    (ms) =>
      new Promise((done) => {
        const out = [];
        let first = 0;
        let last = 0;
        const step = (t) => {
          first ||= t;
          if (last) out.push(t - last);
          last = t;
          if (t - first < ms) requestAnimationFrame(step);
          else done(out);
        };
        requestAnimationFrame(step);
      }),
    SECONDS * 1000,
  );
  const [b, h] = [await metrics(), await drawing()];
  const sorted = [...gaps].sort((x, y) => x - y);
  return `${(gaps.length / SECONDS).toFixed(0)} pictures a second, the middle wait ${sorted[Math.floor(sorted.length / 2)].toFixed(1)} ms, the longest ${sorted.at(-1).toFixed(0)}; the page's thread ${(((b.TaskDuration - a.TaskDuration) / SECONDS) * 1000).toFixed(0)} ms in a second, laid out ${b.LayoutCount - a.LayoutCount} times; drawing ${(((h - g) / SECONDS) * 1000).toFixed(0)} ms in a second`;
}
for (const [kind, over] of Object.entries(KINDS)) {
  console.log(`\n${kind}, the processor four times slower`);
  for (const still of [true, false]) {
    const ctx = await browser.newContext({ colorScheme: "dark", timezoneId: "America/New_York", locale: "en-US", ...over, reducedMotion: still ? "reduce" : "no-preference" });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Performance.enable");
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    await page.goto(`http://localhost:${port}/`, { waitUntil: "load", timeout: 90_000 });
    if (!still) await page.waitForSelector(".mist-hero-mist[data-on]", { timeout: 30_000 });
    await page.waitForTimeout(6000);
    const on = (await page.locator(".mist-hero-mist > span").count()) > 0;
    console.log(`  ${still ? "still " : "moving"}  ${on ? "mist on " : "mist off"}  ${await watch(page, cdp)}`);
    if (!still) {
      await page.evaluate(() => window.scrollTo(0, innerHeight * 2));
      await page.waitForTimeout(1500);
      const away = await page.evaluate(() => ({ away: document.querySelector(".mist-hero-mist").hasAttribute("data-away"), going: document.querySelector(".mist-hero").getAnimations({ subtree: true }).filter((x) => x.playState === "running").length }));
      console.log(`  out of sight: ${away.going} of its layers and words going, ${await watch(page, cdp)}`);
    }
    await ctx.close();
  }
}
await browser.close();
