// How smoothly the page goes under a hand, and how each piece answers it, on a production build, the processor slowed.
//
//   node glide.mjs <name>=<port> [<name>=<port> ...]        CPU=4 (how many times slower), ONLY=phone|computer
//
// The whole page is scrolled once, top to foot, at a hand's pace, as a visitor meets it (nothing yet fetched), and once
// more when everything is there. Then the pieces: a prayer on the rope, the next question, a verse, a saint.
// Told: pictures a second, the longest wait between two, waits over 50 ms, how often the page was laid out anew.
import { createRequire } from "node:module";
import { finger } from "./finger.mjs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const CPU = Number(process.env.CPU ?? 4);
const PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const KINDS = {
  phone: { over: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: PHONE }, pace: 1200, by: "touch" },
  computer: { over: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, pace: 1500, by: "mouse" },
};
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });

/** Runs `act` with every wait between two pictures kept, and says how it went. */
async function watched(page, cdp, act, rest = 0) {
  const laid = async () => Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.map((m) => [m.name, m.value]));
  await page.evaluate(() => {
    const out = (window.__gaps = []);
    let last = 0;
    window.__go = true;
    const step = (t) => {
      if (last) out.push(t - last);
      last = t;
      if (window.__go) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  const a = await laid();
  await act();
  if (rest) await page.waitForTimeout(rest);
  const b = await laid();
  const gaps = await page.evaluate(() => ((window.__go = false), window.__gaps));
  const all = gaps.reduce((x, y) => x + y, 0);
  const sorted = [...gaps].sort((x, y) => x - y);
  return `${((gaps.length / all) * 1000).toFixed(0).padStart(3)} a second, middle ${sorted[sorted.length >> 1].toFixed(1)} ms, longest ${sorted.at(-1).toFixed(0)}, over 50 ms: ${gaps.filter((g) => g > 50).length}; laid out ${b.LayoutCount - a.LayoutCount}, the page's thread ${(((b.TaskDuration - a.TaskDuration) / all) * 1e6).toFixed(0)} ms in a second`;
}

for (const site of process.argv.slice(2)) {
  const [name, port] = site.split("=");
  for (const [kind, { over, pace, by }] of Object.entries(KINDS)) {
    if (process.env.ONLY && process.env.ONLY !== kind) continue;
    const ctx = await browser.newContext({ colorScheme: "dark", timezoneId: "America/New_York", locale: "en-US", ...over });
    await ctx.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Performance.enable");
    await page.goto(`http://localhost:${port}/`, { waitUntil: "load", timeout: 90_000 });
    await page.waitForTimeout(Number(process.env.STAY ?? 2500));
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
    const { width, height } = over.viewport;
    const reach = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    // A phone's page is moved by a finger's strokes, a computer's by the wheel.
    const scroll = (far) => (by === "touch" ? finger(cdp, page, far, { speed: pace, x: width / 2, height }) : cdp.send("Input.synthesizeScrollGesture", { x: width / 2, y: height / 2, yDistance: -far, speed: pace, gestureSourceType: by, preventFling: true }));
    console.log(`\n${name}, ${kind}, the processor ${CPU} times slower, ${reach} points at ${pace} a second`);
    console.log("  down, first time ", await watched(page, cdp, () => scroll(reach)));
    console.log("  up               ", await watched(page, cdp, () => scroll(-reach)));
    console.log("  down again       ", await watched(page, cdp, () => scroll(reach)));
    if (await page.$(".path")) {
      const to = async (q) => { await page.evaluate((q) => { const e = document.querySelector(q); window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - 73, behavior: "instant" }); }, q); await page.waitForTimeout(900); };
      const tap = (q, i = 0) => () => (by === "touch" ? page.locator(q).nth(i).tap() : page.locator(q).nth(i).click());
      await to(".path-pray .path-rope");
      console.log("  a prayer         ", await watched(page, cdp, tap(".path-rope button"), 1500));
      await to(kind === "phone" ? ".path-learn" : ".path-learn [data-path-thing]");
      console.log("  the next question", await watched(page, cdp, tap(".path-learn button"), 900));
      await to(".path-verses");
      console.log("  a verse          ", await watched(page, cdp, tap(".path-verse", 1), 900));
      await to(".path-wall");
      const saints = kind === "phone" ? '[data-saint="1"]' : '[data-saint="5"]';
      console.log("  a saint          ", await watched(page, cdp, kind === "phone" ? tap(saints) : () => page.locator(saints).hover(), 1100));
    }
    await ctx.close();
  }
}
await browser.close();
