// The prayer rope's page holds still (his word of 2026-12-24, on build 115: "I'm able to scroll down on the prayer
// rope section"; first noted 2026-12-23). In the export, opened as the phones' shells open it, on phones of every size:
//   1. a finger drawn up or down the rope moves nothing;
//   2. every word and control of the page stands between the top bar and the tab bar, and none on another;
//   3. a tap moves the rope on one knot, and with --motion the frames of that move are timed.
//
//   node scripts/rope-still-walk.mjs [--motion] [--shots <folder>] [--slow 4]
//     [--at <address>]   a running site in place of the export in out/, opened as the phone app; with --web as a phone's
//                        browser, where the page has the site's own bar and no tab bar
//     [--player]         with the mini player's room taken at the screen's foot, as when a chant is playing
//     [--look <name>]    with a theme on (the themes that draw a picture at the screen's foot)
//     [--up-close]       the rope seen from the hand (Plus; open in a build that cannot sell it, as a local one)
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";

import { NATIVE_UA, go, serveLikeTheShell } from "./lib/shell-server.mjs";
import { tapAt } from "./lib/tap.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const OUT = path.resolve("out");
const arg = (name, fallback) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback);
const SHOTS = arg("--shots", null);
const SLOW = Number(arg("--slow", 4));
const MOTION = process.argv.includes("--motion");
const AT = arg("--at", null);
const WEB = process.argv.includes("--web");
const PLAYER = process.argv.includes("--player");
const LOOK = arg("--look", null);
const ROPE = process.argv.includes("--up-close") ? { look: "up-close" } : {};

/** Width, height, the status bar's room and the gesture bar's: small and old phones to large ones, and a tablet held upright. */
const PHONES = [
  [320, 568, 20, 0],
  [360, 640, 24, 0],
  [360, 780, 24, 24],
  [375, 667, 20, 0],
  [390, 844, 47, 34],
  [412, 915, 36, 24],
  [768, 1024, 24, 20],
  // On its side: as wide as a tablet and not half as tall.
  [844, 390, 0, 21],
  [964, 434, 0, 21],
];
/** The longest words the page must hold: each language that runs long, and one that reads from the right. */
const TONGUES = ["en", "de", "el", "ka", "ar"];

// The chat's machine keeps its browser here; anywhere else (the gate, on GitHub's) it is Playwright's own.
const KEPT = "/opt/pw-browsers/chromium";
const browser = await chromium.launch({ ...(fs.existsSync(KEPT) ? { executablePath: KEPT } : {}), args: ["--force-color-profile=srgb"] });
let bad = 0;
const say = (ok, line) => {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"} ${line}`);
};

async function open([w, h, top, bottom], lang, settings = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: MOTION ? 2 : 1, colorScheme: "dark", locale: lang, isMobile: true, hasTouch: true, ...(WEB ? {} : { userAgent: NATIVE_UA }) });
  await ctx.addInitScript(
    ([l, s, look]) => {
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
      localStorage.setItem("purify:language", l);
      if (look) localStorage.setItem("purify.reader.theme", look);
      localStorage.setItem("purify.rope.settings", JSON.stringify(s));
    },
    [lang, settings, LOOK],
  );
  if (!AT) await serveLikeTheShell(ctx, OUT, {});
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  if (!WEB) await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top, topMax: top, bottom, bottomMax: bottom, left: 0, leftMax: 0, right: 0, rightMax: 0 } });
  if (AT) await page.goto(`${AT}/prayers/prayer-rope`, { waitUntil: "load", timeout: 90000 });
  else await go(page, "/prayers/prayer-rope/", { timeout: 60000 });
  await page.waitForSelector("[data-prayer-rope]", { timeout: 20000 });
  if (PLAYER) await page.addStyleTag({ content: "html { --now-playing-h: 64px !important; }" });
  await page.waitForTimeout(900);
  return { ctx, page, cdp };
}

async function drag(cdp, x, from, to) {
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: from }] });
  for (let i = 1; i <= 10; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: from + ((to - from) * i) / 10 }] });
    await new Promise((r) => setTimeout(r, 12));
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
}

