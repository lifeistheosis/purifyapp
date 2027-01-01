// Does it stutter on an older phone? One script for every part of the app (N56).
//
// It opens a page, or a sheet, by a finger, at his phone's size (434 by 964 at 2.8125, a bar of 46 over and 24 under), with
// the processor made six times slower, scrolls it by a finger, and prints the frames lost.
//
//   node scripts/slow-phone.mjs /saints/                          a page: tapped open from a link to it, then scrolled
//   node scripts/slow-phone.mjs /bible/john/1/ --tap "Aa"         a sheet: what that button opens, on that page
//   node scripts/slow-phone.mjs docs/plans/x/drawing.html         a drawing, or any address (http://localhost:3100/...)
//
//   --tap <name>       the button or link to tap, by its name or a CSS selector. Given twice, the first ones are the way
//                      there and the last is the one measured.
//   --from <page>      where the link to the page is tapped. Else the five tabs are looked through for one.
//   --out <folder>     the app's export (out/). --against <folder> measures a second one turn about, for before and after
//                      (--times 4 or 6 then, so that each goes first as often).
//   --times 3          how often, each in an app newly started. The middle one is printed.
//   --slow 6           how many times slower. --size 434x964   --lang ar   --light
//   --with <file.mjs>  its default export is given the browser context before the app starts: a signed-in reader, made-up
//                      answers of the server. Without it nobody is signed in and the network is closed.
//   --most <n>         fail (exit 1) when more frames than that are lost on the glass, opened or scrolled
//   --json <file>      everything, as numbers
//
// What it says. A phone draws a frame every 17 ms.
//   on the glass   frames in which something should have moved and nothing came: the stutter an eye sees. A scroll and a
//                  transform are drawn by a thread of their own, so a busy page does not always cost one.
//   in the page    frames the page's own thread missed: what is not there yet, what follows a finger by script and what
//                  moves by a height or a shadow waits that long. "Stood still" is the longest of those waits.
// What it does not. A computer without a graphics chip draws this, so the chip's share is not a phone's. What weighs on
// one is named instead: a blur over half of the screen or more, and what moves by being drawn anew where a transform
// would do. That is seen in one look more, which is not counted. The numbers are for before and after on one computer:
// they are no phone's.

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

import { chromium } from "playwright";

import { longPieces, middle, readFrames, readGlass } from "./lib/frames.mjs";
import { pinMotion } from "./lib/motion.mjs";
import { NATIVE_UA, ORIGIN, go, inBundle, serveLikeTheShell } from "./lib/shell-server.mjs";
import { firstTouch } from "./lib/tap.mjs";

const args = process.argv.slice(2);
const taken = new Set();
const all = (name) => args.flatMap((a, i) => (a === name ? (taken.add(i).add(i + 1), [args[i + 1]]) : []));
const opt = (name, fallback) => all(name).at(-1) ?? fallback;
const has = (name) => args.some((a, i) => a === name && taken.add(i));

