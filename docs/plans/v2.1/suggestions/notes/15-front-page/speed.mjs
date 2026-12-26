// How fast the front page shows, on a production build: today's and the new one, on a slow phone and on a computer.
//
//   node docs/plans/v2.1/suggestions/notes/15-front-page/speed.mjs <name>=<port> [<name>=<port> ...]
//
// Each page is opened RUNS times by a visitor who has never been here, the builds in turn, and the middle one is told.
// slow phone: 390 by 844 at twice the size, 1.6 megabits a second, 150 ms to and fro, a processor four times slower
// (Lighthouse's own slow phone). computer: 1440 by 900, 10 megabits, 40 ms.
// Told: the first thing seen, the largest thing seen and what it is, how much the page moves by itself, and what is
// asked for until everything has come, by kind, as it travels.
import { createRequire } from "node:module";

const require = createRequire(new URL("../../../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const RUNS = Number(process.env.RUNS ?? 5);
const PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const KINDS = {
  "slow phone": { over: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: PHONE }, down: 1600, wait: 150, cpu: 4 },
  computer: { over: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 }, down: 10_000, wait: 40, cpu: 1 },
};
const sites = process.argv.slice(2).map((s) => s.split("="));
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });

async function once(port, { over, down, wait, cpu }) {
  const ctx = await browser.newContext({ colorScheme: "dark", timezoneId: "America/New_York", locale: "en-US", ...over });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    window.__seen = { lcp: 0, what: "", cls: 0 };
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) window.__seen = { ...window.__seen, lcp: e.startTime, what: e.url ? e.url.slice(e.url.lastIndexOf("/") + 1, e.url.lastIndexOf("/") + 60) : (e.element?.innerText ?? e.element?.tagName ?? "").slice(0, 50) };
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__seen.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: wait, downloadThroughput: (down * 1000) / 8, uploadThroughput: (down * 1000) / 16 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
  const kinds = {}, of = new Map();
  cdp.on("Network.responseReceived", (e) => of.set(e.requestId, { type: e.type, url: e.response.url }));
  cdp.on("Network.loadingFinished", (e) => {
    const r = of.get(e.requestId);
    if (!r) return;
    const kind = { Document: "page", Stylesheet: "style", Script: "code", Font: "letters", Image: "pictures" }[r.type] ?? "other";
    kinds[kind] = (kinds[kind] ?? 0) + e.encodedDataLength;
  });
  await page.goto(`http://localhost:${port}/`, { waitUntil: "load", timeout: 90_000 });
  await page.waitForTimeout(2500);
  const seen = await page.evaluate(() => ({ ...window.__seen, fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0, nodes: document.querySelectorAll("*").length }));
  await ctx.close();
  return { ...seen, kinds, all: Object.values(kinds).reduce((a, b) => a + b, 0) };
}

const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
for (const [kind, how] of Object.entries(KINDS)) {
  const runs = Object.fromEntries(sites.map(([name]) => [name, []]));
  // A server's first answer is slower than the rest: one visit to each is not counted.
  for (const [, port] of sites) await once(port, how);
  for (let i = 0; i < RUNS; i++) for (const [name, port] of sites) runs[name].push(await once(port, how));
  console.log(`\n${kind}, ${how.down / 1000} megabits, ${how.wait} ms${how.cpu > 1 ? `, a processor ${how.cpu} times slower` : ""}: the middle of ${RUNS}`);
  for (const [name] of sites) {
    const r = runs[name];
    const kb = (k) => `${k} ${Math.round(middle(r.map((x) => x.kinds[k] ?? 0)) / 1024)}`;
    console.log(`  ${name.padEnd(8)} first seen ${(middle(r.map((x) => x.fcp)) / 1000).toFixed(2)} s   largest seen ${(middle(r.map((x) => x.lcp)) / 1000).toFixed(2)} s (${[...new Set(r.map((x) => x.what.replace(/\s+/g, " ")))].join(" / ")})   moves ${middle(r.map((x) => x.cls)).toFixed(3)}   KB: ${["page", "style", "code", "letters", "pictures", "other"].map(kb).join(", ")}; all ${Math.round(middle(r.map((x) => x.all)) / 1024)}   parts ${middle(r.map((x) => x.nodes))}`);
  }
}
await browser.close();
