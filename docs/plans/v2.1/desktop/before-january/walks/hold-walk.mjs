// The card's place on a reader's second visit: does Today move as it comes? Opened once (so the device keeps the words), then loaded again.
//   node hold-walk.mjs <kinds>
import fs from "node:fs";
const { launch, open, pool, settle } = await import("/home/user/checker/house/walk/lib.mjs"); const { WHO, END } = await import("/home/user/checker/tests/week-walk.mjs");
const browser = await launch(); let bad = 0; const ven = { viewport: { width: 434, height: 964 }, deviceScaleFactor: 2.8125 };
const size = (w, h) => ({ kind: "t820", over: { viewport: { width: w, height: h } } }); const KIND = { 320: { kind: "p320" }, 360: { kind: "p360" }, 390: { kind: "p390" }, 434: { kind: "p430", over: ven }, 768: { kind: "t768" }, 820: { kind: "t820" }, 1024: { kind: "t1024" }, 1280: { kind: "d1280" }, 1440: { kind: "d1440" }, 1920: { kind: "d1920" }, "390ar": { kind: "p390", lang: "ar" }, "390de": { kind: "p390", lang: "de" }, "820ar": { kind: "t820", lang: "ar" }, "1440ar": { kind: "d1440", lang: "ar" }, 560: size(560, 900), 700: size(700, 1000), 744: { kind: "t744" }, 912: size(912, 1368), 964: { kind: "land", over: { viewport: { width: 964, height: 434 }, deviceScaleFactor: 2 } }, 1023: { kind: "d1440", over: { viewport: { width: 1023, height: 800 } } } };
const plan = ["whatIsPrayer", "afterChalcedon", "gospelJohn", "schism", "signOfCross", "creed", "churchYear"]; const at = (d) => `${d}T10:00:00-05:00`;
// [name, week on the first visit, the first visit's day, what changes before the second, the second's day]
const S = [
  ["a day waits, the same day again", { at: 0, day: null, passed: 0, plan }, "2027-01-01", null, "2027-01-01"],
  ["a long name waits, seen first the day before", { at: 0, day: null, passed: 0, plan }, "2027-01-01", { at: 1, day: "2027-01-01", passed: 0, plan }, "2027-01-02"],
  ["a day is kept", { at: 2, day: "2026-12-31", passed: 0, plan }, "2027-01-01", { at: 3, day: "2027-01-01", passed: 0, plan }, "2027-01-01"],
  ["the week's end", { at: 6, day: "2026-12-31", passed: 0, plan }, "2027-01-01", { at: 7, day: "2027-01-01", passed: 0, closed: true, plan }, "2027-01-01"],
];
const jobs = []; for (const k of process.argv[2].split(",")) for (const s of S) jobs.push([k, s]);
await pool(jobs, 4, async ([k, [name, w1, d1, w2, d2]]) => {
  const o = await open(browser, { site: "round", path: "/prayers/today", wait: 1300, ...KIND[k], day: at(d1), store: { ...WHO, "purify:week": JSON.stringify(w1) } }); await o.page.locator("[data-week-on-today] .week-card").waitFor(); const keep = await o.page.evaluate(() => Object.fromEntries(Object.entries(localStorage))); await o.ctx.close();
  if (w2) keep["purify:week"] = JSON.stringify(w2); if (!keep["purify:week.hold"]) { bad++; console.log(`NO  ${k} ${name}: nothing was kept for the next visit`); return; }
  // The held place is measured before the page wakes: its scripts are held back for the first look.
  const held = await open(browser, { site: "round", path: "/prayers/today", wait: 900, ...KIND[k], day: at(d2), store: keep, route: (ctx) => ctx.route(/\/_next\/static\/chunks\/.*\.js/, (r) => r.abort()) }); const place = await held.page.evaluate(() => { const p = document.querySelector("[data-week-place] [data-week-unseen=week]"); return p ? { h: +p.getBoundingClientRect().height.toFixed(1), slot: +document.querySelector("[data-week-slot]").getBoundingClientRect().height.toFixed(1), seen: getComputedStyle(p).visibility } : null; }); await held.ctx.close();
  const n = await open(browser, { site: "round", path: "/prayers/today", wait: 1600, ...KIND[k], day: at(d2), store: keep }); await n.page.locator("[data-week-on-today] .week-card").waitFor(); await settle(n.page, 900);
  const g = await n.page.evaluate(() => ({ h: +document.querySelector("[data-week-on-today] .week-card").getBoundingClientRect().height.toFixed(1), slot: +document.querySelector("[data-week-slot]").getBoundingClientRect().height.toFixed(1), cls: +(window.__clsTotal ?? 0).toFixed(4), moved: (window.__cls ?? []).filter((m) => m.v > 0.0005), title: document.querySelector("[data-week-on-today] .week-card-title").innerText, mark: document.documentElement.hasAttribute("data-week-hold") })); await n.ctx.close();
  const ok = place && Math.abs(place.h - g.h) < 1 && g.cls < 0.002 && !g.mark; if (!ok) bad++; console.log(`${ok ? "yes" : "NO "} ${k} ${name} ("${g.title.replace(/\n/g, " ")}"): held ${place?.h} tall, unseen (${place?.seen}), the card ${g.h}, moved ${g.cls}${ok ? "" : " " + JSON.stringify(g.moved).slice(0, 420)}`);
});
console.log(bad ? `${bad} NO` : "all yes"); await browser.close();
