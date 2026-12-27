import { createRequire } from "node:module";
const { chromium } = createRequire("/home/user/today-three/package.json")("playwright");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
const [url, n = 6, slow] = process.argv.slice(2);
const all = await Promise.all(Array.from({ length: +n }, async (_, i) => { await new Promise((r) => setTimeout(r, i * 250));
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const p = await c.newPage();
  if (slow) { const s = await c.newCDPSession(p); await s.send("Network.enable"); await s.send("Network.emulateNetworkConditions", { offline: false, latency: 400, downloadThroughput: 50e3, uploadThroughput: 30e3 }); }
  await p.addInitScript(() => { window.__c = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__c.push([+e.value.toFixed(4), Math.round(e.startTime), e.sources.map((s) => (s.node?.id || s.node?.className?.slice?.(0, 40)) + ` ${s.previousRect.y | 0}>${s.currentRect.y | 0}`).join("; ")]); }).observe({ type: "layout-shift", buffered: true }); });
  await p.goto(url, { waitUntil: "load", timeout: 90000 }); await p.waitForTimeout(3000); const r = await p.evaluate(() => window.__c); await c.close(); return JSON.stringify(r).slice(0, 400); }));
console.log(url, slow ?? ""); all.forEach((r) => console.log("  ", r)); await b.close();
