// whole64.mjs <port> <outDir> <looks> <kinds> : the whole front page of each look, in one tall picture
//   phone: one picture of the page as it is. desk: windows at each piece's rest, the words beside their own thing, laid one under the other.
//   REAL=1 keeps the readers of the page, and STORES="rating:count,rating:count,YYYY-MM-DD" gives the stores' own numbers
//   (the private page alone); without them all of it is made up. JAR="door=night" sets the drawing's other cookies, TAG names the file.
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(`${process.env.ROOT ?? process.cwd()}/package.json`);
const { chromium } = require("playwright");
const sharp = createRequire(`${process.env.ROOT ?? process.cwd()}/package.json`)("sharp");
const [port, out, looks, kinds] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const real = !!process.env.REAL;
const SAID = [
  ["Sample Reader One", "The prayers are all in one place, and I can read them without looking for anything."],
  ["Sample Reader Two", "Sample words of a reader. Two lines, as most of them are."],
  ["Sample Reader Three", "I open it in the morning before anything else. The saint of the day has a face and a life I can read in a few minutes."],
  ["Sample Reader Four", "Clear and quiet. The Fathers stand beside the verse."],
  ["Sample Reader Five", "Sample words of a reader who wrote a little more than the others did, so that the row shows how a longer one stands beside the short ones."],
];
const madeUp = (said) => { let k = 0; for (const f of document.querySelectorAll("figure")) { const q = f.querySelector("blockquote"), by = f.querySelector("figcaption"); if (!q || !by) continue; const [n, w] = said[k++ % said.length]; f.querySelectorAll(":scope > p").forEach((p) => p.remove()); q.textContent = w; by.textContent = `${n} · ${/Google Play/.test(by.textContent) ? "Google Play" : "App Store"} · October 2026`; } };
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1";
for (const look of looks.split(",")) for (const kind of kinds.split(",")) {
  const phone = kind === "phone";
  const [w, h] = phone ? [390, 844] : [1440, 900];
  const dpr = phone ? 3 : 2;
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: phone, hasTouch: phone, colorScheme: "dark", timezoneId: "America/New_York", locale: "en-US", ...(phone ? { userAgent: IPHONE } : {}) });
  const stores = process.env.STORES ?? "5:100,5:100,2027-01-18";
  await c.addCookies([["look", look], ["stores", stores], ...(process.env.JAR ? process.env.JAR.split(";").map((x) => x.trim().split("=")) : [])].map(([name, value]) => ({ name, value, url: `http://localhost:${port}` })));
  await c.addInitScript(() => {
    localStorage.setItem("purify:onboarded", "99"); localStorage.setItem("purify:whatsNewSeen", "99");
    localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" })); localStorage.setItem("purify.motion.notice", "1");
  });
  const p = await c.newPage();
  p.on("pageerror", (e) => console.log("page error:", e.message.slice(0, 200)));
  if (!real) await p.clock.setFixedTime(new Date("2027-01-18T09:20:00-05:00"));
  await p.goto(`http://localhost:${port}/`, { waitUntil: "load", timeout: 120000 });
  await p.addStyleTag({ content: "nextjs-portal{display:none!important} html{scrollbar-gutter:auto!important; scroll-behavior:auto!important; scroll-snap-type:none!important}" });
  await p.waitForTimeout(1200);
  const to = async (y, wait = 900) => { await p.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round(y)); await p.waitForTimeout(wait); };
  const still = () => p.evaluate(() => { for (const a of document.getAnimations()) if (a.animationName === "front-turn") { a.pause(); a.currentTime = 1000; } });
  const tall = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < tall; y += h * 0.6) await to(y, 260);
  await p.waitForFunction(() => !document.querySelector(".path [data-wait], .path [data-coming]"), null, { timeout: 8000 }).catch(() => {});
  if (!real) await p.evaluate(madeUp, SAID);
  await p.evaluate(async () => { for (const i of document.images) i.decoding = "sync"; await Promise.race([Promise.all([...document.images].filter((i) => i.currentSrc && i.getBoundingClientRect().width).map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 4000))]); });
  // where each window is taken: the opening, each piece at its rest, and the foot
  const plan = await p.evaluate((phone) => {
    const top = (e) => Math.round(e.getBoundingClientRect().top + scrollY);
    const all = document.documentElement.scrollHeight;
    const things = [...document.querySelectorAll("[data-path-thing]")].map((e) => ({ y: top(e), h: Math.round(e.offsetHeight) }));
    const rest = [".path-app-three", ".path-reviews", ".path-close"].map((q) => document.querySelector(q)).filter(Boolean).map((e) => ({ y: top(e), h: Math.round(e.offsetHeight) }));
    const at = (q) => { const e = document.querySelector(q); return e ? top(e) : null; };
    const first = document.querySelector(".path section");
    const cuts = phone
      ? { a: top(first), learn: at('[aria-labelledby="path-learn"]'), sing: at('[aria-labelledby="path-sing"]'), app: at('[aria-labelledby="path-app"]'), said: at(".path-reviews"), discover: at('[aria-labelledby="path-discover"]'), close: at(".path-close"), all }
      : { a: things[0].y, learn: things[1].y, sing: things[2].y, app: at(".path-app-three") ?? things[5].y, said: at(".path-reviews"), discover: things[4].y, close: at(".path-close"), all };
    return { all, things, rest, cuts };
  }, phone);
  const tag = `${look}-${kind}${process.env.TAG ?? ""}`;
  fs.writeFileSync(`${out}/${tag}.json`, JSON.stringify({ dpr, ...plan.cuts }));
  await to(0, 700); await still(); await p.waitForTimeout(200);
  if (phone) {
    // a page one window tall at a time, the top bar taken off after the first, laid one under the other: what is fixed is seen once
    const parts = []; const bar = 73;
    let y = 0;
    const all = plan.all;
    for (let i = 0; y < all; i++) {
      const at = Math.min(y - (i ? bar : 0), all - h);
      await to(at, i ? 420 : 200); if (!i) await still();
      const shot = await p.screenshot();
      const from = Math.round((y - at) * dpr), rows = Math.min(h - (y - at), all - y);
      if (rows <= 0) break;
      parts.push(await sharp(shot).extract({ left: 0, top: from, width: Math.round(w * dpr), height: Math.round(rows * dpr) }).png().toBuffer({ resolveWithObject: true }));
      y += rows;
    }
    let H = 0; const lay = parts.map((q) => { const o = { input: q.data, left: 0, top: H }; H += q.info.height; return o; });
    await sharp({ create: { width: Math.round(w * dpr), height: H, channels: 3, background: "#101013" } }).composite(lay).png().toFile(`${out}/${tag}.png`);
    console.log(look, kind, w, "x", all, "in", parts.length);
  } else {
    // the opening and what stands between it and the first piece; then every piece, whole, with its own words beside it; then the rest
    const parts = [], bar = 73;
    const take = async (y, rows, at = Math.max(0, Math.min(y - bar, plan.all - h)), wait = 1500) => {
      await to(at, wait); if (at === 0) await still();
      const shot = await p.screenshot(); const top = Math.round((y - at) * dpr), n = Math.min(rows, h - (y - at));
      parts.push(await sharp(shot).extract({ left: 0, top, width: Math.round(w * dpr), height: Math.round(n * dpr) }).png().toBuffer({ resolveWithObject: true })); return n;
    };
    let y = 0; const first = plan.things[0].y;
    y += await take(0, h, 0, 300);
    while (y < first) y += await take(y, first - y);
    for (const t of plan.things) {
      // a thing as tall as the window, or a little less or more: one window at its rest; what is left of a taller one follows
      let left = t.h, yy = t.y; let i = 0;
      while (left > 4) { const n = await take(yy, left); yy += n; left -= n; if (++i > 4) break; }
      y = Math.max(y, yy);
    }
    while (y < plan.all - 4) { const n = await take(y, plan.all - y); if (n <= 0) break; y += n; }
    let H = 0; const lay = parts.map((q) => { const o = { input: q.data, left: 0, top: H }; H += q.info.height; return o; });
    await sharp({ create: { width: Math.round(w * dpr), height: H, channels: 3, background: "#101013" } }).composite(lay).png().toFile(`${out}/${tag}.png`);
    console.log(look, kind, w, "x", plan.all, "things", JSON.stringify(plan.things.map((t) => t.h)), "in", parts.length);
  }
  await c.close();
}
await b.close();
