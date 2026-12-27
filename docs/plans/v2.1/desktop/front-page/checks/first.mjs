// The first part under the opening, scrolled to at a hand's pace: what it shows as it comes, a frame each 130 ms. And: does the phone ever lie over the readers' heading?
import { createRequire } from "node:module"; import fs from "node:fs";
const { chromium } = createRequire(`${process.env.ROOT}/package.json`)("playwright");
const [port, out, loc] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
await Promise.all([["phone", 390, 844, 1], ["desk", 1440, 900, 0]].map(async ([n, w, h, m]) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: !!m, hasTouch: !!m, colorScheme: "dark", serviceWorkers: "block" });
  if (loc) await c.addCookies([{ name: "purify_locale", value: loc, url: `http://localhost:${port}` }]);
  await c.addInitScript(() => { localStorage.setItem("purify.motion.notice", "1"); });
  const p = await c.newPage(); await p.goto(`http://localhost:${port}/`, { waitUntil: "load" }); await p.waitForTimeout(800);
  const to = await p.evaluate(() => { const s = document.querySelector(".path-piece"); const t = (innerWidth >= 1024 && s.querySelector("[data-path-thing]")) || s; return t.getBoundingClientRect().top + scrollY - 73; });
  const cdp = await c.newCDPSession(p); const F = []; const t0 = Date.now() / 1000;
  cdp.on("Page.screencastFrame", ({ data, metadata, sessionId }) => { F.push([Math.round((metadata.timestamp - t0) * 1000), data]); void cdp.send("Page.screencastFrameAck", { sessionId }); });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 80, everyNthFrame: 1 });
  for (let y = 0; y <= to; y += 24) { await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(16); }
  const end = Date.now(); await p.waitForTimeout(1800); await cdp.send("Page.stopScreencast");
  let last = -1e9, k = 0; const rest = end - t0 * 1000;
  for (const [t, d] of F) if (t > rest - 900 && t - last >= 130) { last = t; fs.writeFileSync(`${out}/${n}-${String(k++).padStart(2, "0")}-${Math.round(t - rest)}.jpg`, Buffer.from(d, "base64")); }
  console.log(n, "frames", k, "scrolled", Math.round(to), "in", Math.round(rest), "ms");
  // the phone and the heading after it
  const all = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight); let bad = 0, worst = 1e9;
  for (const dir of [1, -1]) for (let i = 0; i * 70 <= all; i++) { const y = dir > 0 ? i * 70 : all - i * 70;
    await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const g = await p.evaluate(() => { const i = [...document.querySelectorAll("img")].find((x) => /phone-paul/.test(x.currentSrc || x.src)); const h = [...document.querySelectorAll("h2")].find((x) => /readers say/i.test(x.textContent)) ?? document.querySelectorAll(".path h2")[1]; if (!i || !h) return null; const a = i.getBoundingClientRect(), z = h.getBoundingClientRect(); const seen = z.top < innerHeight && z.bottom > 0; return { gap: Math.round(z.top - a.bottom), seen, y: Math.round(z.top), below: z.top > a.top, beside: a.right < z.left || a.left > z.right }; });
    if (g?.seen && g.below && !g.beside) { worst = Math.min(worst, g.gap); if (g.gap < 0) { bad++; if (bad < 4) console.log(n, "covers at", y, JSON.stringify(g)); } } }
  console.log(n, "phone over the heading:", bad, "least gap while seen", worst);
}));
await b.close();
