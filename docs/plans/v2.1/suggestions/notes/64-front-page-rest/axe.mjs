// ROOT=<a checkout with node_modules> axe.mjs <port> [mode] [locale]   axe-core's own rules on the whole page, wcag 2.2 AA and good practice, on a phone and on a computer; only what stands under the opening is told apart
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const src = fs.readFileSync(`${process.env.ROOT ?? process.cwd()}/node_modules/axe-core/axe.min.js`, "utf8");
const [port, mode = "", locale = "en"] = process.argv.slice(2);
const b = await chromium.launch();
for (const [w, h, mob] of [[1440, 900, false], [390, 844, true]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob, bypassCSP: true });
  await c.addCookies([{ name: "purify_locale", value: locale, domain: "localhost", path: "/" }]);
  await c.addInitScript((mode) => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" })); localStorage.setItem("purify.motion.notice", "1"); if (mode) localStorage.setItem("purify:reading-mode", mode); }, mode);
  const p = await c.newPage();
  await p.goto(`http://localhost:${port}/`, { waitUntil: "load" }); await p.waitForTimeout(1200);
  const tall = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < tall; y += h / 2) { await p.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), y); await p.waitForTimeout(140); }
  await p.evaluate(src);
  // Each piece is looked at where it stands: on a computer only the words in hand are shown.
  const found = new Map();
  for (const at of ["top", "pray", "learn", "sing", "read", "discover", "app", "reviews", "close"]) {
    await p.evaluate((at) => { const e = at === "top" ? null : document.querySelector(`[aria-labelledby="path-${at}"]`) ?? document.querySelector(`.path-${at}`); const t = e?.querySelector("[data-path-thing]") ?? e; const go = t?.getClientRects().length ? t : e; window.scrollTo({ top: go ? go.getBoundingClientRect().top + scrollY - 73 : 0, behavior: "instant" }); }, at);
    await p.waitForTimeout(800);
    const r = await p.evaluate(async () => await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"], resultTypes: ["violations"] }));
    for (const v of r.violations) for (const n of v.nodes) { const k = `${v.id} · ${n.target.join(" ")}`; if (!found.has(k)) found.set(k, { at, impact: v.impact, help: v.help, html: n.html.slice(0, 150), why: (n.any[0] ?? n.all[0] ?? n.none[0])?.message?.slice(0, 220) }); }
  }
  console.log(`\n${w}x${h} ${mode || "dark"} ${locale}: ${found.size} faults`);
  for (const [k, v] of found) console.log(`  [${v.at}] ${v.impact} ${k}\n      ${v.help}\n      ${v.why ?? ""}\n      ${v.html}`);
  await c.close();
}
await b.close();
