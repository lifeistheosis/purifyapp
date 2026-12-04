// A film of an event's journey (History, Step by step) as a reader uses it on a phone: the page a
// little above the journey, then each step read on the board, while the board travels to the step's
// places, its picture holds the screen and then gives it back, and the pieces make their moves.
//
// The board (2026-12-04) fills the screen and reads each step at its middle, the step a screen of
// scroll (a step with a picture a little more), and its pieces and arrows follow the scroll through
// the step (components/history/EventJourney.tsx). So in a step with a picture the film stops twice,
// on the picture and then on the board once its moves are made, and in one without, once; between
// the two it moves at a slow finger's pace, so the moves are seen being made, and its pause lets the
// fire and the smoke play. `--to <step>` ends the film on that step (counted from 0).
//
// His ask, 2026-12-04: "Send me an MP4 video of it being utilized and high quality." A screen recorder
// keeps whatever frames the machine manages to draw in time, so a slow machine films a stutter the
// page does not have. This one renders the film the way an animation is rendered: the page runs on a
// clock this script moves (timers, animation frames, performance.now and Date.now, and every CSS
// transition and animation, paused and set to its age), one sixtieth of a second per frame, and each
// frame is taken only once the page has finished drawing it (React's commit, the scroll events, a
// picture's decode). Every frame is exact, at any machine's speed.
//
//   node scripts/journey-film.mjs [--slug fall-of-constantinople] [--base https://purifyapp.net]
//                                 [--out journey.mp4] [--seconds 9] [--to 5]
//
// The film: a phone of 390 by 844 at 3x (1170 by 2532 pixels, an iPhone's sharpness), dark, 60 frames a
// second, H.264 (high, CRF 17, BT.709), silent, about 46 seconds for eleven steps. The browser scrolls in
// whole CSS pixels and a 3x phone in its own, a third of one: each frame is drawn at the whole pixel and
// the screen's scrolling part (under the top bar, the section tabs while they show, the stage once it is
// pinned) moved by the rest, so the end of a flick slows as a phone's does instead of moving a pixel,
// stopping and moving again. --seconds stops it
// early, for a look at the first steps before the whole render. It needs ffmpeg and Playwright's
// Chromium; a 46-second film takes about six minutes on four cores. It only reads the site, and its
// tracking calls never leave the browser: a film of the live site is not a visit.
//
// First used for the 1453 pilot (docs/plans/v2.0/history-journey.md); the Plus look and each event
// the journey reaches are filmed the same way. Work not yet on the website (the Plus look before his
// yes) is filmed from a local server, `--base http://localhost:3124`: on a dev server the page never
// hears its live reload (which reloads it endlessly in a phone's emulation) and the dev overlay's
// button is hidden, so the film is of the page alone. The Plus look's pictures move as scenes in
// WebGL, and a headless browser has no GPU, so the browser draws them in software (SwiftShader).
import { spawn } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const sharp = require("sharp");

const arg = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
};
const slug = arg("slug", "fall-of-constantinople");
const base = arg("base", "https://purifyapp.net").replace(/\/$/, "");
const out = arg("out", `journey-${slug}.mp4`);
const limit = Number(arg("seconds", "0"));
const last = Number(arg("to", "-1"));

const FPS = 60;
const DT = 1000 / FPS;
const W = 390;
const H = 844;
const DPR = 3;

// The film's script: a still start, then for each step a finger's flick (it follows the finger for a
// moment, is let go and slows to a stop, as a phone's scroll does) to its picture and a pause on it,
// a slow, even drag through the board's moves, and a pause to read. The last pause is the longest,
// for the fire and the smoke.
const HOLD_START = 1300;
const FLICK = 1300;
const PICTURE_HOLD = 1500;
const GLIDE = 2400;
const HOLD = 2300;
const HOLD_END = 5200;
const FLICK_RISE = 0.06; // seconds: the finger taking up speed
const FLICK_FALL = 0.3; // seconds: the scroll slowing once let go