const taps = all("--tap");
const outs = [opt("--out", "out"), ...all("--against")].map((o) => path.resolve(o));
const TIMES = Number(opt("--times", 3));
const SLOW = Number(opt("--slow", 6));
const [W, H] = opt("--size", "434x964").split("x").map(Number);
const LANG = opt("--lang", "en");
const FROM = opt("--from", null);
const WITH = opt("--with", null);
const MOST = opt("--most", null);
const JSON_FILE = opt("--json", null);
const LIGHT = has("--light");
const [what] = args.filter((_, i) => !taken.has(i));
if (!what) {
  console.error("Say which page: node scripts/slow-phone.mjs /saints/   (the top of this file tells the rest)");
  process.exit(2);
}
const inApp = what.startsWith("/") && !(fs.existsSync(what) && fs.statSync(what).isFile());
const address = inApp ? what : /^https?:/.test(what) ? what : pathToFileURL(path.resolve(what)).href;
const TABS = ["/", "/bible/", "/discover/", "/prayers/", "/you/"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const prepare = WITH ? (await import(pathToFileURL(path.resolve(WITH)).href)).default : null;

/** Playwright puts a touch listener of its own on a page, one the browser has to wait for: every scroll is then driven by
 *  the page's thread, which no reader's is. (Found January 1, 2027: 183 frames read as lost where 15 were.) */
function withoutTheToolsOwn() {
  const add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (kind, fn, how) {
    if (/^touch/.test(kind) && String(fn).includes("_hitTargetInterceptor")) return;
    return add.call(this, kind, fn, how);
  };
}

/** In the page: every frame's time and every piece of work over 50 ms, from the start. */
function listen() {
  const s = (window.__slowPhone = { frames: [], tasks: [] });
  const tick = (t) => {
    s.frames.push(t);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  try {
    new PerformanceObserver((l) => l.getEntries().forEach((e) => s.tasks.push({ at: e.startTime, ms: e.duration }))).observe({ type: "longtask" });
  } catch {}
}

/** In the page: the thing to tap, brought into reach. Answers where, or null. */
async function findIt({ name, href }) {
  const seen = (e) => {
    const q = e.getBoundingClientRect();
    return q.width > 8 && q.height > 8 && getComputedStyle(e).visibility !== "hidden" && !e.closest("[inert],[aria-hidden='true']");
  };
  const plain = (x) => (x ?? "").trim().replace(/\s+/g, " ").toLowerCase();
  const bare = (p) => p.replace(/\/+$/, "") || "/";
  let list;
  if (href) list = [...document.querySelectorAll("a[href]")].filter((a) => bare(new URL(a.href).pathname) === bare(href));
  else {
    const named = [...document.querySelectorAll("button,a,[role=button],[role=tab],[role=menuitem],summary,label")];
    const of = (e) => [plain(e.getAttribute("aria-label")), plain(e.innerText)].filter(Boolean);
    list = [...named.filter((e) => of(e).includes(plain(name))), ...named.filter((e) => of(e).some((n) => n.startsWith(plain(name))))];
    if (!list.length)
      try {
        list = [...document.querySelectorAll(name)];
      } catch {}
  }
  for (const e of list.filter(seen)) {
    for (const block of [null, "center"]) {
      if (block) {
        e.scrollIntoView({ block, inline: "center", behavior: "instant" });
        await new Promise((r) => setTimeout(r, 400));
      }
      const q = [...e.getClientRects()].sort((a, b) => b.width * b.height - a.width * a.height)[0];
      if (!q) continue;
      const [x, y] = [q.left + q.width / 2, q.top + q.height / 2];
      const top = x > 0 && y > 0 && x < innerWidth && y < innerHeight ? document.elementFromPoint(x, y) : null;
      if (top && (e.contains(top) || top.contains(e))) return { x, y };
    }
  }
  return null;
}

/** In the page: what stands open over it, and the largest thing in it, or in the page, that scrolls. */
function whatScrolls(sheet) {
  const open = [...document.querySelectorAll("[role=dialog],[role=menu],[role=listbox],dialog[open]")].filter((e) => e.getClientRects().length);
  if (sheet === undefined) return open.length;
  const size = (e) => e.clientWidth * e.clientHeight;
  const inside = sheet && open.length ? [...open.at(-1).querySelectorAll("*"), open.at(-1)] : [];
  const e = inside.filter((x) => x.scrollHeight > x.clientHeight + 24 && /auto|scroll/.test(getComputedStyle(x).overflowY)).sort((a, b) => size(b) - size(a))[0];
  if (sheet && !e) return null;
  const root = document.scrollingElement;
  if (!sheet && root.scrollHeight <= innerHeight + 24) return null;
  const q = e ? e.getBoundingClientRect() : { left: 0, right: innerWidth, top: 110, bottom: innerHeight - 110 };
  window.__slowPhoneAt = () => (e ?? root).scrollTop;
  return { x: (q.left + q.right) / 2, top: Math.max(q.top, 60), bottom: Math.min(q.bottom, innerHeight - 30) };
}

/** In the page, in the look that is not counted: what a phone's chip has to draw anew. */
async function whatIsDrawnAnew(ms) {
  const moved = new Set();
  let blur = 0;
  const cheap = /^(transform|translate|scale|rotate|opacity|offset|computedOffset|easing|composite|visibility|pointerEvents|display)$/;
  for (const end = performance.now() + ms; performance.now() < end; ) {
    for (const a of document.getAnimations()) {
      if (a.playState !== "running" || /^::view-transition/.test(a.effect?.pseudoElement ?? "")) continue;
      const q = a.effect?.target?.getBoundingClientRect?.();
      if (!q || q.width * q.height < (innerWidth * innerHeight) / 20) continue;
      for (const k of a.effect.getKeyframes()) for (const p of Object.keys(k)) if (!cheap.test(p)) moved.add(p.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`));
    }
    for (const e of document.querySelectorAll("body *")) {
      const c = getComputedStyle(e);
      if (!(c.backdropFilter ?? "none").includes("blur") || c.visibility === "hidden" || +c.opacity === 0) continue;
      const q = e.getBoundingClientRect();
      const part = (Math.max(0, Math.min(q.right, innerWidth) - Math.max(q.left, 0)) * Math.max(0, Math.min(q.bottom, innerHeight) - Math.max(q.top, 0))) / (innerWidth * innerHeight);
      blur = Math.max(blur, part);
    }
    await new Promise((r) => setTimeout(r, 60));
  }
  return { moved: [...moved], blur: Math.round(blur * 100) };
}

/** A thumb: it touches, goes `by` px in `ms`, and lifts while it still moves. Told as it goes, never waited for. */
async function flick(cdp, x, y, by, ms) {
  const sent = [];
  const tell = (type, at) => sent.push(cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: at, id: 1, radiusX: 12, radiusY: 12 }] }));
  const n = Math.round(ms / 16);
  const t0 = Date.now();
  tell("touchStart", y);
  for (let i = 1; i <= n; i++) {
    const left = t0 + (i * ms) / n - Date.now();
    if (left > 0) await sleep(left);
    tell("touchMove", y + (by * i) / n);
  }
  tell("touchEnd");
  await Promise.all(sent);
}

/** No request and no long work for 1.2 s (15 s at the most): the app goes on reading its other pages after it starts. */
async function quiet(page) {
  let last = Date.now();
  const heard = () => (last = Date.now());
  page.on("request", heard);
  for (const end = Date.now() + 15000; Date.now() < end && Date.now() - last < 1200; ) await sleep(150);
  page.off("request", heard);
}

const now = (page) => page.evaluate(() => performance.now());
const stretch = async (page, from, to) => {
  const { frames, tasks } = await page.evaluate(() => window.__slowPhone);
  return { ...readFrames(frames, from, to), ...longPieces(tasks, from, to), from, to };
};

/** The browser's own record of its frames, in the page's time. Started before a part and read after it. */
async function watchGlass(page, cdp) {
  const events = [];
  const heard = (e) => events.push(...e.value);
  cdp.on("Tracing.dataCollected", heard);
  await cdp.send("Tracing.start", { categories: "cc,benchmark,blink.user_timing", transferMode: "ReportEvents" });
  const zero = await page.evaluate(() => performance.mark("slow-phone").startTime);
  return async () => {
    const over = new Promise((r) => cdp.once("Tracing.tracingComplete", r));
    await cdp.send("Tracing.end");
    await over;
    cdp.off("Tracing.dataCollected", heard);
    const mark = events.find((e) => e.name === "slow-phone");
    if (!mark) throw new Error("the browser's record of its frames did not come");
    return events
      .filter((e) => e.name === "PipelineReporter" && e.ph === "b")
      .map((e) => ({ at: (e.ts - mark.ts) / 1000 + zero, r: e.args?.frame_reporter ?? e.args?.chrome_frame_reporter ?? {} }))
      .map(({ at, r }) => ({ at, id: `${r.frame_source} ${r.frame_sequence}`, state: String(r.state).replace("STATE_", ""), moving: r.affects_smoothness === true }));
  };
}

async function once(browser, out, look) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2.8125, isMobile: true, hasTouch: true, colorScheme: LIGHT ? "light" : "dark", locale: LANG === "en" ? "en-US" : LANG, serviceWorkers: "block", ...(inApp ? { userAgent: NATIVE_UA } : {}) });
  try {
    await pinMotion(ctx, "on");
    await ctx.addInitScript(withoutTheToolsOwn);
    await ctx.addInitScript(listen);
    if (inApp) {
      await serveLikeTheShell(ctx, out);
      await ctx.addInitScript((lang) => {
        const kept = { "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:tour": JSON.stringify({ "2.0": "finished", "2.1": "finished" }), ...(lang === "en" ? {} : { "CapacitorStorage.purify_locale": lang, purify_locale: lang, "purify:locale": lang }) };
        for (const [k, v] of Object.entries(kept)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
        if (lang !== "en") document.cookie = `purify_locale=${lang}; path=/`;
        window.androidBridge = { postMessage() {} };
        window.Capacitor = { ...(window.Capacitor ?? {}), getPlatform: () => "android", isNativePlatform: () => true };
      }, LANG);
    }
    await prepare?.(ctx, { origin: ORIGIN });
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { top: 46, topMax: 46, bottom: 24, bottomMax: 24, left: 0, leftMax: 0, right: 0, rightMax: 0 } }).catch(() => {});
    const slow = (rate) => cdp.send("Emulation.setCPUThrottlingRate", { rate });
    const touch = async ({ x, y }) => {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 1, radiusX: 12, radiusY: 12 }] });
      await sleep(70);
      const t = await now(page);
      // Not waited for: a page that is busy answers late, and that is what is measured.
      cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }).catch(() => {});
      return t;
    };
    const told = { notes: [] };
    /** What a tap opens: from the finger's lift until it is there and the screen has kept its pace for 400 ms. */
    const opened = async (spot, there) => {
      await slow(SLOW);
      await sleep(500);
      const rest = await now(page);
      await sleep(600);
      told.rest = await stretch(page, rest, rest + 600);
      const glass = look ? null : await watchGlass(page, cdp);
      const from = await touch(spot);
      if (look) return void (told.look = await page.evaluate(whatIsDrawnAnew, 900));
      const came = await page.waitForFunction(there.fn, there.arg, { timeout: 12000, polling: "raf" }).then(() => now(page), () => null);
      if (came === null) throw new Error(`nothing opened in 12 seconds after the tap${taps.length ? ` on "${taps.at(-1)}"` : ""}`);
      let to = came;
      for (const end = Date.now() + 8000; Date.now() < end; ) {
        await sleep(400);
        const t = await now(page);
        const { lost } = await stretch(page, t - 400, t);
        to = t;
        if (lost <= 1) break;
      }
      told.opened = { ...(await stretch(page, from, to)), glass: readGlass(await glass(), from, to), there: Math.round(came - from) };
    };

    if (!inApp) await page.goto(address, { waitUntil: "load" });
    else {
      let spot = null;
      const places = FROM ? [FROM] : TABS.filter((t) => t !== what);
      if (!taps.length)
        for (const place of places) {
          await go(page, place);
          await sleep(1500);
          spot = await page.evaluate(findIt, { href: what });
          if (spot) {
            told.notes.push(`opened from ${place}`);
            break;
          }
        }
      if (spot) {
        await firstTouch(page, cdp);
        await quiet(page);
        spot = (await page.evaluate(findIt, { href: what })) ?? spot;
        await opened(spot, { fn: (p) => location.pathname.replace(/\/+$/, "") === p.replace(/\/+$/, ""), arg: what });
      } else {
        if (!taps.length && what !== "/") told.notes.push("no link to it was found, so only its scroll is measured (--from says where one is)");
        await go(page, what);
        await sleep(1500);
      }
    }
    await firstTouch(page, cdp).catch(() => {});
    await quiet(page);

    for (const [i, name] of taps.entries()) {
      const last = i === taps.length - 1;
      const spot = await page.evaluate(findIt, { name });
      if (!spot) {
        const names = await page.evaluate(() => [...new Set([...document.querySelectorAll("button,[role=button]")].filter((e) => e.getClientRects().length).map((e) => (e.getAttribute("aria-label") ?? e.innerText).trim().replace(/\s+/g, " ").slice(0, 40)).filter(Boolean))].slice(0, 24));
        throw new Error(`no "${name}" to tap on ${inApp ? what : path.basename(what)}. Its buttons: ${names.join(" | ") || "none"}`);
      }
      if (last) await opened(spot, { fn: (n) => [...document.querySelectorAll("[role=dialog],[role=menu],[role=listbox],dialog[open]")].filter((e) => e.getClientRects().length).length > n, arg: await page.evaluate(whatScrolls) });
      else {
        await touch(spot);
        await sleep(1400);
      }
    }
    if (look) return told;

    const at = await page.evaluate(whatScrolls, taps.length > 0);
    if (!at) told.notes.push(taps.length ? "what it opened has nothing to scroll" : "the page fits the screen");
    else {
      await slow(SLOW);
      await sleep(600);
      const room = at.bottom - at.top;
      const glass = await watchGlass(page, cdp);
      const from = await now(page);
      const was = await page.evaluate(() => window.__slowPhoneAt());
      let far = 0;
      for (const way of [-1, -1, -1, 1, 1]) {
        await flick(cdp, at.x, at.top + room * (way < 0 ? 0.8 : 0.2), way * room * 0.55, 220);
        await sleep(520);
        far = Math.max(far, Math.abs((await page.evaluate(() => window.__slowPhoneAt())) - was));
      }
      await sleep(500);
      if (far < 8) throw new Error("the finger did not scroll it");
      const to = await now(page);
      told.scrolled = { ...(await stretch(page, from, to)), glass: readGlass(await glass(), from, to), far: Math.round(far) };
    }
    return told;
  } finally {
    await ctx.close();
  }
}

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch({ ...(fs.existsSync(own) ? { executablePath: own } : {}), args: ["--no-sandbox"] });
const tries = outs.map(() => []);
const looks = [];
try {
  for (const o of inApp ? outs : []) if (!inBundle(o, what)) throw new Error(`${what} is not in the export at ${o}`);
  // The order turns at each round: the build measured first of two read a third heavier when it always went first.
  for (let n = 0; n < TIMES; n++) {
    const round = [...(inApp ? outs : outs.slice(0, 1)).entries()];
    for (const [i, out] of n % 2 ? round.reverse() : round) tries[i].push(await once(browser, out, false));
  }
  for (const out of inApp ? outs : outs.slice(0, 1)) looks.push((await once(browser, out, true)).look ?? null);
} catch (e) {
  console.error(`slow-phone: ${e.message.split("\n")[0]}`);
  await browser.close();
  process.exit(2);
}
await browser.close();

console.log(`${what}${taps.map((t) => ` > ${t}`).join("")}, ${W} by ${H}, the processor ${SLOW} times slower, the middle of ${TIMES}`);
let over = false;
for (const [i, list] of tries.entries()) {
  if (!list.length) continue;
  if (outs.length > 1 && inApp) console.log(`\n${outs[i]}`);
  for (const part of ["opened", "scrolled"]) {
    const had = list.map((t) => t[part]).filter(Boolean);
    if (!had.length) continue;
    const m = middle(had);
    if (MOST !== null && m.glass.lost > Number(MOST)) over = true;
    const tries_ = (f) => (had.length > 1 ? ` (${had.map(f).join(", ")})` : "");
    console.log(`  ${part}`);
    console.log(`    on the glass   ${m.glass.lost} lost of ${m.glass.lost + m.glass.came}${tries_((h) => h.glass.lost)}`);
    console.log(`    in the page    ${m.lost} missed of ${m.lost + m.drawn}${tries_((h) => h.lost)}, stood still ${m.longest} ms at the most, ${m.pieces ? `long work ${m.all} ms in ${m.pieces}, the longest ${m.worst}` : "no long work"}`);
    if (part === "opened") console.log(`    there after    ${m.there} ms`);
  }
  const rest = Math.min(...list.map((t) => t.rest?.lost ?? 0));
  if (rest > 1) console.log(`  before the tap the page missed ${rest} of 36 with nothing going on: something on it never rests, or this computer is busy`);
  for (const note of new Set(list.flatMap((t) => t.notes))) console.log(`  ${note}`);
  const l = looks[i];
  if (l?.blur >= 50) console.log(`  a blur over ${l.blur}% of the screen: heavy for a phone's chip, and not in the numbers`);
  if (l?.moved.length) console.log(`  drawn anew as it moves: ${l.moved.join(", ")}`);
}
if (JSON_FILE) fs.writeFileSync(JSON_FILE, JSON.stringify({ what, taps, slow: SLOW, size: [W, H], outs, tries, looks }, null, 1));
if (over) console.log(`\nMore than ${MOST} lost.`);
process.exit(over ? 1 : 0);
