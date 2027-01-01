// Where the script's time goes while Community opens: the processor's own record, by function and by file.   APP_OUT=… AGAIN=1 node who.mjs
import { launch, open, go } from "../open.mjs"; import fs from "node:fs";
const b = await launch(); const { page, cdp, ctx } = await open(b, { reader: "catherine", reduce: false, hold: (w, p) => (/\/api\/community\//.test(p) ? 200 : 0) }); page.setDefaultTimeout(15000);
await go(page, "/discover/"); await page.waitForFunction(() => performance.now() > 8000, null, { timeout: 20000 });
const door = page.locator('a[href="/community/"]').first(); const enter = async () => { await door.scrollIntoViewIfNeeded(); await page.waitForTimeout(500); await door.tap(); };
if (process.env.AGAIN) { await enter(); await page.waitForFunction(() => document.querySelectorAll("article").length > 7); await page.waitForTimeout(2500); await page.locator('[data-tab-bar] a[href="/discover/"]').first().tap(); await page.waitForFunction(() => location.pathname.startsWith("/discover")); await page.waitForTimeout(1500); }
await door.scrollIntoViewIfNeeded(); await page.waitForTimeout(500); await cdp.send("Profiler.enable"); await cdp.send("Profiler.setSamplingInterval", { interval: 200 }); await cdp.send("Emulation.setCPUThrottlingRate", { rate: +(process.env.RATE ?? 6) }); await cdp.send("Profiler.start");
await door.tap(); await page.waitForFunction(() => document.querySelectorAll("article").length > 7); if (!process.env.FIRST) await page.waitForTimeout(1500); const { profile } = await cdp.send("Profiler.stop"); await ctx.close(); await b.close();
const by = new Map(), nodes = new Map(profile.nodes.map((n) => [n.id, n])); const dt = profile.timeDeltas; const self = new Map(); profile.samples.forEach((id, i) => self.set(id, (self.get(id) ?? 0) + (dt[i] ?? 0)));
const parent = new Map(); for (const n of profile.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
const name = (n) => `${n.callFrame.functionName || "(anonymous)"} ${n.callFrame.url.split("/").pop()}:${n.callFrame.lineNumber}:${n.callFrame.columnNumber}`;
const total = new Map(); for (const [id, t] of self) { const n = nodes.get(id); by.set(name(n), (by.get(name(n)) ?? 0) + t); const seen = new Set(); for (let p = id; p !== undefined; p = parent.get(p)) { const k = name(nodes.get(p)); if (!seen.has(k)) { seen.add(k); total.set(k, (total.get(k) ?? 0) + t); } } }
const top = (m, n) => [...m].filter(([k]) => !/^\((idle|program|root)/.test(k)).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => `${(v / 1000).toFixed(1).padStart(7)} ms  ${k}`).join("\n");
console.log("SELF\n" + top(by, 32)); console.log("WITH ALL THEY CALL\n" + top(total, +(process.env.N ?? 60)));
