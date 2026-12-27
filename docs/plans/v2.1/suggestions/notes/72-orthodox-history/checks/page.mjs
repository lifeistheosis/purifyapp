// page.mjs   opens one page as a reader who has been here before. The other tools use it.
//   Every tool runs from a checkout that holds the pages (or ROOT=<its folder>), against its website on a port of this machine.
//   CSS="..." lays a line of style over the page: plant a fault with it, and see that the tool finds it.
import { createRequire } from "node:module";

export const ROOT = process.env.ROOT ?? process.cwd();
export const need = createRequire(`${ROOT}/package.json`);
export const OVER = "/history/apostolic-succession";
export const LINE = `${OVER}/constantinople`;
export const LANGUAGES = "en el ru it fil id uk ka fr ne ur pt ro de bg tr es sr hu pl ar".split(" ");
const PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";

export const start = () => need("playwright").chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });

export async function visit(browser, port, path, { w, h = w < 640 ? 844 : w < 1024 ? 1180 : 900, dpr = 1, lang = "en", wait = 700, before } = {}) {
  const ctx = await browser.newContext({
    colorScheme: "dark", locale: "en-US", timezoneId: "America/New_York", viewport: { width: w, height: h }, deviceScaleFactor: dpr,
    ...(w < 1024 ? { isMobile: true, hasTouch: true, userAgent: PHONE } : {}),
  });
  if (lang !== "en") await ctx.addCookies([{ name: "purify_locale", value: lang, url: `http://localhost:${port}` }]);
  await ctx.addInitScript((lang) => {
    for (const [k, v] of [["purify:onboarded", "99"], ["purify:whatsNewSeen", "99"], ["purify.motion.notice", "1"], ["purify:tour", JSON.stringify({ "2.0": "finished" })]]) localStorage.setItem(k, v);
    if (lang !== "en") localStorage.setItem("purify:language", lang);
    sessionStorage.setItem("purify.appNudge.seen", "1"); // "Purify is better in the app" takes the first tap of a visit on a phone
  }, lang);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("  page error:", path, w, lang, String(e).slice(0, 200)));
  before?.(page);
  const answer = await page.goto(`http://localhost:${port}${path}`, { waitUntil: "load", timeout: 60_000 });
  if (answer.status() !== 200) throw new Error(`${path} answers ${answer.status()}`);
  await page.addStyleTag({ content: `nextjs-portal{display:none!important} ${process.env.CSS ?? ""}` });
  await page.waitForTimeout(wait);
  return { ctx, page };
}

/** Every picture of the page brought near once, then back to the top. */
export async function wake(page) {
  const tall = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < tall; y += 700) { await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y); await page.waitForTimeout(80); }
  await page.evaluate(() => Promise.race([Promise.all([...document.images].filter((i) => i.getBoundingClientRect().width).map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 6000))]));
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(400);
}

/** A few at a time: the machine has four cores. */
export async function each(list, one, n = 4) {
  let at = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (at < list.length) await one(list[at++]); }));
}
