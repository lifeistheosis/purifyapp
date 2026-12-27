// What a first visit to Today loads on a phone, before anything is touched. Text is counted as gzip makes it, on both sides.
import zlib from "node:zlib";
import { createRequire } from "node:module";
const { chromium } = createRequire("/home/user/today-round/package.json")("playwright");
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
for (const url of process.argv.slice(2)) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, timezoneId: "America/New_York", colorScheme: "dark" });
  const page = await ctx.newPage(); const got = [];
  page.on("response", (r) => got.push((async () => { try { const b = await r.body(); const ty = r.request().resourceType(); const text = !["image", "font", "media"].includes(ty); return { ty, u: r.url(), n: text ? zlib.gzipSync(b).length : b.length }; } catch { return null; } })()));
  await page.goto(url, { waitUntil: "load", timeout: 60000 }); await page.waitForTimeout(6000);
  const all = (await Promise.all(got)).filter(Boolean); const sum = {};
  for (const a of all) sum[a.ty] = (sum[a.ty] ?? 0) + a.n;
  console.log(url.replace(/localhost:\d+/, "build"), Object.entries(sum).map(([k, v]) => `${k} ${(v / 1024).toFixed(0)}`).join(", "), "| all", (all.reduce((a, b) => a + b.n, 0) / 1024).toFixed(0), "KB");
  for (const a of all.filter((a) => a.ty === "image")) console.log("   image", (a.n / 1024).toFixed(0), a.u.replace(/^https?:\/\/[^/]+/, "").slice(0, 110));
  await ctx.close();
}
await browser.close();
