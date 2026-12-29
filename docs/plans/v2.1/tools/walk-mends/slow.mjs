// slow.mjs: what holds a live page's load event: the longest requests, on two pages, one after the other
import { createRequire } from "node:module";
const { chromium } = createRequire("/home/user/purifyapp/")("playwright");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
for (const [base, path] of [["https://purifyapp.net", "/"], ["https://purifyapp.net", "/prayers/today"], ["http://localhost:3188", "/"]]) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }); await ctx.route("**/api/track**", (r) => r.abort()); const p = await ctx.newPage(); const t = Date.now();
  await p.goto(base + path, { waitUntil: "load", timeout: 30000 }); const at = Date.now() - t;
  const r = await p.evaluate(() => { const n = performance.getEntriesByType("navigation")[0]; return { ttfb: Math.round(n.responseStart), dom: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventStart), n: performance.getEntriesByType("resource").length, kB: Math.round(performance.getEntriesByType("resource").reduce((s, e) => s + e.transferSize, 0) / 1024), lcp: 0, last: performance.getEntriesByType("resource").filter((e) => e.startTime < n.loadEventStart).sort((a, c) => c.responseEnd - a.responseEnd).slice(0, 6).map((e) => `${Math.round(e.startTime)}-${Math.round(e.responseEnd)} ${Math.round(e.transferSize / 1024)}kB ${e.name.replace(/^https?:\/\/[^/]*/, "").slice(0, 80)}`) }; });
  console.log(base.slice(8, 24), path, at, "ms", JSON.stringify({ ...r, last: undefined })); console.log("   " + r.last.join("\n   ")); await ctx.close();
}
await b.close();
