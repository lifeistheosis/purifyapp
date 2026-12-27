// The admin on a computer, before and after, pixel by pixel: every view at 1032, 1280 and 1440, drawn from the same answers at the same moment.
// The first tree's run asks the site itself and keeps what it says in REC; the second is answered from it. Then compare.mjs beside this lays them over one another.
//   SHOTS=<a> REC=<file> node ../../gift/check/run.mjs <before> ../../traffic/check/before --built ; the same with SHOTS=<b> and the other tree ; node compare.mjs <a> <b>
import fs from "node:fs";
import { check, end, note, wait } from "../../gift/check/lib.mjs";
import { OUT, shut } from "../../gift/check/browser.mjs";
import { at } from "./lib.mjs";
import * as seed from "./seed.mjs";
await seed.seed(); await seed.tellLive();
const { ADMIN_PAGES } = await import(`${process.env.TREE}/lib/admin/pages.ts`); const [some, only] = (process.argv[2] ?? "").split("/"); const tabs = ADMIN_PAGES.flatMap((p) => p.views.map((v) => v.tab)).filter((t) => !only || only.split(",").includes(t)); const widths = (some || "1032,1280,1440").split(",").map(Number);
const REC = process.env.REC; const kept = fs.existsSync(REC) ? JSON.parse(fs.readFileSync(REC, "utf8")) : { at: Date.now(), answers: {} }; const first = !fs.existsSync(REC); const fresh = new Set();
// One answer for each address, whoever asks and whenever: what is written is not sent (a page of the admin that only stands there writes only what it was used for).
const routes = async (page) => { await page.clock.setFixedTime(kept.at); await page.route((u) => u.pathname.startsWith("/api/") || u.port === "54321", async (r) => {
  const q = r.request(); const u = new URL(q.url()); const key = `${q.method()} ${u.pathname}${u.search}`; if (q.method() !== "GET" && q.method() !== "HEAD") return r.fulfill({ status: 204, body: "" });
  if (!kept.answers[key]) { fresh.add(key); if (!first) return r.fulfill({ status: 599, body: "" }); try { const a = await r.fetch({ timeout: 20_000 }); kept.answers[key] = { status: a.status(), type: a.headers()["content-type"] ?? "application/json", body: (await a.body()).toString("base64") }; } catch { return r.abort().catch(() => {}); } }
  const a = kept.answers[key]; await r.fulfill({ status: a.status, contentType: a.type, headers: { "access-control-allow-origin": "*" }, body: Buffer.from(a.body, "base64") }).catch(() => {}); }); };
const STILL = "*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important} .adm-live-dot{animation:none!important}";
const shoot = async (o, name) => { await o.settled(); await o.page.addStyleTag({ content: STILL }).catch(() => {}); await wait(250); let last = 0; for (let k = 0, still = 0; k < 24 && still < 4; k++) { const now = await o.page.evaluate(() => document.documentElement.scrollHeight + document.querySelectorAll(".adm-canvas *").length * 1e6); still = now === last ? still + 1 : 0; last = now; await wait(250); } const h = await o.page.evaluate(() => Math.min(9000, Math.max(...[...document.querySelectorAll("html, .adm-canvas, main")].map((x) => x.scrollHeight), 900) + 200)); await o.page.setViewportSize({ width: o.width, height: h }); await wait(900); await o.page.screenshot({ path: `${OUT}/${name}.png` }); fs.writeFileSync(`${OUT}/${name}.txt`, await o.page.evaluate(() => document.body.innerText)); };
let done = 0; const walk = async (jobs) => { for (const [width, tab] of jobs) { const o = await at(tab, { width, height: 900, routes }); o.width = width; await shoot(o, `${width}-${tab}`); if (o.faults.length) note(`${width} ${tab}: ${o.faults.join("; ").slice(0, 200)}`); done++; await o.done(); } };
if (first) { const o = await at("traffic", { width: 1440, height: 900, routes }); for (const t of tabs) { await o.go(t); await wait(200); } await o.done(); }
const jobs = widths.flatMap((w) => tabs.map((t) => [w, t])); const lanes = [[], [], []]; jobs.forEach((j, k) => lanes[k % 3].push(j)); await Promise.all(lanes.map(walk));
if (first) fs.writeFileSync(REC, JSON.stringify(kept)); check(done === jobs.length, `${done} screens (${tabs.length} views at ${widths.join(", ")}) in ${OUT}; ${Object.keys(kept.answers).length} answers kept${first ? "" : `; asked for and not in the first tree's: ${[...fresh].join(", ") || "nothing"}`}`);
await shut(); end();