// The page's own clock, off until the film starts (the page loads in real time).
const shim = () => {
  const realNow = performance.now.bind(performance);
  const realDateNow = Date.now.bind(Date);
  const realRAF = window.requestAnimationFrame.bind(window);
  const realCAF = window.cancelAnimationFrame.bind(window);
  const realST = window.setTimeout.bind(window);
  const realCT = window.clearTimeout.bind(window);
  const realSI = window.setInterval.bind(window);
  const realCI = window.clearInterval.bind(window);
  const V = { on: false, t: 0, t0: 0, dateBase: 0, seq: 1, gen: 0, timers: new Map(), rafs: new Map(), anims: new WeakMap() };
  Object.defineProperty(window, "__film", { value: V });
  performance.now = () => (V.on ? V.t : realNow());
  Date.now = () => (V.on ? Math.round(V.dateBase + V.t) : realDateNow());
  window.requestAnimationFrame = (cb) => {
    if (!V.on) return realRAF(cb);
    const id = 1e9 + V.seq++;
    V.rafs.set(id, cb);
    return id;
  };
  window.cancelAnimationFrame = (id) => (V.rafs.has(id) ? V.rafs.delete(id) : realCAF(id));
  const timer = (fn, ms, args, repeat) => {
    const id = 1e9 + V.seq++;
    const delay = Math.max(0, Number(ms) || 0);
    const every = repeat ? Math.max(4, delay) : 0;
    V.timers.set(id, { at: V.t + (repeat ? every : delay), fn, args, every, order: V.seq, gen: V.gen, zero: delay === 0 });
    return id;
  };
  window.setTimeout = (fn, ms, ...args) => (V.on ? timer(fn, ms, args, false) : realST(fn, ms, ...args));
  window.clearTimeout = (id) => (V.timers.has(id) ? V.timers.delete(id) : realCT(id));
  window.setInterval = (fn, ms, ...args) => (V.on ? timer(fn, ms, args, true) : realSI(fn, ms, ...args));
  window.clearInterval = (id) => (V.timers.has(id) ? V.timers.delete(id) : realCI(id));

  V.start = () => {
    V.t = realNow();
    V.t0 = V.t;
    V.dateBase = realDateNow() - V.t;
    V.on = true;
  };
  // Timers due by `to`, in order (a zero delay set inside this step waits for the next frame, so a
  // chain of them cannot spin); then the animation frames queued before this one.
  V.advanceTo = (to) => {
    V.gen += 1;
    for (let guard = 0; guard < 5000; guard += 1) {
      let pick = null;
      let pickId = 0;
      for (const [id, tm] of V.timers) {
        if (tm.at > to || (tm.zero && tm.gen === V.gen)) continue;
        if (!pick || tm.at < pick.at || (tm.at === pick.at && tm.order < pick.order)) {
          pick = tm;
          pickId = id;
        }
      }
      if (!pick) break;
      V.t = Math.max(V.t, pick.at);
      if (pick.every) {
        pick.at += pick.every;
        pick.order = V.seq++;
      } else V.timers.delete(pickId);
      try {
        if (typeof pick.fn === "function") pick.fn(...pick.args);
      } catch (e) {
        console.error(e);
      }
    }
    V.t = to;
    const batch = [...V.rafs];
    V.rafs.clear();
    for (const [, cb] of batch) {
      try {
        cb(V.t);
      } catch (e) {
        console.error(e);
      }
    }
  };
  // Every CSS transition and animation held on the same clock: paused, and set to its age.
  V.sync = () => {
    for (const a of document.getAnimations()) {
      // A scroll-driven animation keeps its own timeline: the scroll.
      if (a.timeline !== document.timeline) continue;
      let born = V.anims.get(a);
      if (born === undefined) {
        born = V.t;
        V.anims.set(a, born);
        try {
          a.pause();
        } catch {}
      }
      try {
        a.currentTime = V.t - born;
      } catch {}
    }
  };
  const tick = () => new Promise((r) => realST(r, 0));
  const frame = () =>
    new Promise((r) => {
      const k = realST(r, 120);
      realRAF(() => {
        realCT(k);
        r();
      });
    });
  // One frame of the film: the scroll, the clock, then the page left to finish (React's commit, the
  // scroll events, a picture's decode) before the transitions are caught at their first moment.
  V.step = async (y, to) => {
    window.scrollTo({ top: y, left: 0, behavior: "instant" });
    V.advanceTo(to);
    V.sync();
    await tick();
    await frame();
    await tick();
    await frame();
    await tick();
    V.sync();
    return V.region();
  };
  // Where the screen's scrolling part begins: under the fixed top bar, under the section tabs while
  // they stand pinned and seen, under the stage once it is pinned.
  V.region = () => {
    let top = 0;
    for (let el = document.elementFromPoint(window.innerWidth / 2, 8); el && el !== document.body; el = el.parentElement) {
      if (getComputedStyle(el).position === "fixed") {
        top = Math.max(top, el.getBoundingClientRect().bottom);
        break;
      }
    }
    const stuck = (el) => el && Math.abs(el.getBoundingClientRect().top - (parseFloat(getComputedStyle(el).top) || 0)) < 0.5;
    const tabs = document.querySelector("[data-event-parts]");
    if (stuck(tabs) && !tabs.hasAttribute("data-under-map")) top = Math.max(top, tabs.getBoundingClientRect().bottom);
    const stage = document.querySelector("[data-journey-stage]");
    if (stuck(stage)) top = Math.max(top, stage.getBoundingClientRect().bottom);
    return { y: window.scrollY, top };
  };
};

