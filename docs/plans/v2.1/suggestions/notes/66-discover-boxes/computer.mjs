// The website's Discover on a computer, today and with each way (?doors=), as a visitor who has said nothing sees it.
import { createRequire } from "node:module"; const { chromium } = createRequire(import.meta.url)("playwright");
const { checkMock, printMockCheck } = await import("../../../../../../scripts/mock-check.mjs");
import fs from "node:fs"; const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ args: ["--hide-scrollbars"] });
await Promise.all(process.argv.slice(3).map(async (spec) => {
  const [name, size, way, mode] = spec.split(":"); const [w, h] = size.split("x").map(Number);
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: process.env.CHECK ? 1 : 2, colorScheme: "dark", timezoneId: "America/New_York" });
  await c.addInitScript(() => { try { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "2.0"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished", "2.1": "finished" })); } catch {} });
  const p = await c.newPage(); const errs = []; p.on("pageerror", (e) => errs.push(String(e).slice(0, 120)));
  await c.route((u) => !/^(localhost|127\.0\.0\.1)$/.test(u.hostname), (r) => r.abort()); await p.goto(`http://localhost:4711/discover${way ? `?doors=${way}` : ""}`, { waitUntil: "domcontentloaded", timeout: 25_000 }); await p.locator("[data-door-grid] img").first().waitFor({ timeout: 15_000 }); await p.addStyleTag({ content: "nextjs-portal{display:none!important}" }); await p.waitForTimeout(1200);
  if (mode) { await p.evaluate((m) => document.documentElement.setAttribute("data-reading-mode", m), mode); await p.waitForTimeout(500); }
  await p.evaluate(() => Promise.race([new Promise((r) => setTimeout(r, 4000)), Promise.all([...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.width > 0 && r.top < innerHeight; }).map((i) => i.decode().catch(() => {})))]));
  await p.screenshot({ path: `${out}/${name}.png` });
  const info = await p.evaluate(() => ({ h: document.documentElement.scrollHeight, over: document.documentElement.scrollWidth - innerWidth, tile: (() => { const r = document.querySelector("[data-door-grid] [data-door-tile] > span")?.getBoundingClientRect(); return r ? `${Math.round(r.width)}x${Math.round(r.height)}` : ""; })(), whole: [...document.querySelectorAll("[data-door-grid] [data-door-tile] > span:first-child")].filter((e) => e.getBoundingClientRect().bottom <= innerHeight).length }));
  let ok = ""; if (way && process.env.CHECK) ok = printMockCheck(await checkMock(p, "[data-door-grid]", { pixels: true, ...(process.env.PAL ? { palettes: [JSON.parse(process.env.PAL)] } : {}) }), name) ? "check ok" : "check NO";
  console.log(name, JSON.stringify(info), ok, errs[0] ?? ""); await c.close(); })); await b.close();
