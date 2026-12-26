// Round 12, items 5 and 9 to 20: today's screen ("now") and the proposed one ("after"), from the same
// export built with the held patch, the proposal shown only under html[data-r12="N"] (round-12.md,
// "His answers"). "after" is held to checkMock. Several pages make one picture (item 14), stacked.
//   node docs/plans/v2.1/suggestions/round-12/draw.mjs <item> now|after
import path from "node:path";
import { execFileSync } from "node:child_process";
import { checkMock, openPhone, printMockCheck } from "../../../../../scripts/mock-check.mjs";
import { go } from "../../../../../scripts/lib/shell-server.mjs";

const HERE = path.dirname(new URL(import.meta.url).pathname);
const OUT = path.join(HERE, "one-by-one");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// clip: "screen", "full", [x, y, w, h], or { re, before, height }: from the heading the words match.
const SPECS = {
  5: { parts: [{ route: "/prayers", clip: "full" }], hideBars: true },
  7: { parts: [{ route: "/settings", clip: "full" }], hideBars: true },
  9: { parts: [{ route: "/theology", clip: [0, 0, 390, 680] }] },
  10: { parts: [{ route: "/theology", clip: { re: "^Go deeper$", before: 70, height: 900 } }], hideBars: true },
  11: { parts: [{ route: "/reading", scrollThrough: true, clip: { re: "^Greek and Byzantine$", before: 60, height: 2500 }, after: { re: "^By place$", before: 60, height: 700 } }], hideBars: true },
  12: { parts: [{ route: "/shop", clip: [0, 0, 390, 130] }] },
  13: { parts: [{ route: "/shop", clip: { re: "^Looking for a saint you don", before: 40, height: 520 } }], hideBars: true },
  14: { parts: [
    { route: "/history", clip: [0, 40, 390, 300] },
    { route: "/fasting", clip: [0, 40, 390, 250] },
    { route: "/councils", clip: [0, 40, 390, 190] },
    { route: "/saints", clip: [0, 40, 390, 260] },
  ], hideBars: true },
  15: { parts: [
    { route: "/history", clip: [0, 40, 390, 330] },
    { route: "/theology", clip: { re: "^Go deeper$", before: 60, height: 230 } },
    { route: "/councils", clip: { re: "^Local and Regional Councils$", before: 30, height: 330 } },
    { route: "/prayers/hours", clip: [0, 40, 390, 360] },
    { route: "/prayers/learning", clip: { re: "^Learn to pray$", before: 20, height: 420 } },
  ], hideBars: true },
  16: { parts: [{ route: "/fasting", clip: { re: "^Recent fasting days$", before: 30, height: 760 } }], hideBars: true },
  17: { parts: [{ route: "/prayers/learning", clip: { re: "^A simple evening rule$", before: 60, height: 300 } }], hideBars: true },
  18: { parts: [{ route: "/account", clip: [0, 0, 390, 340] }] },
  19: { parts: [{ pre: ["/bible/john/1"], route: "/account", clip: [0, 250, 390, 640] }], hideBars: true },
  20: { parts: [{ route: "/history", clip: "screen", scroll: 1400 }] },
};

const n = Number(process.argv[2]);
const after = process.argv[3] === "after";
const spec = SPECS[n];
const nn = String(n).padStart(2, "0");
const { browser, page } = await openPhone({ scale: 2 });
let ok = true;
const files = [];
for (const [k, part] of spec.parts.entries()) {
  // pre: pages read first (a chapter read keeps the day, and You then shows what a reader sees).
  for (const p of part.pre ?? []) { await go(page, p); await sleep(3000); }
  await go(page, part.route);
  await sleep(3500);
  await page.getByRole("button", { name: "Not now" }).first().tap({ timeout: 800 }).catch(() => {});
  await page.evaluate((v) => { if (v) document.documentElement.dataset.r12 = v; else delete document.documentElement.dataset.r12; }, after ? String(n) : "");
  await sleep(900);
  if (part.scrollThrough) {
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h; y += 600) { await page.evaluate((yy) => window.scrollTo(0, yy), y); await sleep(200); }
    await sleep(1000); await page.evaluate(() => window.scrollTo(0, 0)); await sleep(600);
  }
  if (part.scroll) { await page.evaluate((y) => window.scrollTo(0, y), part.scroll); await sleep(900); }
  if (after) ok = printMockCheck(await checkMock(page, "body", { pixels: true }), `round 12, item ${n}, proposed, ${part.route}`) && ok;
  if (spec.hideBars) {
    await page.evaluate(() => {
      for (const e of document.querySelectorAll("body *")) {
        const st = getComputedStyle(e);
        if (st.position === "fixed" && e.getBoundingClientRect().top > window.innerHeight / 2) e.style.visibility = "hidden";
      }
    });
  }
  const want = after && part.after ? part.after : part.clip;
  let box;
  if (want === "screen") box = null;
  else if (want === "full") box = [0, 0, 390, await page.evaluate(() => document.documentElement.scrollHeight)];
  else if (Array.isArray(want)) box = want;
  else {
    const y = await page.evaluate((re) => {
      const rx = new RegExp(re);
      const hit = (e) => e.getBoundingClientRect().width > 0 && rx.test(e.textContent.trim());
      const el = [...document.querySelectorAll("body *")].find((e) => hit(e) && ![...e.querySelectorAll("*")].some(hit));
      return el ? el.getBoundingClientRect().top + window.scrollY : null;
    }, want.re);
    if (y === null) throw new Error(`item ${n}: nothing matches ${want.re}`);
    const top = Math.max(0, Math.round(y - want.before));
    const h = await page.evaluate(() => document.documentElement.scrollHeight);
    box = [0, top, 390, Math.min(want.height, h - top)];
  }
  const file = path.join(OUT, `${nn}${after ? "-after" : ""}${spec.parts.length > 1 ? `-p${k}` : ""}.jpg`);
  if (!box) await page.screenshot({ path: file, type: "jpeg", quality: 85 });
  else await page.screenshot({ path: file, type: "jpeg", quality: 85, clip: { x: box[0], y: box[1], width: box[2], height: box[3] }, fullPage: true });
  files.push(file);
}
await browser.close();
if (files.length > 1) {
  // One picture: the pages one under another, a white gap between them.
  const target = path.join(OUT, `${nn}${after ? "-after" : ""}.jpg`);
  execFileSync("python3", ["-c", `
import sys
from PIL import Image
ims=[Image.open(f).convert("RGB") for f in sys.argv[2:]]
W=max(i.width for i in ims); gap=24
s=Image.new("RGB",(W,sum(i.height for i in ims)+gap*(len(ims)-1)),(255,255,255)); y=0
for i in ims: s.paste(i,(0,y)); y+=i.height+gap
s.save(sys.argv[1],quality=85)
`, target, ...files]);
}
console.log(`item ${n} ${after ? "after" : "now"}: ${files.length} picture(s)`);
process.exit(ok ? 0 : 1);
