// Photographs the Bible's front page at any width, in any state.
//
//   node docs/plans/v2.1/suggestions/notes/70-bible-front/look.mjs <port> <outDir> <name>=<w>x<h>[,app][,new][,full][,light][,saved][,ar][@day] ...
//
//   app     as the Android app sees it          new     a reader who has read nothing yet
//   full    the whole page                      light   the Light palette
//   ar, ka  the language, on the website         @day    the day the clock stands at (2026-12-27)
//   saved   three books kept to hear offline
//
// SCALE=2 in the environment is a sharp phone. AT is another address than /bible. READER=1 signs a reader in on the copy's own
// stand-in for the database (../reader.mjs), so that the bar has its bell. No page here calls the live website.
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

export const root = process.env.ROOT ? new URL(`file://${process.env.ROOT}/`) : new URL("../../../../../../", import.meta.url);
const require = createRequire(new URL("package.json", root));
const { chromium } = require("playwright");
const reader = process.env.READER ? await import(new URL("docs/plans/v2.1/suggestions/notes/reader.mjs", root)) : null;
const AGENT = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0";

export const launch = () => chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });

/** Opens the page as that reader would see it, its pictures in. */
export async function openAt(browser, port, spec, scale = 1) {
  const [name, rest] = spec.split("=");
  const [what, day = "2026-12-27"] = rest.split("@");
  const [size, ...tags] = what.split(",");
  const [width, height] = size.split("x").map(Number);
  const app = tags.includes("app"), fresh = tags.includes("new"), touch = app || width < 1024;
  const locale = tags.find((x) => !["app", "new", "full", "light", "saved"].includes(x));
  const ctx = await browser.newContext({
    colorScheme: "dark", viewport: { width, height }, deviceScaleFactor: scale, timezoneId: "America/New_York", locale: "en-US",
    ...(touch ? { isMobile: true, hasTouch: true, userAgent: `${AGENT}${width < 768 ? " Mobile" : ""} Safari/537.36${app ? " PurifyNative" : ""}` } : {}),
  });
  await ctx.route(/onrender\.com|purifyapp\.net/, (r) => r.abort());
  await ctx.addInitScript(({ app, light, saved, place }) => {
    if (app) { window.androidBridge = { postMessage() {} }; window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true }; }
    localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:secondchance.done", "1"); localStorage.setItem("purify.motion.notice", "1");
    localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
    if (light) localStorage.setItem("purify.reader.theme", "parchment");
    if (saved) localStorage.setItem("purify:readAloud.saved", JSON.stringify(Object.fromEntries(["psalms/1", "matthew/1", "2-thessalonians/1"].map((c) => [c, { mp3: "x", json: "x", bytes: 1 }]))));
    if (place) localStorage.setItem("purify:bible:last", place);
  }, { app, light: tags.includes("light"), saved: tags.includes("saved"), place: fresh ? null : JSON.stringify({ book: "john", bookName: "John", chapter: 6, verse: 27, totalVerses: 71, ts: Date.parse(`${day}T01:00:00Z`) }) });
  if (reader && !fresh) await reader.signIn(ctx, port, day, "1");
  if (locale) await ctx.addCookies([{ name: "purify_locale", value: locale, url: `http://localhost:${port}` }]);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("  page error:", name, String(e).slice(0, 300)));
  page.on("console", (m) => { if (m.type() === "error" && !/favicon|404|Failed to load|ERR_|CORS|supabase/.test(m.text())) console.log("  console:", name, m.text().slice(0, 240)); });
  await page.clock.setFixedTime(new Date(`${day}T08:00:00-05:00`));
  await page.goto(`http://localhost:${port}${process.env.AT ?? "/bible"}`, { waitUntil: "load", timeout: 90_000 });
  await page.addStyleTag({ content: "nextjs-portal{display:none!important} html{scrollbar-gutter:auto!important}" });
  if (!process.env.AT) await page.waitForSelector(".bf-place[data-known]", { timeout: 20_000 });
  await page.waitForFunction(() => [...document.images].filter((i) => i.getBoundingClientRect().width > 40 && i.getBoundingClientRect().top < innerHeight).every((i) => i.complete && i.naturalWidth), null, { timeout: 15_000 }).catch(() => {});
  await page.waitForTimeout(900);
  return { ctx, page, name, full: tags.includes("full") };
}

/** Runs `job` over `list`, a few at a time. */
export async function some(list, at, job) {
  const work = [...list];
  await Promise.all(Array.from({ length: at }, async () => { while (work.length) await job(work.shift()); }));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [port, out, ...specs] = process.argv.slice(2);
  const browser = await launch();
  await some(specs, 4, async (spec) => {
    const { ctx, page, name, full } = await openAt(browser, port, spec, +(process.env.SCALE ?? 1));
    const off = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await page.screenshot({ path: `${out}/${name}.png`, fullPage: full });
    console.log(`${name}: runs off its side by ${off}`);
    await ctx.close();
  });
  await browser.close();
}
