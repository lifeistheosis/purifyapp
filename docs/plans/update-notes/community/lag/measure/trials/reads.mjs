// What the kept copy costs each time the app looks for its session: readLocalSessionUser reads the value of every key. The processor slowed six times.
import { launch, open, go } from "../open.mjs";
const KEY = "purify:community.last"; const b = await launch(); const first = await (async () => { const a = await open(b, { reader: "catherine", reduce: false }); await go(a.page, "/community/"); await a.page.waitForFunction((k) => localStorage.getItem(k), KEY, { timeout: 20000 }); await a.page.waitForTimeout(600); const v = await a.page.evaluate((k) => localStorage.getItem(k), KEY); await a.ctx.close(); return v; })();
for (const [name, store] of [["without the copy", {}], ["with the copy", { [KEY]: first }], ["without the copy", {}], ["with the copy", { [KEY]: first }]]) {
  const a = await open(b, { reader: "catherine", reduce: false, store });
  await a.page.addInitScript((k) => { window.__n = 0; window.__ms = 0; window.__all = 0; window.__allN = 0; const real = Storage.prototype.getItem; Storage.prototype.getItem = function (x) { const t = performance.now(); const v = real.call(this, x); const d = performance.now() - t; window.__all += d; window.__allN++; if (x === k) { window.__n++; window.__ms += d; } return v; }; }, KEY);
  await a.cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 }); await go(a.page, "/community/"); await a.page.waitForFunction(() => document.querySelectorAll("article").length > 5, null, { timeout: 30000 }); await a.page.waitForTimeout(2500);
  const one = await a.page.evaluate((k) => { const t = performance.now(); let n = 0; for (let i = 0; i < 1000; i++) n += (localStorage.getItem(k) ?? "").length; return [(performance.now() - t) / 1000, n / 1000]; }, KEY);
  console.log(name.padEnd(18), await a.page.evaluate(() => `reads of it ${window.__n} (${window.__ms.toFixed(1)} ms); all reads ${window.__allN} (${window.__all.toFixed(1)} ms)`), `| one read ${(one[0] * 1000).toFixed(1)} us of ${one[1]} letters`); await a.ctx.close();
}
await b.close();
