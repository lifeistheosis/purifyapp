// The title at any moment of its turns, in every language: how many lines it takes, whether each of its five words stands
// on one line inside the page, whether one alone is seen at rest and never two at once, and whether anything else on the
// first screen moves by a point as they change.
//
//   node docs/plans/v2.1/suggestions/notes/15-front-page/title.mjs <port> <languages, or all> <w>x<h>[,<w>x<h> ...] [church]
//
// church   on a computer: whether the widest of the words, and both buttons of a visitor on Windows, clear the church too
import { readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../../../../../", import.meta.url));
const { chromium } = createRequire(`${ROOT}package.json`)("playwright");
const [port, asked, sizes, church] = process.argv.slice(2);
const languages = asked === "all" ? readdirSync(`${ROOT}lib/i18n/messages`).map((f) => f.slice(0, -5)) : asked.split(",");
const WINDOWS = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });
let off = 0;

async function one(lang) {
  const phone = Number(sizes.split("x")[0]) < 700;
  const kind = phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1440, height: 900 }, userAgent: WINDOWS };
  const cookie = { name: "purify_locale", value: lang, domain: "localhost", path: "/", expires: -1, httpOnly: false, secure: false, sameSite: "Lax" };
  const ctx = await browser.newContext({ ...kind, storageState: { cookies: [cookie], origins: [] } });
  const page = await ctx.newPage();
  await page.goto(`http://localhost:${port}/`, { waitUntil: "load", timeout: 90_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  for (const size of sizes.split(",")) {
    const [width, height] = size.split("x").map(Number);
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(250);
    const r = await page.evaluate(async (church) => {
      const h = document.querySelector("#front-title");
      const turns = [...h.querySelectorAll(".front-turns > span")];
      const goes = turns.map((e) => e.getAnimations()[0]);
      const rest = [...document.querySelectorAll(".mist-hero h1 > .block, .mist-hero a, .mist-hero button, .mist-hero-stage, .mist-hero img")].filter((e) => e.offsetParent !== null);
      const place = () => rest.map((e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].join(); }).join("|");
      const seen = () => turns.filter((e) => Number(getComputedStyle(e).opacity) > 0.01).length;
      const whole = goes[0].effect.getComputedTiming().duration;
      const each = whole / turns.length;
      let still = null, moved = 0, wrong = 0, two = 0;
      for (let turn = 0; turn < turns.length; turn++) {
        for (const part of [0, 0.4, 0.83, 0.86, 0.88, 0.9, 0.92, 0.96]) {
          for (const a of goes) {
            a.pause();
            a.currentTime = whole + (turn + part) * each;
          }
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          const now = place();
          still ??= now;
          if (now !== still) moved++;
          if (seen() > 1) two++;
          if (part < 0.83 && Number(getComputedStyle(turns[turn]).opacity) !== 1) wrong++;
        }
      }
      for (const a of goes) a.play();
      const f = getComputedStyle(turns[0]);
      const wide = turns.map((e) => {
        const c = document.createElement("i");
        c.style.cssText = `position:fixed;top:0;left:0;font:normal ${f.fontWeight} ${f.fontSize}/${f.lineHeight} ${f.fontFamily};letter-spacing:${f.letterSpacing};white-space:nowrap;visibility:hidden`;
        c.textContent = e.dataset.words ?? e.textContent;
        document.body.append(c);
        const w = c.getBoundingClientRect().width;
        c.remove();
        return w;
      });
      const box = h.getBoundingClientRect();
      const room = h.parentElement.clientWidth - 2 * parseFloat(getComputedStyle(h.parentElement).paddingLeft);
      const found = { font: f.fontSize, lines: Math.round(box.height / parseFloat(f.lineHeight)), widest: Math.round(Math.max(...wide)), room: Math.round(room), moved, wrong, two, said: new Set(turns.map((e) => e.dataset.words ?? e.textContent)).size };
      if (!church) return found;
      // The church in the picture, in this window's pixels: 395 of the picture's on one side of its cross, 689 on the other.
      const art = document.querySelector(".mist-hero-art");
      const a = art.getBoundingClientRect(), px = a.height / 1912, middle = a.left + Number(getComputedStyle(art).getPropertyValue("--before")) * px;
      const range = document.createRange();
      range.selectNodeContents(h);
      const all = [...range.getClientRects(), ...[...document.querySelectorAll(".mist-hero-words a")].filter((b) => b.offsetParent).map((b) => b.getBoundingClientRect())].filter((b) => b.width > 1);
      const rtl = document.documentElement.dir === "rtl";
      const ends = rtl ? Math.min(...all.map((b) => b.left), box.right - found.widest) : Math.max(...all.map((b) => b.right), box.left + found.widest);
      return { ...found, clear: Math.round(rtl ? ends - (middle + 689 * px) : middle - 395 * px - ends) };
    }, church === "church");
    const bad = r.moved || r.wrong || r.two || r.widest > r.room || r.said !== 5 || r.clear < 8;
    if (bad) off++;
    console.log(`${bad ? "OFF" : "ok "} ${lang.padEnd(4)}${size.padEnd(10)} ${r.font}, ${r.lines} lines, the widest word ${r.widest} of ${r.room}${r.moved ? `, MOVED ${r.moved}` : ""}${r.wrong ? `, NOT SEEN ${r.wrong}` : ""}${r.two ? `, TWO AT ONCE ${r.two}` : ""}${r.clear === undefined ? "" : `, ${r.clear} clear of the church`}`);
  }
  await ctx.close();
}
for (let i = 0; i < languages.length; i += 3) await Promise.all(languages.slice(i, i + 3).map(one));
await browser.close();
console.log(`${off} off`);
process.exit(off ? 1 : 0);
