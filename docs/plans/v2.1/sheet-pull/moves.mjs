// Six ways a hand moves the sheet; for each, what the edge did frame by frame.
import { launch, phone, openBell, rest, Finger, watch, stop, sleep } from "./lib.mjs"; import fs from "node:fs";
const [WEB, NAME = "121", THR = "1"] = process.argv.slice(2); const b = await launch(); const all = {};
// The biggest step the edge took between two frames while no finger moved that far (a jump), and frames.
const steps = (f) => { let j = 0, at = 0; for (let i = 1; i < f.length; i++) { const d = Math.abs(f[i][1] - f[i - 1][1]); if (d > j) { j = d; at = f[i][0]; } } return `${f.length} frames, biggest step ${j.toFixed(0)} px at ${at.toFixed(0)} ms`; };
async function one(name, run) { const { c, page, cdp, said } = await phone(b, WEB); if (THR !== "1") await cdp.send("Emulation.setCPUThrottlingRate", { rate: +THR }); await openBell(page); const f = new Finger(cdp); await watch(page); const notes = await run({ page, f, cdp }); const film = await stop(page); all[name] = film; console.log(`\n${name}: ${steps(film)}\n   ${notes.join("\n   ")}\n   ended ${JSON.stringify(await rest(page))}${said.filter((s) => !/plugin/.test(s)).join(" ")}`); await c.close(); }
const at = async (page) => (await rest(page))?.top;
await Promise.all([
  one("1. caught while it rises", async ({ page, f }) => { const n = []; await f.down(200, 385); await f.to(300, 60); await f.up(); await sleep(70); const before = await at(page); await f.down(200, before + 20); const after = await at(page); n.push(`let go at 85 up; 70 ms later its edge was at ${before}; a finger laid on it: ${after} (${(after - before).toFixed(0)} px jump)`); await f.to(before + 40, 100); n.push(`finger 20 down: ${await at(page)}`); await f.up(); await sleep(600); return n; }),
  one("2. caught while it settles down", async ({ page, f }) => { const n = []; await f.down(200, 385); await f.to(150, 200); await f.up(); await sleep(600); n.push(`full at ${await at(page)}`); await f.down(200, 185); await f.to(260, 90); await f.up(); await sleep(70); const before = await at(page); await f.down(200, (before ?? 300) + 20); const after = await at(page); n.push(`pulled 75 down and let go; 70 ms later ${before}; finger laid on it: ${after} (${(after - before).toFixed(0)} px jump)`); await f.up(); await sleep(600); return n; }),
]);
await Promise.all([
  one("3. pulled by its picture, up", async ({ page, f }) => { const n = []; await f.down(200, 600); await f.to(400, 300); n.push(`finger 200 up: edge at ${await at(page)} (from 361.7)`); await f.to(300, 150); n.push(`300 up: ${await at(page)}`); await f.up(); await sleep(600); return n; }),
  one("4. pulled by its picture, down slowly and back", async ({ page, f }) => { const n = []; await f.down(200, 600); await f.to(660, 500); n.push(`60 down: ${await at(page)}`); await f.to(600, 400); n.push(`back: ${await at(page)}`); await f.up(); await sleep(600); n.push(`rest ${await at(page)}`); await f.down(200, 600); await f.to(700, 700); await sleep(150); await f.up(); await sleep(100); n.push(`100 down slowly, held, let go: ${JSON.stringify(await rest(page))}`); await sleep(500); return n; }),
]);
await Promise.all([
  one("5. up and down without letting go, five times", async ({ page, f }) => { const n = []; await f.down(200, 385); for (let i = 0; i < 5; i++) { await f.to(205, 180); await f.to(430, 180); } await f.to(385, 100); n.push(`back where it began: ${await at(page)}`); await f.up(); await sleep(600); return n; }),
  one("6. fast flicks up, down, up", async ({ page, f }) => { const n = []; await f.down(200, 385); await f.to(285, 70); await f.up(); await sleep(150); n.push(`after a flick up: ${await at(page)}`); await f.down(200, 250); await f.to(330, 70); await f.up(); await sleep(150); n.push(`after a flick down: ${JSON.stringify(await rest(page))}`); await sleep(500); return n; }),
]);
fs.writeFileSync(`${process.env.OUT ?? "/tmp"}/moves-${NAME}.json`, JSON.stringify(all)); await b.close();
