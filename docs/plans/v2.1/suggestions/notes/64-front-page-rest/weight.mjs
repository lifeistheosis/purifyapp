// What travels to a visitor who has not moved, all of it: the background worker is off, so nothing it fetches hides.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
const ports = process.argv.slice(2).map((s) => s.split("="));
for (const [name, port] of ports) for (const [n, w, h, dpr, mob, slow] of [["phone slow", 390, 844, 2, true, true], ["phone", 390, 844, 2, true, false], ["computer", 1440, 900, 1, false, false]]) {
  const c = await b.newContext({ serviceWorkers: "block", viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: mob, hasTouch: mob, colorScheme: "dark", ...(mob ? { userAgent: PHONE } : {}) });
  const p = await c.newPage(); const cdp = await c.newCDPSession(p); await cdp.send("Network.enable");
  if (slow) { await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 100000 }); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); }
  const all = new Map(); let t0 = 0;
  cdp.on("Network.requestWillBeSent", (e) => { t0 ||= e.timestamp; all.set(e.requestId, { u: e.request.url.replace(/^https?:\/\/[^/]+/, "").replace(/_next\/image\?url=/, "").slice(0, 80), t: e.type, a: e.timestamp - t0 }); });
  cdp.on("Network.loadingFinished", (e) => { const r = all.get(e.requestId); if (r) { r.z = e.timestamp - t0; r.n = e.encodedDataLength; } });
  await p.goto(`http://localhost:${port}/`, { waitUntil: "load" }); await p.waitForTimeout(Number(process.env.STAY ?? (slow ? 14000 : 6000)));
  const list = [...all.values()]; const by = {}; for (const r of list) by[r.t] = (by[r.t] ?? 0) + (r.n ?? 0) / 1024;
  console.log(`== ${name}, ${n}: ${Math.round(list.reduce((x, r) => x + (r.n ?? 0), 0) / 1024)} KB, all come at ${Math.max(...list.filter((r) => r.z).map((r) => r.z)).toFixed(1)} s  ${Object.entries(by).map(([k, v]) => `${k} ${Math.round(v)}`).join(", ")}`);
  if (process.env.LIST) for (const r of list.filter((r) => r.t === "Image" && r.n > 2000).sort((x, y) => x.a - y.a)) console.log(`   ${r.a.toFixed(1)} to ${r.z?.toFixed(1) ?? "?"} s  ${Math.round(r.n / 1024)} KB  ${r.u}`);
  await c.close();
}
await b.close();
