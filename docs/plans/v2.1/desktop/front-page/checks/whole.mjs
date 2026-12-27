// The whole front page in stills, as a visitor meets it: a phone's page in one piece, a computer's window by window.
//
//   node whole.mjs <address> <outDir> <name>=phone|desk[:<path>] ...
//
// The repository is public: every reader's name, words and month, and each store's count, is replaced by a made-up one
// before anything is photographed. The day is Monday, January 18, 2027, as in note 15's pictures.
// SCREENS=1: a phone's page too, screen by screen, each piece where a thumb would stop to look at it.
// PHONES="360x740,412x915" and DESKS="1920x1080" for other sizes; MODE=parchment and its like for a palette; LOCALE=ar.
import { createRequire } from "node:module";
import fs from "node:fs";
const root = process.env.ROOT ?? process.cwd();
const require = createRequire(`${root}/package.json`);
const { chromium } = require("playwright");
const PHONE = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
const [address, out, ...asked] = process.argv.slice(2);
const live = address.startsWith("https:");
fs.mkdirSync(out, { recursive: true });

const SAID = [
  ["Sample Reader One", "The prayers are all in one place, and I can read them without looking for anything."],
  ["Sample Reader Two", "Sample words of a reader. Two lines, as most of them are."],
  ["Sample Reader Three", "I open it in the morning before anything else. The saint of the day has a face and a life I can read in a few minutes."],
  ["Sample Reader Four", "Clear and quiet. The Fathers stand beside the verse."],
  ["Sample Reader Five", "Sample words of a reader who wrote a little more than the others did, so that the row shows how a longer one stands beside the short ones."],
];
/** In the page: the readers made up. */
function madeUp(said) {
  let k = 0;
  for (const figure of document.querySelectorAll("figure")) {
    const quote = figure.querySelector("blockquote");
    const by = figure.querySelector("figcaption");
    if (!quote || !by) continue;
    const [name, words] = said[k++ % said.length];
    figure.querySelectorAll(":scope > p").forEach((p) => p.remove());
    quote.textContent = getComputedStyle(quote).fontFamily.includes("Lora") ? `“${words}”` : words;
    const store = /Google Play/.test(by.textContent) ? "Google Play" : "App Store";
    if (by.children.length > 1) [by.children[0].textContent, by.children[1].textContent] = [name, `${store} · October 2026`];
    else by.textContent = `${name} · ${store} · October 2026`;
  }
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (/^\s*[\d.,]+\s+(ratings|reviews)\b/.test(n.data)) n.data = n.data.replace(/[\d.,]+/, "100");
    else if (/^\s*[\d.,]+\s*$/.test(n.data) && /^\s*(ratings|reviews)\b/.test(n.nextSibling?.data ?? "")) n.data = "100";
  }
}

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"], ...(live && process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}) });
async function one(spec) {
  const [, name, kind, path = "/"] = /^([^=]+)=(phone|desk)(?::(.+))?$/.exec(spec);
  const phone = kind === "phone";
  const [w, h] = (process.env[phone ? "PHONES" : "DESKS"] ?? (phone ? "390x844" : "1440x900")).split("x").map(Number);
  const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +(process.env.DPR ?? 2), isMobile: phone, hasTouch: phone, colorScheme: "dark", timezoneId: "America/New_York", locale: "en-US", ...(phone ? { userAgent: PHONE } : {}) });
  if (process.env.LOCALE) await c.addCookies([{ name: "purify_locale", value: process.env.LOCALE, url: address }]);
  await c.addInitScript((mode) => {
    localStorage.setItem("purify:onboarded", "99");
    localStorage.setItem("purify:whatsNewSeen", "99");
    localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
    localStorage.setItem("purify.motion.notice", "1");
    if (mode) localStorage.setItem("purify:reading-mode", mode);
  }, process.env.MODE ?? "");
  const p = await c.newPage();
  p.on("pageerror", (e) => console.log("  page error:", String(e).slice(0, 200)));
  await p.clock.setFixedTime(new Date("2027-01-18T09:20:00-05:00"));
  await p.goto(address.replace(/\/$/, "") + path, { waitUntil: "load", timeout: 90000 });
  await p.addStyleTag({ content: "nextjs-portal{display:none!important} html{scrollbar-gutter:auto!important; scroll-behavior:auto!important; scroll-snap-type:none!important}" });
  await p.waitForTimeout(1500);
  const to = async (y) => {
    for (let go = 0; go < 3; go++) {
      await p.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), Math.round(y));
      await p.waitForTimeout(900);
      if (await p.evaluate((y) => Math.abs(scrollY - Math.min(y, document.documentElement.scrollHeight - innerHeight)) < 3, Math.round(y))) return;
    }
  };
  const still = () => p.evaluate(() => {
    for (const a of document.getAnimations()) if (a.animationName === "front-turn") { a.pause(); a.currentTime = 1000; }
  });
  // Once down the page, so that everything asked for as it comes near is there.
  const tall = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < tall; y += h * 0.8) await to(y);
  await p.evaluate(() => Promise.race([Promise.all([...document.images].filter((i) => i.getBoundingClientRect().width).map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 4000))]));
  await p.evaluate(madeUp, SAID);
  if (phone && !process.env.SCREENS) {
    await to(0);
    await still();
    // The phones as they stand once they have risen, where a hand that scrolls to them sees them.
    await p.addStyleTag({ content: ".path-app-phone { animation: none !important; transform: none !important } .path-phones > * { --went: 1 !important; animation: none !important } [style*='--p'] { --p: 1 !important }" });
    // In one picture of a whole page the browser leaves out what is far away and not yet drawn: each is drawn first.
    await p.evaluate(async () => { for (const i of document.images) i.decoding = "sync"; await Promise.race([Promise.all([...document.images].filter((i) => i.currentSrc).map((i) => i.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 4000))]); });
    await p.waitForTimeout(400);
    await p.screenshot({ path: `${out}/${name}.png`, fullPage: true });
    console.log(name, w, "x", await p.evaluate(() => document.documentElement.scrollHeight));
  } else {
    // Each window where a visitor's scroll brings a piece whole: the page's own sections, and its foot.
    const stops = await p.evaluate((phone) => {
      const top = (e) => e.getBoundingClientRect().top + scrollY;
      const list = [0];
      const path = document.querySelector(".path");
      const bar = 73;
      if (path && phone) path.querySelectorAll("section").forEach((e) => list.push(top(e) - bar));
      else if (path) {
        document.querySelectorAll("[data-path-thing]").forEach((e) => list.push(top(e) - bar));
        for (const q of [".path-reviews", ".path-close"]) { const e = document.querySelector(q); if (e) list.push(top(e) - bar); }
      } else for (const e of document.querySelectorAll("main section, main [data-section]")) if (e.offsetHeight > 400 && top(e) > 100) list.push(top(e));
      list.push(document.documentElement.scrollHeight);
      return [...new Set(list.map(Math.round))].sort((a, b) => a - b);
    }, phone);
    let i = 0;
    for (const y of stops) {
      await to(y);
      if (!i) await still();
      await p.waitForTimeout(500);
      await p.screenshot({ path: `${out}/${name}-${String(i++).padStart(2, "0")}.png` });
    }
    console.log(name, w, "x", tall, "windows at", stops.join(" "));
  }
  await c.close();
}
await Promise.all(asked.map((spec) => one(spec).catch((e) => console.log(spec, "FAILED", String(e).slice(0, 400)))));
await browser.close();
