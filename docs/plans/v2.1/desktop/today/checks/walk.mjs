// One page, one reader, one moment: as the script left it (no code of the app at all), as it stands awake, and what moved.
//   node walk.mjs <out> [jobs.json]   PORT, SHOTS=1
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire("/home/user/today-three/package.json");
const { chromium } = require("playwright");
const S = "/tmp/claude-0/s/086583320301/scratchpad";
const reader = await import("/home/user/purifyapp/docs/plans/v2.1/suggestions/notes/reader.mjs");
const [out, file] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(file, "utf8"));
const port = process.env.PORT ?? 3321;
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
export const look = () => {
  const r = document.getElementById("today-first");
  if (!r) return null;
  const seen = (e) => { const h = e.closest("[hidden]"); return !h || !r.contains(h); };
  const shown = r.getClientRects().length > 0;
  const f = {};
  for (const e of r.querySelectorAll("[data-f]")) {
    const k = e.dataset.f;
    if (k === "title" || k === "day") continue;
    f[k] = seen(e) ? (k === "picture" ? `${e.getAttribute("src")} ${e.style.objectPosition}` : k === "wide" ? e.getAttribute("srcset") : `${e.textContent.trim()}${e.getAttribute("href") ?? ""}`) : "-";
  }
  f.part = r.dataset.part; f.long = r.querySelector("[data-f=title]").dataset.long;
  f.held = r.querySelector("[data-f=day]").dataset.held;
  const wk = document.querySelector("[data-week-slot]"); f.week = wk ? `${Math.round(wk.getBoundingClientRect().height)}` : "none"; f.top = Math.round(r.querySelector("[data-f=begin]").getBoundingClientRect().top + scrollY);
  f.rows = [...r.querySelectorAll("[data-f=day] a")].filter(seen).map((a) => `${a.textContent.trim()}>${a.getAttribute("href")}`);
  return f;
};
const painted = () => { const r = document.getElementById("today-first"); return !!r && r.getClientRects().length > 0; };
const byDay = Object.groupBy(jobs, (j) => j.server ?? j.at);
let bad = 0;
async function one(j) {
  const [day, time] = j.at.split("T");
  const w = j.w ?? 390;
  const phone = w < 768;
  const ctx = await browser.newContext({ viewport: { width: w, height: j.h ?? (phone ? 844 : 900) }, deviceScaleFactor: j.scale ?? 1, isMobile: phone, hasTouch: phone, colorScheme: "dark", timezoneId: j.tz ?? "America/New_York", locale: "en-US", reducedMotion: j.still ? "reduce" : "no-preference" });
  await ctx.addInitScript((k) => {
    if (sessionStorage.getItem("set")) return;
    for (const [a, b] of Object.entries({ "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:secondchance.done": "1", "purify:tour": '{"2.0":"finished"}' })) localStorage.setItem(a, b);
  }, 0);
  if (j.in) { await reader.signIn(ctx, port, day, j.in === true ? "1" : j.in); if (!j.prayed) await ctx.addInitScript(() => localStorage.removeItem("purify.prayers.morning.dates")); }
  await ctx.addInitScript((keep) => { for (const [a, b] of Object.entries(keep)) b === null ? localStorage.removeItem(a) : localStorage.setItem(a, b); }, { ...(j.mode ? { "purify.reader.theme": j.mode } : {}), ...(j.keep ?? {}) });
  if (j.week) await ctx.addInitScript(({ before }) => { for (const [a, b] of Object.entries({ "purify:onboarded.day": before, "purify:firststeps.eligible": "1", "purify:background": "catholic", "purify:intent": "gospels", "purify:keep": "done", "purify:week": JSON.stringify({ at: 1, day: before, passed: 0, plan: ["morningPrayers", "readings", "gospelJohn", "creed", "psalter", "parish", "firstLiturgy"] }) })) localStorage.setItem(a, b); }, { before: new Date(Date.parse(day) - 86_400_000).toISOString().slice(0, 10) });
  if (j.lang) await ctx.addCookies([{ name: "purify_locale", value: j.lang, url: `http://localhost:${port}` }]);
  const url = `http://localhost:${port}/prayers/today`;
  const said = [];
  let asleep = null;
  if (j.week) {
    const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date(j.at + (j.zone ?? "-05:00")));
    await p.goto(url, { waitUntil: "load", timeout: 90000 });
    await p.waitForTimeout(4000);
    if (!(await p.evaluate(() => localStorage.getItem("purify:week.hold")))) said.push("no hold kept");
    await p.close();
  }
  if (!j.awake) {
    const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date(j.at + (j.zone ?? "-05:00")));
    await p.route((u) => /\/_next\/static\/.*\.js/.test(u.pathname), (r) => r.abort());
    p.on("console", (m) => { if (m.type() === "error" && /Content Security/.test(m.text())) said.push(m.text().slice(0, 200)); });
    await p.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 });
    await p.waitForTimeout(150);
    if (!(await p.waitForFunction(painted, null, { timeout: 3000 }).then(() => true, () => false))) said.push("never shown without the app");
    asleep = await p.evaluate(look);
    await p.close();
  }
  const page = await ctx.newPage();
  page.on("pageerror", (e) => said.push("error: " + String(e).slice(0, 300)));
  page.on("console", (m) => { if (/hydrat|did not match|Encountered a script/i.test(m.text())) said.push(m.text().slice(0, 600)); });
  await page.clock.setFixedTime(new Date(j.at + (j.zone ?? "-05:00")));
  await page.addInitScript(() => {
    window.__cls = [];
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__cls.push({ v: +e.value.toFixed(4), at: Math.round(e.startTime), who: e.sources.map((s) => { const n = s.node?.nodeType === 1 ? s.node : s.node?.parentElement; return `${n?.id || n?.getAttribute?.("data-f") || n?.className?.toString?.().slice(0, 60) || n?.nodeName}: ${s.previousRect.x | 0},${s.previousRect.y | 0},${s.previousRect.width | 0}x${s.previousRect.height | 0}>${s.currentRect.x | 0},${s.currentRect.y | 0},${s.currentRect.width | 0}x${s.currentRect.height | 0}`; }) }); }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto(url, { waitUntil: "load", timeout: 90000 });
  await page.waitForFunction(() => { const e = document.querySelector("[data-f=begin]"); return e && Object.keys(e).some((k) => k.startsWith("__reactProps")); }, null, { timeout: 60000, polling: 100 }).catch(() => said.push("never woke"));
  await page.waitForTimeout(j.wait ?? 1500);
  if (j.mode) await page.evaluate(() => 0);
  const awake = await page.evaluate(look);
  const cls = await page.evaluate(() => window.__cls);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const diff = asleep && awake ? Object.keys(awake).filter((k) => JSON.stringify(awake[k]) !== JSON.stringify(asleep[k])).map((k) => `${k}: ${JSON.stringify(asleep[k])} > ${JSON.stringify(awake[k])}`) : asleep === null && !j.awake ? ["no first screen asleep"] : [];
  if (diff.length || said.length || cls.length || wide > 0) bad++;
  console.log(`${j.name}: ${diff.length ? "DIFFERS " + diff.join(" | ") : "same"}; moved ${cls.reduce((a, c) => a + c.v, 0).toFixed(4)}${cls.length ? " " + JSON.stringify(cls).slice(0, 500) : ""}${wide > 0 ? "; WIDER by " + wide : ""}${said.length ? "\n   " + [...new Set(said)].join("\n   ") : ""}`);
  if (process.env.TELL) console.log(JSON.stringify(awake));
  if (process.env.SHOTS) await page.screenshot({ path: `${out}/${j.name}.png`, fullPage: !!j.full });
  await ctx.close();
}
for (const [at, list] of Object.entries(byDay)) {
  fs.writeFileSync(`${S}/clock`, new Date(at + (list[0].zone ?? "-05:00")).toISOString());
  await new Promise((r) => setTimeout(r, 150));
  for (let i = 0; i < list.length; i += 3) await Promise.all(list.slice(i, i + 3).map((j) => one(j).catch((e) => { bad++; console.log(j.name, "FAILED", String(e).slice(0, 300)); })));
}
await browser.close();
console.log(jobs.length, "walked,", bad, "to look at");
