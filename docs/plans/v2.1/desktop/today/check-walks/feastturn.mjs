import { frames } from "./frames.mjs";
const jobs = [
  ["Theophany ends between the script and React, phone", { day: "2027-01-07T04:59:58Z", turn: 3000 }],
  ["the same, computer", { day: "2027-01-07T04:59:58Z", turn: 3000, kind: "d1440" }],
  ["Theophany in the evening, no turn", { day: "2027-01-07T01:00:00Z" }],
  ["Theophany in the evening, computer", { day: "2027-01-07T01:00:00Z", kind: "d1440" }],
];
await Promise.all(jobs.map(async ([n, j], i) => { const r = await frames({ site: "round", ...j }); const e = await r.o.page.evaluate(() => ({ title: document.querySelector("#today-first h1")?.innerText.replace(/\n/g, " / "), all: document.getElementById("today-first").innerText.replace(/\s*\n+\s*/g, " | ").slice(0, 260), long: document.querySelector("#today-first [data-f=title]").hasAttribute("data-long") })); await r.o.page.screenshot({ path: `out/feast-${i}.png` }); console.log(`== ${n}${r.turned ? " (turned)" : ""}\n   ${r.f.filter((f) => f[1].startsWith("date")).map((f) => f.join(" ").slice(0, 220)).join("\n   ")}\n   END ${JSON.stringify(e)}`); await r.o.ctx.close(); }));
process.exit(0);
