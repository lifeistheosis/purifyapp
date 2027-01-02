// A film strip of something done on the page, from the browser's own frames: what a reader sees between two states.
//   APP_TREE=… APP_OUT=<an export> PICS=<folder> node film.mjs <name> [what] [look] [rate] [0,60,120,…]
// what: "open" (a card into its page), "back" (and back again), "chip" (another choice), "half" (the two halves), "row" (the saint of the day's row).
import fs from "node:fs"; import { createRequire } from "node:module";
import { launch, openApp, sheet, TREE, PICS, sleep } from "../../../system/checks/lib.mjs"; import { community, DAY, NOW, ID } from "./sample.mjs";
const sharp = createRequire(`${TREE}/package.json`)("sharp");
const [name, what = "open", look = "default", rate = "1", at = "0,40,80,120,160,200,260,340,420,520"] = process.argv.slice(2); const AT = at.split(",").map(Number);
const b = await launch(); const a = await openApp(b, "/community/", { day: DAY, time: "09:20", answers: community(NOW), look: look === "default" ? null : look, scale: 1, reduce: Boolean(process.env.REDUCE), wait: 3200 }); const { page, cdp } = a;
await page.evaluate(() => { const t = Date.now(), from = performance.now(); Date.now = () => t + performance.now() - from; });
const mid = (q, nth = 0) => page.evaluate(([q, nth]) => { const e = [...document.querySelectorAll(q)].filter((e) => e.getClientRects().length)[nth]; if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, [q, nth]);
const words = (w) => page.evaluate((w) => { const e = [...document.querySelectorAll("button, a")].find((e) => e.getClientRects().length && (e.textContent ?? "").trim() === w); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, w);
const card = (id) => page.evaluate((id) => { const e = document.querySelector(`article[data-post="${id}"]`); e.scrollIntoView({ block: "center", behavior: "instant" }); const r = e.getBoundingClientRect(); return { x: r.left + r.width * 0.6, y: r.top + Math.min(r.height * 0.45, 170) }; }, id);
const tap = async (p) => { await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [p] }); await sleep(50); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); };
let p;
if (what === "chip") p = await words("Discussion"); else if (what === "half") p = await words("Pray together"); else if (what === "row") p = await mid(`a[data-post="${ID.feast}"]`); else p = await card(process.env.POST ? ID[process.env.POST] : ID.long);
if (what === "back") { await tap(p); await sleep(1500); p = await mid('[data-back-bar] button'); }
if (!p) { console.log("nothing to tap"); process.exit(1); }
await sleep(700); if (+rate > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: +rate });
await b.startTracing(page, { screenshots: true, categories: ["disabled-by-default-devtools.screenshot", "devtools.timeline"] }); await sleep(120); await page.evaluate(() => console.timeStamp("from"));
await tap(p); await sleep(AT.at(-1) + 400); const raw = JSON.parse((await b.stopTracing()).toString("utf8")); const ev = Array.isArray(raw) ? raw : raw.traceEvents; const from = ev.filter((e) => e.name === "TimeStamp" && e.args?.data?.message === "from").at(-1).ts;
const shots = ev.filter((e) => e.name === "Screenshot" && e.args?.snapshot).map((e) => [(e.ts - from) / 1000, e.args.snapshot]); console.log(`${name}: ${shots.length} frames`);
const out = []; for (const t of AT) { const s = shots.filter((q) => q[0] <= t + 8).at(-1) ?? shots[0]; const f = `${PICS}/f-${name}-${t}.png`; await sharp(Buffer.from(s[1], "base64")).png().toFile(f); out.push([`${t} ms`, f]); }
await sheet(b, out, `${PICS}/film-${name}.png`, { cols: 5, w: 300, cap: 668 }); for (const [, f] of out) fs.rmSync(f); await b.close(); console.log(`${PICS}/film-${name}.png`);