// A phone's scrollbars are hidden until a finger moves the page; here they are never drawn.
const hideBars = () => {
  const css = "html{scrollbar-width:none}::-webkit-scrollbar{display:none}";
  const add = () => {
    const s = document.createElement("style");
    s.textContent = css;
    document.head.appendChild(s);
  };
  if (document.head) add();
  else document.addEventListener("DOMContentLoaded", add);
};

// The container's own Chromium where there is one (the repo's Playwright expects another build).
const own = "/opt/pw-browsers/chromium";
const gl = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own, args: gl } : { args: gl });
const ctx = await browser.newContext({
  viewport: { width: W, height: H },
  deviceScaleFactor: DPR,
  isMobile: true,
  hasTouch: true,
  colorScheme: "dark",
  reducedMotion: "no-preference",
});
await ctx.addInitScript(hideBars);
await ctx.addInitScript(shim);
const local = /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(base);
if (local) {
  await ctx.routeWebSocket(/hmr/, (ws) => {
    const server = ws.connectToServer();
    ws.onMessage((m) => server.send(m));
    server.onMessage((m) => {
      const t = typeof m === "string" ? m : "";
      if (/"(turbopack-message|building|built|serverComponentChanges|reloadPage|serverError)"/.test(t)) return;
      ws.send(m);
    });
  });
  await ctx.addInitScript(() => {
    const add = () => {
      const s = document.createElement("style");
      s.textContent = "nextjs-portal{display:none!important}";
      document.head.appendChild(s);
    };
    if (document.head) add();
    else document.addEventListener("DOMContentLoaded", add);
  });
}
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("page error:", e.message));
await page.route("**/api/track**", (r) => r.abort());
await page.goto(`${base}/history/${slug}`, { waitUntil: "load", timeout: 120000 });
await page.waitForSelector("[data-journey-stage] svg path", { timeout: 60000 });
await page.evaluate(() => document.fonts.ready);

// Where the film stops: the subhead a little down the screen, then in each step its picture (a sixth
// of the way through the step, while the picture holds the screen) and the board once its moves are
// made (0.86 of the way; lib/history/board.ts, ART_HOLDS and MOVES). The page reads a step where the
// board's middle is, once the board is pinned; a step with a picture is a longer stretch of scroll.
const marks = await page.evaluate((upTo) => {
  const stage = document.querySelector("[data-journey-stage]");
  const journey = document.querySelector("[data-journey]");
  const pin = parseFloat(getComputedStyle(stage).top) || 48;
  const tall = stage.getBoundingClientRect().height;
  const line = pin + tall / 2;
  const doc = (el) => window.scrollY + el.getBoundingClientRect().top;
  const sub = journey.previousElementSibling ?? journey;
  const items = [...document.querySelectorAll("[data-step]")];
  const stops = items.slice(0, upTo < 0 ? items.length : upTo + 1).map((el) => {
    const at = (f) => Math.round(doc(el) + f * el.offsetHeight - line);
    return { picture: el.offsetHeight > tall * 1.2 ? at(0.16) : null, board: at(0.86) };
  });
  return { start: Math.max(0, Math.round(doc(sub) - 230)), stops };
}, last);
if (!marks.stops.length) throw new Error(`No journey on /history/${slug}.`);

// Every picture fetched and decoded once, as a reader's phone would have them by the time they read.
for (const s of marks.stops) {
  for (const y of [s.picture, s.board]) {
    if (y === null) continue;
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(1400);
  }
}
await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), marks.start);
await page.waitForTimeout(3500);

