// The looks as pictures: a made-up reader who has not prayed yet today, and every picture waited for.
//
//   node docs/plans/v2.1/suggestions/notes/21-looks/stills.mjs <outDir> <name>=<phone|app|desk>:<path>@<YYYY-MM-DD>~<HH:MM> ...
//
//   PORT      the copy's own dev server, 3321 if not said; ../reader.mjs stands in for Supabase on 3199
//   MODE      a palette, by its name in the app (parchment is Light)      LOCALE   a language
//   READER=0  signed out      WEEK=1  a new reader on the second day of their first week      PRAYED=1  already prayed
//   SCALE     the picture's own scale: 2 on a phone and 1.3888889 on a computer give the sizes of his page
import { createRequire } from "node:module";
const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
process.env.READER ??= "1";
const reader = await import("../reader.mjs");
const { parse, KINDS } = await import("../shoot.mjs");
const [out, ...specs] = process.argv.slice(2);
const port = process.env.PORT ?? 3321;
const { mkdirSync } = await import("node:fs");
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const one = async (spec) => {
  const { name, kind, path, day, time } = parse(spec);
  const size = process.env.W ? { viewport: { width: +process.env.W, height: +(process.env.H ?? 900) } } : {};
  const ctx = await browser.newContext({ colorScheme: "dark", timezoneId: "America/New_York", locale: "en-US", ...KINDS[kind], ...(process.env.SCALE ? { deviceScaleFactor: +process.env.SCALE } : {}), ...size });
  await ctx.addInitScript(
    ({ native, mode, prayed }) => {
      if (native) {
        window.androidBridge = { postMessage() {} };
        window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
      }
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
      localStorage.setItem("purify:secondchance.done", "1");
      localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
      if (mode) localStorage.setItem("purify.reader.theme", mode);
      if (!prayed) window.__unpray = true;
    },
    { native: kind === "app", mode: process.env.MODE ?? null, prayed: process.env.PRAYED === "1" },
  );
  // A new reader on the second day of their first week, the first day kept.
  if (process.env.WEEK) await ctx.addInitScript(({ before }) => {
    localStorage.setItem("purify:onboarded.day", before);
    localStorage.setItem("purify:firststeps.eligible", "1");
    localStorage.setItem("purify:background", "catholic");
    localStorage.setItem("purify:intent", "gospels");
    localStorage.setItem("purify:keep", "done");
    localStorage.setItem("purify:week", JSON.stringify({ at: 1, day: before, passed: 0 }));
  }, { before: new Date(Date.parse(day) - 86_400_000).toISOString().slice(0, 10) });
  if (process.env.READER !== "0") await reader.signIn(ctx, port, day, process.env.READER);
  // The reader's marks say the morning is kept already; the first pictures want it still to be prayed.
  await ctx.addInitScript(() => {
    if (!window.__unpray) return;
    const k = "purify.prayers.morning.dates";
    const had = JSON.parse(localStorage.getItem(k) ?? "[]");
    if (had.length) localStorage.setItem(k, JSON.stringify(had.slice(0, -1)));
  });
  if (process.env.LOCALE) await ctx.addCookies([{ name: "purify_locale", value: process.env.LOCALE, url: `http://localhost:${port}` }]);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("  page error:", name, String(e).slice(0, 200)));
  await page.clock.setFixedTime(new Date(`${day}T${time}:00-05:00`));
  await page.goto(`http://localhost:${port}${path}`, { waitUntil: "load", timeout: 90_000 });
  await page.addStyleTag({ content: "nextjs-portal{display:none!important} html{scrollbar-gutter:auto!important} .img-arrive{opacity:1!important}" });
  await page.waitForTimeout(1800);
  if (/look=/.test(path)) await page.waitForSelector(".tla, .tlb, .tlc", { timeout: 15_000 }).catch(() => console.log("  no look:", name));
  if (process.env.MODE && kind === "app") await page.evaluate((m) => document.documentElement.setAttribute("data-reading-mode", m), process.env.MODE);
  // Every picture of the first screen is in, or it is said.
  const late = await page
    .waitForFunction(() => [...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.width > 40 && r.top < innerHeight && r.bottom > 0; }).every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 15_000, polling: 200 })
    .then(() => false, () => true);
  if (late) console.log("  a picture never came:", name);
  await page.evaluate(() => {
    const seen = [...document.images].filter((i) => i.getBoundingClientRect().width > 0 && i.getBoundingClientRect().top < innerHeight + 200);
    return Promise.race([Promise.all(seen.map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 6000))]);
  });
  await page.waitForTimeout(1100);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: process.env.FULL === "1" });
  await ctx.close();
};
for (let i = 0; i < specs.length; i += 3) await Promise.all(specs.slice(i, i + 3).map(one));
await browser.close();
console.log(specs.length, "pictures in", out);
