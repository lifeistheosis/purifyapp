// wslow.mjs <tag> <who> <rate> : Wrapped on a phone slowed <rate> times: frames in each flight, and the longest wait
const L = await import("../lib.mjs"); const [tag, who, rate] = process.argv.slice(2); const ROW = { you: 0, full: 1, week: 2, other: 3, none: 4 };
const b = await L.launch(); const a = await L.open(b, "/wrapped/", { reader: null, wait: 1500, scale: 1, init: process.env.SLOWDEV ? `Object.defineProperty(navigator,"deviceMemory",{get:()=>2});Object.defineProperty(navigator,"hardwareConcurrency",{get:()=>4});` : undefined }); await L.go(a.page, "/wrapped/"); await L.sleep(1200);
await a.cdp.send("Emulation.setCPUThrottlingRate", { rate: +rate });
await a.page.evaluate(() => { window.__f = []; let last = performance.now(); const go = (t) => { const e = document.querySelector(".wrapped"); window.__f.push([e?.dataset.place ?? "-", performance.now() - last]); last = performance.now(); requestAnimationFrame(go); }; requestAnimationFrame(go); });
const r = await a.page.locator("section li button").nth(ROW[who]).boundingBox(); await a.t.down(200, r.y + r.height / 2); await L.sleep(50); await a.t.up(0); await a.page.waitForSelector(".wrapped"); await L.sleep(7600);
await L.sleep(62000);
const f = await a.page.evaluate(() => window.__f); const by = new Map(); for (const [p, ms] of f) { if (p === "-") continue; const l = by.get(p) ?? []; l.push(ms); by.set(p, l); }
console.log(`${tag} ${who} slowed ${rate}`); for (const [p, l] of by) { const s = l.reduce((x, y) => x + y, 0); const sorted = [...l].sort((x, y) => x - y); console.log(`${p.padEnd(5)} ${(l.length / s * 1000).toFixed(0).padStart(3)} a second, middle ${sorted[l.length >> 1].toFixed(0)} ms, longest ${sorted.at(-1).toFixed(0)} ms`); }
await a.ctx.close(); await b.close();
