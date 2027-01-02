// A page left open while the hour turns, and the nights the clocks change.
import * as L from "../lib.mjs"; import { WITH_PLUGS } from "../plugs.mjs";
const b = await L.launch();
const read = (page) => page.evaluate(() => { const m = document.querySelector("main") ?? document.body; const g = /(good (morning|afternoon|evening))/i.exec(m.innerText)?.[0] ?? ""; const l = [...m.querySelectorAll("a[href*='/prayers/']")].filter((e) => e.getClientRects().length).map((e) => e.getAttribute("href").replace("/prayers", "").replace(/\/$/, "")).filter((x) => /morning|midday|evening/.test(x)).slice(0, 3); return `${new Date().toTimeString().slice(0, 8)} ${g} ${l.join(" ")}`; });
const rows = [];
async function turn(name, day, path, tz = "America/New_York") { const a = await L.open(b, path, { day, tz, wait: 3000, scale: 1, init: WITH_PLUGS }); const before = await read(a.page); await L.sleep(Number(process.env.STAY ?? 11000)); const after = await read(a.page); rows.push(`${name} ${path}: ${before}  ->  ${after}`); await a.ctx.close(); }
const jobs = [];
for (const path of ["/", "/prayers/", "/prayers/today/"]) { jobs.push(["11:00", "2027-01-02T10:59:50-05:00", path]); jobs.push(["17:00", "2027-01-02T16:59:50-05:00", path]); }
jobs.push(["4:00", "2027-01-02T03:59:50-05:00", "/"]);
jobs.push(["spring NY 1:59>3:00", "2027-03-14T01:59:50-05:00", "/"], ["spring NY 3:59>4:00", "2027-03-14T03:59:50-04:00", "/"], ["autumn NY 1:59>1:00", "2027-11-07T01:59:50-04:00", "/"], ["autumn NY 3:59>4:00", "2027-11-07T03:59:50-05:00", "/"], ["spring Berlin 10:59", "2027-03-28T10:59:50+02:00", "/", "Europe/Berlin"], ["Beirut midnight gap", "2027-03-27T23:59:50+02:00", "/", "Asia/Beirut"]);
await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) { const j = jobs.shift(); try { await turn(...j); } catch (e) { rows.push(`${j.join(" ")} BROKE ${String(e.message).slice(0, 200)}`); } } })); await b.close(); console.log(rows.sort().join("\n"));
