// A new visitor on the website, for every walk and picture of the first steps (README.md, "To run it again").
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(path.join(process.cwd(), "package.json"));
const { chromium } = require("playwright");

export const PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const COMPUTER = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
/** Two devices by their own draw: one meets the first steps, one the welcome there was (lib/onboarding/firstSteps.ts). */
export const SEED = { new: "walk2", old: "walk0" };

export const launch = () => chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });

/** `phone`: a phone's browser, which has a finger and says so. Without it a computer, however narrow its window. */
export async function visitor(browser, { port, w = 1440, h = 900, l = "en", phone = false, scale = 1, still = false, seed = "new", mode = null, day = new Date(Date.now() - 5 * 3_600_000).toISOString().slice(0, 10), time = "09:20", app = false, state = null, clock = true }) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h }, deviceScaleFactor: scale, colorScheme: "dark", timezoneId: "America/New_York", locale: l === "en" ? "en-US" : l,
    isMobile: phone || app, hasTouch: phone || app, userAgent: app ? `${PHONE} PurifyNative` : phone ? PHONE : COMPUTER, bypassCSP: true, reducedMotion: still ? "reduce" : "no-preference",
    ...(state ? { storageState: state } : {}),
  });
  await ctx.addCookies([{ name: "purify_locale", value: l, url: `http://localhost:${port}` }]);
  await ctx.addInitScript(
    ({ seed, lang, mode, app }) => {
      if (app) {
        window.androidBridge = { postMessage() {} };
        window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
      }
      // The website counts no browser that says a script drives it. What it would send is caught below, and goes nowhere.
      Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false });
      Object.defineProperty(Navigator.prototype, "userAgentData", { get: () => undefined });
      localStorage.setItem("purify:ab.seed", seed);
      localStorage.setItem("purify:language", lang);
      if (mode && !localStorage.getItem("purify:reading-mode")) document.documentElement.setAttribute("data-reading-mode", mode);
    },
    { seed: SEED[seed], lang: l, mode, app },
  );
  /** What was counted, in order: every word this visitor's device said of them. */
  const counted = [];
  await ctx.route("**/api/track/event", async (r) => {
    counted.push(r.request().postDataJSON());
    await r.fulfill({ status: 200, contentType: "application/json", body: "{\"ok\":true}" });
  });
  await ctx.route(/\/api\/(analytics|visit)/, (r) => r.abort());
  // The dev server's own badge, and the room it keeps for a scrollbar that a picture does not show.
  await ctx.addInitScript(() => {
    const quiet = () => document.head && document.head.append(Object.assign(document.createElement("style"), { textContent: "nextjs-portal{display:none!important} html{scrollbar-gutter:auto!important}" }));
    document.addEventListener("DOMContentLoaded", quiet);
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e.message).slice(0, 200)));
  page.on("console", (m) => { if (m.type() === "error" && /hydrat|did not match|Minified React|same key/i.test(m.text())) errors.push(m.text().slice(0, 200)); });
  if (clock) await page.clock.install({ time: new Date(`${day}T${time}:00-05:00`) });
  return { ctx, page, errors, counted, site: `http://localhost:${port}` };
}

export const step = (page) => page.evaluate(() => document.querySelector("[data-first-steps]")?.getAttribute("data-first-steps") ?? null);
export const at = (page, name, ms = 15_000) => page.waitForSelector(`[data-first-steps="${name}"]`, { timeout: ms });
/** Its pictures decoded and its entrance over. */
export async function still(page, ms = 1500) {
  await page.evaluate(() => {
    const seen = [...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.width > 0 && r.top < innerHeight && r.bottom > 0; });
    return Promise.race([Promise.all(seen.map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 4000))]);
  });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(ms);
}
/** The front page, and the tap on "Open Purify". A narrow window shows the stores in its place, so there the tap is said to
 *  the page as the button says it (lib/onboarding/openPurify.ts). */
export async function openPurify(v, first = "prayer") {
  await v.page.goto(`${v.site}/`, { waitUntil: "load", timeout: 90_000 });
  await v.page.waitForTimeout(1200);
  const button = v.page.locator("a", { hasText: /Open Purify/ }).filter({ visible: true });
  if (await button.count()) await button.first().click();
  else await v.page.evaluate(() => window.dispatchEvent(new CustomEvent("purify:open", { cancelable: true })));
  if (first) await at(v.page, first);
}
