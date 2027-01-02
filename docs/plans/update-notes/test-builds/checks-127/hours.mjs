// node n7/hours.mjs <part 0|1>: Prayers at each hour and in each season
import * as L from "/home/user/chk/lib.mjs"; import fs from "node:fs";
const part = Number(process.argv[2] ?? 0);
const rule = { morning: { on: true, items: ["trisagion"], custom: [] } };
const CASES = [
  ["h0330", "2027-01-02T03:30:00-05:00"], ["h0410", "2027-01-02T04:10:00-05:00"], ["h1105", "2027-01-02T11:05:00-05:00"], ["h1705", "2027-01-02T17:05:00-05:00"], ["h2330", "2027-01-02T23:30:00-05:00"],
  ["lent-clean", "2027-03-15T09:00:00-04:00"], ["lent-wed", "2027-04-28T09:00:00-04:00"], ["thursday", "2027-04-29T09:00:00-04:00"], ["pascha", "2027-05-02T09:00:00-04:00"], ["day39", "2027-06-09T09:00:00-04:00"], ["ascension", "2027-06-10T09:00:00-04:00"],
  ["kept", "2027-01-02T08:10:00-05:00", { "purify.prayers.morning.dates": JSON.stringify(["2027-01-02"]) }],
].filter((_, i) => i % 2 === part);
const b = await L.launch(); const out = [];
for (const [n, day, store] of CASES) { const a = await L.open(b, "/prayers/", { day, store: store ?? {}, wait: 2200 }); const s = await a.page.evaluate(() => { const r = document.querySelector(".ph-trip"); return { at: new Date().toString().slice(0, 21), lit: r.dataset.lit, now: r.dataset.now, says: [...r.querySelectorAll(".ph-says > div")].filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true })).map((e) => e.innerText.replace(/\s*\n\s*/g, " | ")), groups: [...document.querySelectorAll(".ph-group")].map((g) => `${g.querySelector("h3").innerText}: ${[...g.querySelectorAll("li a")].map((x) => x.innerText.split("\n")[0]).join(", ")}`) }; }); out.push([n, s]); await a.shot(`n7/hr-${n}`); await a.page.evaluate(() => document.querySelector("[data-prayer-book]")?.scrollIntoView({ block: "start", behavior: "instant" })); await L.sleep(500); await L.still(a.page); if (/lent|pascha|thursday|kept/.test(n)) await a.shot(`n7/hr-${n}-book`); await a.ctx.close(); }
await b.close(); console.log(JSON.stringify(out, null, 0).replace(/\],\["/g, "],\n[\"")); process.exit(0);
