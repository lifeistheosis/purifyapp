// Traffic held to the design's rules with real answers in it, on a phone, a tablet and a computer, shut and with everything open; and the
// phone's frame on every view of the admin. node ../../gift/check/run.mjs <tree> ../../traffic/check/look[:mock|frame|open] --built
import fs from "node:fs";
import { check, end, fault, faults, note, wait } from "../../gift/check/lib.mjs";
import { OUT, WORN, checkMock, shut } from "../../gift/check/browser.mjs";
import { at, tapLand } from "./lib.mjs";
import * as seed from "./seed.mjs";
await seed.seed(); await seed.tellLive(); const only = process.argv[2]?.split(",");
const HUNG = { 390: 844, 800: 1180, 1032: 1376 };
// The admin wears dark or light: light where the check wears Parchment (as pages.mjs beside this folder does it).
const dress = (o) => o.page.evaluate(() => { const h = document.documentElement; const wear = () => h.setAttribute("data-adm-theme", h.getAttribute("data-reading-mode") === "parchment" ? "light" : "dark"); new MutationObserver(wear).observe(h, { attributes: true, attributeFilter: ["data-reading-mode"] }); });
const say = (r) => { const m = new Map(); for (const f of r.failures) { const k = `${f.check}: ${f.what}: ${f.detail}`; m.set(k, [...(m.get(k) ?? []), f.palette].filter(Boolean)); } return [...m].map(([k, v]) => `${k.slice(0, 170)}${v.length ? ` (${v.join(", ")})` : ""}`); };
const WAYS = {
  async mock() {
    const jobs = [[390, "traffic"], [390, "sources"], [390, "onboarding"], [390, "screens"], [390, "in-use"], [800, "traffic"], [800, "sources"], [800, "screens"], [1032, "traffic"], [1032, "traffic-map"], [1032, "traffic-live"], [1032, "sources"]];
    const one = async ([width, tab]) => { const o = await at(tab, { width, height: HUNG[width] }); await dress(o); const r = await checkMock(o.page, "body", { pixels: true, palettes: WORN }); const f = say(r); fs.writeFileSync(`${OUT}/mock-${width}-${tab}.json`, JSON.stringify([...f].sort(), null, 1)); check(!f.length, `checkMock, ${tab} at ${width}: ${f.length ? `${f.length} faults: ${f.slice(0, 6).join(" | ")}` : `no fault; ${r.looks?.length ?? 0} words read by their pixels, ${r.unmeasured.length} left to the eye`}`); await o.done(); };
    const q = jobs.filter(([w]) => !process.env.WIDTH || Number(process.env.WIDTH) === w); await Promise.all([0, 1].map(async () => { while (q.length) { const j = q.shift(); await one(j).catch((e) => check(false, `checkMock, ${j}: ${String(e).split("\n")[0]}`)); } }));
  },
  // The same with what a finger opens standing open.
  async open() {
    for (const width of [390, 800]) {
      const o = await at("traffic", { width }); await dress(o); await tapLand(o, "US"); let r = await checkMock(o.page, '[role="dialog"]', { pixels: true, palettes: WORN }); let f = say(r); check(!f.length, `a country's ${width < 768 ? "sheet" : "card"} at ${width}: ${f.length ? [...new Set(f)].slice(0, 6).join(" | ") : "no fault"}`); await o.shot(`open-country-${width}`);
      await o.page.keyboard.press("Escape"); for (const n of ["Close", "Close the card"]) { const b = o.page.getByRole("button", { name: n, exact: true }).locator("visible=true").first(); if (await b.count()) await o.tap(b).catch(() => {}); } await wait(400);
      await o.tap(o.page.locator("[data-live-readers] button").first()); await wait(300); r = await checkMock(o.page, "[data-live-reader-card]", { pixels: true, palettes: WORN }); f = say(r); check(!f.length, `a reader's card at ${width}: ${f.length ? [...new Set(f)].slice(0, 6).join(" | ") : "no fault"}`); await o.shot(`open-reader-${width}`); await o.done();
      const s = await at("sources", { width }); await dress(s); await s.tap(s.page.getByRole("button", { name: /United States/ }).first()); for (const n of ["Languages", "Browsers", "Regions, anywhere"]) await s.tap(s.page.getByRole("button", { name: new RegExp(`^${n}`) }).first()); await wait(300); r = await checkMock(s.page, ".adm-canvas", { pixels: true, palettes: WORN }); f = say(r); check(!f.length, `Where from with every row open at ${width}: ${f.length ? [...new Set(f)].slice(0, 6).join(" | ") : "no fault"}`); await s.shot(`open-sources-${width}`); await s.done();
    }
  },
  // Every view of the admin in the phone's frame, on a phone, a phone on its side and a tablet: nothing wider than the screen, one heading, its own name lit, the bar's buttons in reach, and the last thing on the page not under the bottom bar.
  async frame() {
    const { ADMIN_PAGES } = await import(`${process.env.TREE}/lib/admin/pages.ts`); const tabs = ADMIN_PAGES.flatMap((p) => p.views.map((v) => [v.tab, p.label])); const wrong = []; let seen = 0;
    const one = async ([width, height, tab, page]) => { const o = await at(tab, { width, height }); const m = await o.page.evaluate(() => { const vis = (e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"; const bar = document.querySelector(".adm-topbar"); const b = bar ? [...bar.querySelectorAll("button, a[href]")].filter(vis).map((x) => { const r = x.getBoundingClientRect(); const a = getComputedStyle(x, "::after"); return [x.getAttribute("aria-label") ?? x.innerText.trim(), Math.round(Math.max(r.width, parseFloat(a.width) || 0)), Math.round(Math.max(r.height, parseFloat(a.height) || 0))]; }) : []; const row = document.querySelector("[data-phone-views]"); return { wide: document.documentElement.scrollWidth, h1: [...document.querySelectorAll("h1")].filter(vis).map((x) => x.innerText.trim()), b, names: row ? [...row.querySelectorAll("button, a")].map((x) => x.innerText.trim()) : [], lit: row?.querySelector("[aria-current]")?.innerText.trim() ?? null, words: document.querySelector(".adm-canvas").innerText.length }; });
      seen++; const w = `${tab} at ${width}`; if (m.wide > width) wrong.push(`${w}: the page is ${m.wide} wide`); if (m.h1.length !== 1) wrong.push(`${w}: ${m.h1.length} headings (${m.h1.join(", ")})`); if (m.b.some((x) => x[1] < 44 || x[2] < 44)) wrong.push(`${w}: ${m.b.filter((x) => x[1] < 44 || x[2] < 44).map((x) => x.join(" ")).join(", ")}`); if (m.b.length < 3) wrong.push(`${w}: the bar holds ${m.b.map((x) => x[0]).join(", ") || "no button"}`); if (m.names.length && !m.lit) wrong.push(`${w}: no name lit of ${m.names.join(", ")}`); if (o.faults.length) wrong.push(`${w}: ${o.faults.join("; ").slice(0, 160)}`); if (m.words < 60) wrong.push(`${w}: nearly nothing on it`); void page; await o.page.screenshot({ path: `${OUT}/frame-${width}-${tab}.png` }); await o.done(); };
    const jobs = [[390, 844], [844, 390], [800, 1180]].flatMap(([w, h]) => tabs.map(([t, p]) => [w, h, t, p])); const lanes = [[], [], []]; jobs.forEach((j, k) => lanes[k % 3].push(j)); await Promise.all(lanes.map(async (l) => { for (const j of l) await one(j).catch((e) => wrong.push(`${j[2]} at ${j[0]}: ${String(e).split("\n")[0].slice(0, 140)}`)); }));
    check(!wrong.length, `the phone's frame on ${seen} screens (${tabs.length} views at 390, 844 on its side, and 800)${wrong.length ? `: ${wrong.length} wrong` : ": it holds"}`); for (const w of wrong) note(w);
  },
};
// Three of the faults in one picture, for whoever mends them (asked for by name alone).
async function picture() {
  const { createRequire } = await import("node:module"); const sharp = createRequire(`${process.env.TREE}/package.json`)("sharp"); const parts = []; const cut = async (o, y, h) => parts.push(await o.page.screenshot({ clip: { x: 0, y, width: 390, height: h } }));
  let o = await at("sources", { scale: 2 }); await o.pick("Over what time", "Today"); await o.settled(); await o.page.evaluate(() => { const h = [...document.querySelectorAll(".adm-canvas h2")].find((x) => x.innerText.trim() === "How they found us"); scrollTo(0, h.getBoundingClientRect().top + scrollY - 76); }); await wait(300); await cut(o, 0, 844); await o.done();
  o = await at("traffic", { scale: 2 }); const row = o.page.locator("[data-live-readers] button").nth(2); await o.tap(row); await wait(600); await cut(o, 0, 844); await o.done();
  await fault({ method: "GET", path: "/rest/v1/analytics_sessions", about: "last_seen=gt", when: "before", how: "500" }); o = await at("traffic", { scale: 2, store: { "purify:admin:attention": "x" } }); await o.page.evaluate(() => { const h = [...document.querySelectorAll(".adm-canvas dt")].find((x) => x.innerText.trim().startsWith("On the site now")); scrollTo(0, h.getBoundingClientRect().top + scrollY - 76); }); await wait(300); await cut(o, 0, 844); await o.done(); await faults([]);
  await sharp({ create: { width: 780 * 3 + 80, height: 1688, channels: 3, background: "#555" } }).composite(parts.map((input, k) => ({ input, left: k * 820, top: 0 }))).jpeg({ quality: 78 }).toFile(`${OUT}/check.jpg`); note(`${OUT}/check.jpg`);
}
if (only?.includes("picture")) await picture(); for (const k of Object.keys(WAYS).filter((x) => !only || only.includes(x))) await WAYS[k](); note(`pictures in ${OUT}`); await shut(); end();
