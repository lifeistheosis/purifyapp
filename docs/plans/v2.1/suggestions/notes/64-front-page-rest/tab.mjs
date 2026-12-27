// tab.mjs <port> <w>x<h>[m] [locale]   the page by the keyboard alone: each thing the Tab key reaches is seen, named and ringed, in the order it stands
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [port, size, locale = "en"] = process.argv.slice(2);
const [, w, h, mob] = /^(\d+)x(\d+)(m?)$/.exec(size);
const b = await chromium.launch();
const c = await b.newContext({ viewport: { width: +w, height: +h }, isMobile: !!mob, hasTouch: !!mob, reducedMotion: process.env.CALM ? "reduce" : undefined });
await c.addCookies([{ name: "purify_locale", value: locale, domain: "localhost", path: "/" }]);
await c.addInitScript(() => { localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99"); localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" })); localStorage.setItem("purify.motion.notice", "1"); });
const p = await c.newPage();
await p.goto(`http://localhost:${port}/`, { waitUntil: "load" }); await p.waitForTimeout(1500);
const rows = [], bad = [];
let last = null;
for (let i = 0; i < 260; i++) {
  await p.keyboard.press("Tab");
  // The page may move to what was reached: it is judged once it rests.
  await p.waitForTimeout(60);
  for (let k = 0, y = -1; k < 25; k++) { const now = await p.evaluate(() => Math.round(scrollY)); if (now === y) break; y = now; await p.waitForTimeout(90); }
  await p.waitForTimeout(+(process.env.REST ?? 260));
  const r = await p.evaluate(() => {
    const e = document.activeElement; if (!e || e === document.body) return null;
    const box = e.getBoundingClientRect(), one = e.getClientRects()[0] ?? box; window.__n ??= new WeakMap(); window.__k ??= 0; if (!window.__n.has(e)) window.__n.set(e, ++window.__k);
    const s = getComputedStyle(e);
    // Opaque all the way up, and the thing at its middle is itself.
    let o = 1; for (let n = e; n; n = n.parentElement) o *= +getComputedStyle(n).opacity;
    const x = Math.min(innerWidth - 2, Math.max(1, one.left + Math.min(one.width / 2, 30))), y = one.top + Math.min(one.height / 2, 20);
    const top = document.elementFromPoint(x, y);
    const own = !!top && (e.contains(top) || top.contains(e));
    const name = (e.getAttribute("aria-label") || (e.getAttribute("aria-labelledby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join(" ").trim() || e.innerText || e.querySelector("img")?.alt || "").trim().replace(/\s+/g, " ").slice(0, 60);
    const part = e.closest("footer") ? "foot" : e.closest(".path") ? (e.closest("section")?.getAttribute("aria-labelledby") ?? "path").replace("path-", "") : e.closest(".mist-hero") ? "opening" : e.closest("main") ? "main" : "bar";
    return { tag: e.tagName.toLowerCase(), role: e.getAttribute("role"), href: e.getAttribute("href"), name, part, seen: box.width > 0 && box.bottom > 0 && box.top < innerHeight && box.left < innerWidth && box.right > 0, own, o: +o.toFixed(2), y: Math.round(box.top), ring: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 || s.boxShadow !== "none", id: window.__n.get(e), html: e.outerHTML.slice(0, 90) };
  });
  if (!r) break;
  if (rows.some((x) => x.id === r.id)) break;
  last = r; rows.push(r);
  const faults = [!r.name && "no name", !r.seen && "out of the window", r.seen && !r.own && "covered", r.o < 0.9 && `faint ${r.o}`, !r.ring && "no ring"].filter(Boolean);
  if (faults.length) { bad.push(r); console.log("  FAULT", faults.join(", "), "·", r.part, r.tag, r.name || r.html, "at", r.y); if (process.env.SHOTS) { fs.mkdirSync("tabs", { recursive: true }); await p.screenshot({ path: `tabs/${size}-${rows.length}.png` }); } }
  if (r.part === "foot" && rows.filter((x) => x.part === "foot").length > +(process.env.FOOT ?? 6)) break;
}
const by = new Map(); for (const r of rows) by.set(r.part, [...(by.get(r.part) ?? []), r.name]);
for (const [part, names] of by) console.log(" ", part.padEnd(9), names.length, names.slice(0, 9).join(" | ").slice(0, 230));
console.log(size, locale, "reached", rows.length, "· faults", bad.length);
await b.close();
