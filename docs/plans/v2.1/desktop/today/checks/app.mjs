// The apps' Today from the export, answered as the shell answers it: as its script left it with none of the app's code, then awake.
import fs from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire("/home/user/today-round/package.json")("playwright");
const { IPAD_UA, NATIVE_UA, ORIGIN, serveLikeTheShell } = await import("/home/user/today-round/scripts/lib/shell-server.mjs");
const [out, file] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const jobs = JSON.parse(fs.readFileSync(file, "utf8"));
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const look = () => {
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

let bad = 0;
async function one(j) {
  const w = j.w ?? 390, said = [];
  const ctx = await browser.newContext({ viewport: { width: w, height: j.h ?? 844 }, deviceScaleFactor: j.scale ?? 1, isMobile: true, hasTouch: true, userAgent: w >= 768 ? IPAD_UA : NATIVE_UA, colorScheme: "dark", timezoneId: "America/New_York", locale: j.lang ?? "en-US", reducedMotion: j.still ? "reduce" : "no-preference" });
  await ctx.addInitScript((v) => { for (const [a, b] of Object.entries(v)) localStorage.setItem(a, b); }, { "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:secondchance.done": "1", "purify:tour": '{"2.0":"finished"}', ...(j.mode ? { "purify.reader.theme": j.mode } : {}), ...(j.keep ?? {}) });
  await serveLikeTheShell(ctx, "/home/user/today-round/out", {});
  const at = new Date(j.at);
  const page = await ctx.newPage(); await page.clock.setFixedTime(at);
  page.on("pageerror", (e) => said.push("error: " + String(e).slice(0, 300)));
  page.on("console", (m) => { if (/hydrat|did not match|Encountered a script/i.test(m.text())) said.push(m.text().slice(0, 400)); });
  await page.addInitScript(() => { window.__cls = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__cls.push({ v: +e.value.toFixed(4), at: Math.round(e.startTime), who: e.sources.map((s) => `${s.node?.id || s.node?.getAttribute?.("data-f") || s.node?.className?.toString?.().slice(0, 50)}: ${s.previousRect.y | 0}>${s.currentRect.y | 0}`) }); }).observe({ type: "layout-shift", buffered: true }); });
  await page.addInitScript(`window.__look=${look};window.__first=null;(function f(){requestAnimationFrame(function(){if(!window.__first&&document.getElementById("today-first")){window.__first=window.__look();}if(!window.__first)f();});})()`);
  await page.goto(`${ORIGIN}/`, { waitUntil: "load" });
  await page.waitForFunction(() => { const e = document.querySelector("[data-f=begin]"); return e && Object.keys(e).some((k) => k.startsWith("__reactProps")); }, null, { timeout: 30000, polling: 100 }).catch(() => said.push("never woke"));
  await page.waitForTimeout(j.wait ?? 2000);
  const asleep = await page.evaluate(() => window.__first), awake = await page.evaluate(look), cls = await page.evaluate(() => window.__cls), wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  const diff = asleep && awake ? Object.keys(awake).filter((k) => JSON.stringify(awake[k]) !== JSON.stringify(asleep[k])).map((k) => `${k}: ${JSON.stringify(asleep[k])} > ${JSON.stringify(awake[k])}`) : ["no first screen"];
  if (diff.length || said.length || cls.length || wide > 0) bad++;
  console.log(`${j.name}: ${diff.length ? "DIFFERS " + diff.join(" | ").slice(0, 700) : "same"}; moved ${cls.reduce((a, c) => a + c.v, 0).toFixed(4)}${cls.length ? " " + JSON.stringify(cls).slice(0, 400) : ""}${wide > 0 ? "; WIDER " + wide : ""}${said.length ? "\n   " + [...new Set(said)].join("\n   ") : ""}`);
  await page.screenshot({ path: `${out}/${j.name}.png` });
  await ctx.close();
}
for (let i = 0; i < jobs.length; i += 3) await Promise.all(jobs.slice(i, i + 3).map((j) => one(j).catch((e) => { bad++; console.log(j.name, "FAILED", String(e).slice(0, 300)); })));
console.log(`${jobs.length} walked, ${bad} to look at`); await browser.close();
