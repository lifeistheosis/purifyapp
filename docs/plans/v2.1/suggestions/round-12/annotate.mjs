// Round 12, one by one (his word, 2026-12-19: "go one by one. image with every sentence simplified"):
// each item's screen from the branch's native export at phone size (390 by 844, at 2x), with the
// spots the item is about outlined. The screen is the app's own; only the outlines are added.
//   node docs/plans/v2.1/suggestions/round-12/annotate.mjs <item number>
import path from "node:path";
import fs from "node:fs";
import { openPhone } from "../../../../../scripts/mock-check.mjs";
import { go } from "../../../../../scripts/lib/shell-server.mjs";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// pre: pages visited first (a chapter read keeps the day, so the streak shows); marks: what to
// outline (aria: its label; css: the first match; all: every match; text: the smallest element
// holding it, then `up` to its container). clip "full" takes the whole page; hideBars leaves out
// the floating tab bar there, which would otherwise stand in the middle of a whole-page picture.
const ITEMS = {
  1: { pre: ["/bible/john/1"], route: "/account", marks: [{ aria: "1-day streak" }, { text: "Today is kept", up: "button" }], clip: [0, 0, 390, 440] },
  2: { route: "/discover", marks: [{ all: "span.words-halo.line-clamp-2" }], clip: "full", hideBars: true },
};

const n = Number(process.argv[2]);
const spec = ITEMS[n];
if (!spec) throw new Error(`no item ${n}`);
const { browser, page } = await openPhone({ scale: 2 });
for (const p of spec.pre ?? []) { await go(page, p); await sleep(3000); }
await go(page, spec.route);
await sleep(3500);
await page.getByRole("button", { name: "Not now" }).first().tap({ timeout: 800 }).catch(() => {});
if (spec.scroll) { await page.evaluate((y) => window.scrollTo(0, y), spec.scroll); await sleep(800); }
if (spec.hideBars) {
  await page.evaluate(() => {
    for (const e of document.querySelectorAll("body *")) {
      const st = getComputedStyle(e);
      if (st.position === "fixed" && e.getBoundingClientRect().top > window.innerHeight / 2) e.style.visibility = "hidden";
    }
  });
}
const found = await page.evaluate((marks) => {
  const out = [];
  const ring = (b) => {
    const d = document.createElement("div");
    Object.assign(d.style, { position: "absolute", left: `${b.left + window.scrollX - 5}px`, top: `${b.top + window.scrollY - 5}px`, width: `${b.width + 10}px`, height: `${b.height + 10}px`, border: "3px solid #F5C542", borderRadius: "14px", boxShadow: "0 0 0 2px rgba(0,0,0,0.55)", pointerEvents: "none", zIndex: "2147483647" });
    document.body.appendChild(d);
  };
  for (const m of marks) {
    // Only what is drawn: some pages carry a hidden layout for other widths, with the same classes.
    if (m.all) { const els = [...document.querySelectorAll(m.all)].filter((e) => e.getBoundingClientRect().width > 0); els.forEach((e) => ring(e.getBoundingClientRect())); out.push(`${els.length} x ${m.all}`); continue; }
    let el = null;
    if (m.aria) el = document.querySelector(`[aria-label="${m.aria}"]`);
    if (m.css) el = document.querySelector(m.css);
    if (m.text) {
      const all = [...document.querySelectorAll("body *")].filter((e) => e.textContent.includes(m.text));
      el = all[all.length - 1] ?? null;
      if (el && m.up) el = el.closest(m.up) ?? el;
    }
    if (!el) { out.push(null); continue; }
    const b = el.getBoundingClientRect();
    ring(b);
    out.push([Math.round(b.left), Math.round(b.top + window.scrollY), Math.round(b.width), Math.round(b.height)]);
  }
  return out;
}, spec.marks);
const [x, y, w, h] = spec.clip === "full" ? [0, 0, 390, await page.evaluate(() => document.documentElement.scrollHeight)] : spec.clip;
const file = path.join(HERE, "one-by-one", `${String(n).padStart(2, "0")}.jpg`);
fs.mkdirSync(path.dirname(file), { recursive: true });
await page.screenshot({ path: file, type: "jpeg", quality: 85, clip: { x, y, width: w, height: h }, fullPage: true });
await browser.close();
console.log(`item ${n}: marks ${JSON.stringify(found)} -> ${path.relative(process.cwd(), file)}`);