const flickTable = (() => {
  const n = 2000;
  const ys = [0];
  let s = 0;
  for (let k = 1; k <= n; k += 1) {
    const t = ((k - 0.5) / n) * (FLICK / 1000);
    s += (1 - Math.exp(-t / FLICK_RISE)) * Math.exp(-t / FLICK_FALL);
    ys.push(s);
  }
  return ys.map((v) => v / s);
})();
const flick = (k) => flickTable[Math.round(Math.min(1, Math.max(0, k)) * (flickTable.length - 1))];
// A slow drag through a step's moves: it gathers pace from rest and comes back to rest, and never
// passes its mark.
const drag = (k) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, k)));
const segs = [];
let at = 0;
let from = marks.start;
const hold = (ms) => {
  segs.push({ t0: at, t1: at + ms, a: from, b: from });
  at += ms;
};
const go = (to, ms, ease) => {
  segs.push({ t0: at, t1: at + ms, a: from, b: to, ease });
  at += ms;
  from = to;
};
hold(HOLD_START);
marks.stops.forEach((s, i) => {
  if (s.picture !== null) {
    go(s.picture, FLICK, flick);
    hold(PICTURE_HOLD);
    go(s.board, GLIDE, drag);
  } else if (i === 0) go(s.board, FLICK, flick);
  else go(s.board, GLIDE, drag);
  hold(i === marks.stops.length - 1 ? HOLD_END : HOLD);
});
const total = limit > 0 ? Math.min(at, limit * 1000) : at;
const yAt = (t) => {
  const s = segs.find((g) => t < g.t1) ?? segs[segs.length - 1];
  return s.ease ? s.a + (s.b - s.a) * s.ease((t - s.t0) / (s.t1 - s.t0)) : s.b;
};
const frames = Math.round((total / 1000) * FPS);
console.log(`${slug}: ${marks.stops.length} steps, ${(total / 1000).toFixed(1)} s (of ${(at / 1000).toFixed(1)}), ${frames} frames`);

const ff = spawn(
  "ffmpeg",
  [
    "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", `${W * DPR}x${H * DPR}`, "-framerate", String(FPS), "-i", "-",
    "-vf", "scale=in_range=pc:out_range=tv:out_color_matrix=bt709:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p",
    "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-profile:v", "high", "-level:v", "5.1",
    "-x264-params", "aq-mode=3:deblock=-1,-1",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
    "-r", String(FPS), "-movflags", "+faststart", out,
  ],
  { stdio: ["pipe", "inherit", "inherit"] },
);
const ffDone = new Promise((r) => ff.on("close", r));
// The rows from `top` down moved by `s` screen pixels (down when positive), the edge row repeated into
// the gap: one or two rows at most, at the edge of the stage or of the screen.
const shiftRows = (buf, stride, top, h, s) => {
  if (s > 0) {
    buf.copyWithin((top + s) * stride, top * stride, (h - s) * stride);
    for (let r = top; r < top + s; r += 1) buf.copyWithin(r * stride, (top + s) * stride, (top + s + 1) * stride);
  } else {
    const k = -s;
    buf.copyWithin(top * stride, (top + k) * stride, h * stride);
    for (let r = h - k; r < h; r += 1) buf.copyWithin(r * stride, (h - k - 1) * stride, (h - k) * stride);
  }
};
const write = (buf) => new Promise((r) => (ff.stdin.write(buf) ? r() : ff.stdin.once("drain", r)));

await page.evaluate(() => window.__film.start());
const began = Date.now();
for (let k = 0; k < frames; k += 1) {
  const t = k * DT;
  const want = yAt(t);
  const at = await page.evaluate(([y, to]) => window.__film.step(y, window.__film.t0 + to), [want, t]);
  // Playwright's own capture, which knows the phone's scale (a second DevTools session does not).
  const png = await page.screenshot({ type: "png", caret: "initial", scale: "device", timeout: 60000 });
  const { data, info } = await sharp(png).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const s = Math.round((at.y - want) * DPR);
  if (s !== 0) shiftRows(data, info.width * 3, Math.ceil(at.top * DPR), info.height, s);
  await write(data);
  if (k % 600 === 0) console.log(`frame ${k} of ${frames}, ${((Date.now() - began) / 1000).toFixed(0)} s`);
}
ff.stdin.end();
const code = await ffDone;
await browser.close();
if (code !== 0) throw new Error(`ffmpeg ended with ${code}`);
console.log(`${out}: ${((Date.now() - began) / 1000).toFixed(0)} s to render`);
