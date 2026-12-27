// Stills of a chapter's end on the website. node shots.mjs <origin> <outdir> [name...]
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const [origin, out, ...only] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
export const SEEN = { "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify.motion.device": "ok", "purify.motion.device.at": String(Date.now()), "purify.bible.onwardSeen": "1" };
const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; })();
const plan = { "purify:plans.session": JSON.stringify({ planId: "john", day: 0, items: [{ book: "john", chapter: 1 }, { book: "john", chapter: 2 }], at: 0, on: today }) };
const walk = { "purify:readings.walk": JSON.stringify({ day: today, items: [{ places: [{ book: "john", chapter: 1, ranges: [[1, 17]] }], label: "John 1:1-17", kind: "gospel" }, { places: [{ book: "acts", chapter: 1, ranges: [[1, 8]] }], label: "Acts 1:1-8", kind: "epistle" }], at: 0, part: 0 }) };
const S = {
  "phone": { at: "john/1" }, "phone-ar": { at: "john/1", l: "ar" }, "rest": { at: "john/1", rest: 1 },
  "small-360": { at: "john/1", w: 360, h: 740 }, "tablet-800": { at: "john/1", w: 800, h: 1180 }, "tablet-1032": { at: "john/1", w: 1032, h: 1376 }, "computer": { at: "john/1", w: 1440, h: 900 }, "computer-ar": { at: "john/1", w: 1440, h: 900, l: "ar" },
  "book-end": { at: "luke/24" }, "long-name": { at: "1-thessalonians/5" }, "long-name-el": { at: "1-thessalonians/5", l: "el", w: 360, h: 740 }, "last": { at: "revelation/22" }, "last-rest": { at: "revelation/22", rest: 1 },
  "short": { at: "psalms/116", rest: 1 }, "short-computer": { at: "psalms/116", w: 1440, h: 900, rest: 1 }, "short-tall": { at: "psalms/116", w: 2560, h: 1440, rest: 1 },
  "first-time": { at: "john/1", set: { "purify.bible.onwardSeen": "" } }, "scroll-off": { at: "john/1", set: { "purify.reader.keepScrolling": "0", "purify.bible.onwardSeen": "" } },
  "plan": { at: "john/1", session: plan, rest: 1 }, "readings": { at: "john/1", session: walk, rest: 1 },
  "bible-ar": { at: "john/1", set: { "purify.bible.download": "ar-van-dyck" } }, "bible-ru": { at: "luke/24", set: { "purify.bible.download": "ru-synodal" } }, "bible-el": { at: "john/1", set: { "purify.bible.download": "grc-lxx-patriarchal" } },
  "light": { at: "john/1", set: { "purify.reader.theme": "parchment" } },
};
async function one(name, { at, w = 390, h = 844, l, set = {}, session = {}, rest }) {
  const desk = w >= 1024;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, isMobile: !desk, hasTouch: !desk, colorScheme: "dark" });
  if (l) await ctx.addCookies([{ name: "purify_locale", value: l, url: origin }]);
  await ctx.addInitScript(([s, ss]) => { for (const [k, v] of Object.entries(s)) if (v) localStorage.setItem(k, v); for (const [k, v] of Object.entries(ss)) sessionStorage.setItem(k, v); }, [{ ...SEEN, ...set }, session]);
  await ctx.route("**/api/community/posts**", (r) => r.fulfill({ json: { posts: [] } }));
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load|supabase|54321/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await page.goto(`${origin}/bible/${at}`, { waitUntil: "load", timeout: 90000 });
  await page.waitForTimeout(1500);
  await page.evaluate((r) => { const v = [...document.querySelectorAll("[data-verse]")].at(-1).getBoundingClientRect(); scrollBy({ top: r ? 1e6 : v.bottom - innerHeight * (innerWidth > 1000 ? 0.23 : 0.235), behavior: "instant" }); }, rest);
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${out}/${name}.jpg`, type: "jpeg", quality: 85 });
  const g = await page.evaluate(() => { const vs = [...document.querySelectorAll("[data-verse]")]; const v = vs.at(-1).getBoundingClientRect(); const H = document.documentElement.scrollHeight; return { room: H - innerHeight, under: Math.round(H - v.bottom - scrollY), screens: +((H - v.bottom - scrollY) / innerHeight).toFixed(2), side: document.documentElement.scrollWidth - innerWidth, line: document.querySelector("[data-way-line]")?.textContent ?? null, kept: JSON.parse(localStorage.getItem("purify:bible:last") ?? "{}").verse, of: vs.length }; });
  console.log(name.padEnd(16), JSON.stringify(g), errors.length ? errors : "");
  await ctx.close();
}
const list = Object.entries(S).filter(([k]) => !only.length || only.includes(k));
for (let i = 0; i < list.length; i += 3) await Promise.all(list.slice(i, i + 3).map(([k, v]) => one(k, v).catch((e) => console.log(k, String(e).slice(0, 200)))));
await b.close();
