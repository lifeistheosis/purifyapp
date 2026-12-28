// The word "· 2 more" on Today: the ink it is drawn in, on both websites, look by look. count.mjs
import { createRequire } from "node:module"; const require = createRequire(import.meta.url); const { chromium } = require("playwright");
const b = await chromium.launch(); const LOOKS = ["default","parchment","candlelight","monastery","christmas2026","jordan","blush","rose","lavender","olive","stone","linen","mosaic","nightsky"];
for (const theme of LOOKS) { const row = []; for (const port of [3101, 3100]) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await c.addInitScript((t) => { try { localStorage.setItem("purify.reader.theme", t); localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify.motion", "off"); } catch {} }, theme);
  const p = await c.newPage(); await p.goto(`http://localhost:${port}/prayers/today`, { waitUntil: "domcontentloaded" });
  const got = await p.waitForFunction(() => { const s = [...document.querySelectorAll("span")].find((e) => /^ · \d+ more$/.test(e.textContent) && /text-paper/.test(e.className)); return s ? { cls: s.className, color: getComputedStyle(s).color, look: document.documentElement.dataset.look ?? null, mode: document.documentElement.dataset.readingMode ?? null } : null; }, null, { timeout: 15000 }).then((h) => h.jsonValue()).catch(() => null);
  row.push(got ? `${got.cls} -> ${(/\/ ([\d.]+)/.exec(got.color) ?? [, "1"])[1]} [${got.mode}/${got.look}]` : "not found"); await c.close(); }
  console.log(theme.padEnd(14), "live:", row[0].padEnd(58), "commit:", row[1]); }
await b.close();