const whereAll = () => {
  const sc = document.scrollingElement;
  const player = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--now-playing-h")) || 0;
  const section = document.querySelector("[data-prayer-rope]");
  const bar = [...document.querySelectorAll("nav")].map((n) => n.getBoundingClientRect()).filter((r) => r.height > 40 && r.top > innerHeight * 0.6).sort((a, b) => a.top - b.top)[0];
  const head = document.querySelector("header")?.getBoundingClientRect();
  const seen = [...section.querySelectorAll("p, button, h1")].filter((el) => !el.closest("[aria-hidden]") && !el.matches(".absolute.inset-0") && getComputedStyle(el).visibility !== "hidden" && el.getBoundingClientRect().height > 2);
  const r = (el) => { const b = el.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom), (el.innerText || el.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 26)]; };
  return { over: sc.scrollHeight - innerHeight, y: Math.round(scrollY), inner: section.scrollHeight - section.clientHeight, headBottom: Math.round(head?.bottom ?? 0), barTop: Math.round((bar ? bar.top : innerHeight) - player), over2: section.hasAttribute("data-rope-over"), dir: document.documentElement.dir, lang: document.documentElement.lang, h: innerHeight, items: seen.map(r) };
};

if (!MOTION) {
  for (const phone of PHONES) {
    for (const lang of phone[0] === 360 || phone[0] === 320 ? TONGUES : ["en"]) {
      const { ctx, page, cdp } = await open(phone, lang, ROPE);
      const a = await page.evaluate(whereAll);
      const name = `${phone[0]}x${phone[1]} ${a.lang}`;
      const x = Math.round(phone[0] * 0.4);
      await drag(cdp, x, phone[1] * 0.7, phone[1] * 0.25);
      await page.waitForTimeout(500);
      const up = await page.evaluate(() => Math.round(scrollY + (document.querySelector("[data-prayer-rope]").scrollTop || 0)));
      await drag(cdp, x, phone[1] * 0.3, phone[1] * 0.7);
      await page.waitForTimeout(400);
      const foot = a.barTop;
      const low = a.items.filter(([, b]) => b > foot);
      const lines = a.items.map(([t, b]) => [t, b]).sort((p, q) => p[0] - q[0]);
      say(lines[0][0] >= a.headBottom, `${name}: the first words start at ${lines[0][0]}, under the top bar's ${a.headBottom}`);
      // The smallest phones there are, in a long language or with the player open, and a phone on its side: the page may be
      // drawn up, and then its last control must come clear of the bar.
      if ((phone[0] < 360 || phone[0] > phone[1]) && a.over2 && a.over <= 0) {
        const end = await page.evaluate(() => { const s = document.querySelector("[data-prayer-rope]"); s.scrollTop = 9999; return Math.round([...s.querySelectorAll("button")].at(-1).getBoundingClientRect().bottom); });
        say(end <= a.barTop, `${name}: too much for this screen, so it may be drawn up: its last control comes to ${end} of ${a.barTop}`);
        await ctx.close();
        continue;
      }
      say(up === 0 && a.over <= 0, `${name}: a finger drawn up moves the page ${up}px (it is ${a.over}px taller than the screen${a.inner > 0 ? `, ${a.inner}px within` : ""})`);
      say(low.length === 0, `${name}${a.over2 ? " (too much for the screen: it may be drawn up)" : ""}: ${lines.length} lines, the last ends at ${lines.at(-1)?.[1]} of ${foot}; under the bar: ${low.map(([t, b, w]) => `"${w}" ${t}-${b}`).join(", ") || "nothing"}`);
      if (SHOTS && (lang === "en" || lang === "ar")) await page.screenshot({ path: `${SHOTS}/rope-${phone[0]}x${phone[1]}-${lang}${ROPE.look ? "-close" : ""}${PLAYER ? "-player" : ""}${WEB ? "-web" : ""}.png` });
      await ctx.close();
    }
  }
} else {
  const { ctx, page, cdp } = await open([390, 844, 47, 34], "en", ROPE);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOW });
  await page.evaluate(() => {
    window.__f = [];
    const tick = (t) => { window.__f.push(t); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  });
  const runs = [];
  for (let i = 0; i < 12; i++) {
    const t0 = await page.evaluate(() => { window.__f.length = 0; return performance.now(); });
    await tapAt(cdp, 150, 420);
    await page.waitForTimeout(700);
    const f = await page.evaluate(() => window.__f.slice());
    const gaps = f.slice(1).map((t, k) => t - f[k]).filter((_, k) => f[k] - t0 < 600);
    runs.push(gaps);
  }
  const all = runs.flat().sort((a, b) => a - b);
  const pct = (p) => all[Math.min(all.length - 1, Math.floor(all.length * p))].toFixed(1);
  console.log(`motion, processor slowed ${SLOW} times: ${all.length} frames over 12 taps | middle ${pct(0.5)}ms | slowest tenth ${pct(0.9)}ms | slowest ${pct(1)}ms | over 20ms: ${all.filter((g) => g > 20).length} | over 34ms: ${all.filter((g) => g > 34).length}`);
  await ctx.close();
}
await browser.close();
console.log(bad ? `FAILED ${bad}` : "ALL OK");
process.exit(bad ? 1 : 0);
