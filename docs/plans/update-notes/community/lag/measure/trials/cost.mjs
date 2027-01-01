// What the look at the kept copy costs as the app starts (letGoOfOldFeed: one read, one parse). The processor slowed six times.
import { launch, open, go } from "../open.mjs";
const KEY = "purify:community.last"; const b = await launch(); const a = await open(b, { reader: "catherine", reduce: false }); await go(a.page, "/community/"); await a.page.waitForFunction((k) => localStorage.getItem(k), KEY, { timeout: 20000 }); await a.page.waitForTimeout(3000); await a.cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
for (let r = 0; r < 3; r++) console.log(await a.page.evaluate((k) => { const ms = []; for (let i = 0; i < 40; i++) { const t = performance.now(); const o = JSON.parse(localStorage.getItem(k)); ms.push(performance.now() - t); if (!o.posts) throw 0; } ms.sort((x, y) => x - y); return `one look: the middle ${ms[20].toFixed(2)} ms, the longest ${ms.at(-1).toFixed(2)} ms, ${Math.round(localStorage.getItem(k).length / 1024)} KB`; }, KEY));
await b.close();
