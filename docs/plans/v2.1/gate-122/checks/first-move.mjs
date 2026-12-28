// first-move.mjs <name> : the first frames of a pull by the handle, as numbers
import { launch, his, sleep, film, cut, SHEET } from "./lib.mjs"; import { OPEN } from "./open.mjs";
const b = await launch(); const o = OPEN[process.argv[2] ?? "more"]; const a = await his(b, o.page, { ...o.how, wait: 1800 }); await o.open(a); await sleep(400);
await a.page.evaluate(() => { window.__log = []; for (const n of ["pointerdown", "pointermove", "touchstart", "touchmove", "pointercancel", "pointerup", "touchend"]) window.addEventListener(n, (e) => window.__log.push([n, Math.round(performance.now()), +(e.clientY ?? e.touches[0]?.clientY ?? 0).toFixed(1)]), { capture: true, passive: true }); });
const y = await a.page.evaluate((s) => new Function(`return (${s})`)()().getBoundingClientRect().top, SHEET.panel);
await film(a.page, { p: SHEET.panel }); await a.t.down(217, y + 13); await sleep(40); await a.t.to(217, y + 13 + 60, 250); await sleep(60); await a.t.up(4); const rows = await cut(a.page);
console.log(rows.slice(0, 16).map((r) => `${r.t} finger ${r.fy} top ${r.p?.[1]} diff ${(r.p?.[1] - r.fy).toFixed(1)}`).join("\n")); console.log((await a.page.evaluate(() => window.__log)).slice(0, 14).map((e) => e.join(" ")).join("\n")); await b.close();
