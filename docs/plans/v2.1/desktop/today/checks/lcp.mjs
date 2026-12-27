// When the first screen's picture and words are painted, on a slow phone's line (400 ms, 400 kbit/s a second and 1.6 Mbit/s), twice each.
import { createRequire } from "node:module";
const { chromium } = createRequire("/home/user/today-round/package.json")("playwright");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
for (const [name, lat, down] of [["fast line", 0, -1], ["slow 4G", 150, 200e3], ["slow 4G", 150, 200e3]]) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }), p = await c.newPage();
  if (down > 0) { const s = await c.newCDPSession(p); await s.send("Network.enable"); await s.send("Network.emulateNetworkConditions", { offline: false, latency: lat, downloadThroughput: down, uploadThroughput: down }); }
  await p.addInitScript(() => { window.__l = []; new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__l.push(["largest", Math.round(e.startTime), (e.element?.id || e.element?.dataset?.f || e.element?.className || "").slice(0, 30), (e.url || "").split("/").pop()]))).observe({ type: "largest-contentful-paint", buffered: true }); new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__l.push([e.name, Math.round(e.startTime)]))).observe({ type: "paint", buffered: true }); });
  await p.goto("http://localhost:3331/prayers/today", { waitUntil: "load", timeout: 90000 }); await p.waitForTimeout(1500);
  console.log(name, JSON.stringify(await p.evaluate(() => ({ marks: window.__l, picture: performance.getEntriesByType("resource").filter((r) => r.name.includes("/today/")).map((r) => [r.name.split("/").pop(), Math.round(r.startTime), Math.round(r.responseEnd)]) })))); await c.close();
}
await b.close();
