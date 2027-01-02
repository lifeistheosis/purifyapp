// Build 98 note 13 (his word of 2026-11-15, about 22:02 UTC: "it should automatically follow the lyrics
// one started"): a chant's words meet the singing once it starts. The walk does what he did: the Prayer
// Rope Anthem's page as the Android shell shows it, read by a finger down to the middle of the song (the
// page itself scrolls until the chant is begun, 2.2, N49), then Play, the page's one button. Asked of every
// quarter second for eight seconds: is the line being sung (or, before any is sung, the first) inside the
// words' view? Within 1.2 s of Play it must be, and from then on it must stay so. The page must have folded
// to the singing by then, be no longer than the screen, and have left no part of the movement lying on it.
// Then a seek (a tap on a late line) and the same question. Run with motion on and with Purify's motion off.
// Before all that, at rest, on a phone, on a tablet and on a phone turned on its side: the icon, the name and Play are what
// stands at their own places. On a tablet the ground behind Play once lay over the icon and the name (2027-01-02); every
// box was where it belonged, so only an eye saw it.
// The recording and its timing are the website's, answered from public/ as the website answers them. Run
// from the repository's root; writes nothing.
//   node scripts/gate/chant-follow.mjs [WxH] [export folder, default out/]
import fs from "node:fs";
import path from "node:path";

import { chromium } from "playwright";

import { motionOptions, pinMotion } from "../lib/motion.mjs";
import { NATIVE_UA, go, serveLikeTheShell } from "../lib/shell-server.mjs";

const OWN = "/opt/pw-browsers/chromium";
const ROOT = new URL("../..", import.meta.url).pathname;
const [W, H] = (process.argv[2] ?? "390x844").split("x").map(Number);
const OUT = path.resolve(process.argv[3] ?? path.join(ROOT, "out"));
const SLUG = "prayer-rope-anthem";

const browser = await chromium.launch(fs.existsSync(OWN) ? { executablePath: OWN, args: ["--autoplay-policy=no-user-gesture-required"] } : {});
console.log(`The Anthem's words from Play, at ${W} by ${H}, on ${path.relative(ROOT, OUT) || OUT}`);

/** The box, the line being sung (or the first, before any), and whether that line is inside the box's view. */
function where() {
  const box = document.querySelector('[data-sung-look="page"]');
  if (!box) return { box: false };
  const rows = [...box.querySelectorAll("li[data-sung]")];
  const lit = rows.findIndex((r) => r.getAttribute("data-sung") === "lit");
  // The player's own state, as the page's player shows it: Pause while it plays, and where it is.
  const dock = document.querySelector('[data-chant-control="dock"]');
  const playing = Boolean(dock?.querySelector('button[aria-label^="Pause"]'));
  const bar = dock?.querySelector("[aria-valuenow]");
  const target = lit >= 0 ? lit : 0;
  const row = rows[target];
  const b = box.getBoundingClientRect();
  const r = row?.getBoundingClientRect();
  const inView = Boolean(r && r.top >= b.top - 1 && r.bottom <= b.bottom + 1);
  // At rest the page scrolls; begun, the words' own box does.
  const top = Math.round(Math.max(box.scrollTop, scrollY));
  const screen = document.querySelector(".chant-screen");
  const folded = { begun: Boolean(screen?.hasAttribute("data-begun")), over: document.documentElement.scrollHeight - innerHeight, left: document.querySelectorAll("body > [inert][aria-hidden], .dock-colour").length };
  return { box: true, rows: rows.length, lit, target, top, inView, t: bar ? Number(bar.getAttribute("aria-valuenow")) : null, playing, folded };
}

/** What of the page's head something else lies over: what a finger would meet in the middle of each thing. */
function covered() {
  return [".chant-picture", ".chant-said h1", ".chant-begin"].filter((name) => {
    const box = document.querySelector(name)?.getBoundingClientRect();
    return !box || !document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)?.closest(name);
  });
}

let faults = 0;
for (const motion of ["on", "reduce"]) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA, ...motionOptions(motion) });
  await pinMotion(ctx, motion);
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
    } catch {}
  });
  await serveLikeTheShell(ctx, OUT, {});
  // The website's recordings and timings, as the website answers the apps (next.config.ts, streamed media).
  await ctx.route(/^https:\/\/purifyapp\.net\/(audio\/chants|chant-timing)\//, async (route) => {
    const url = new URL(route.request().url());
    const rel = decodeURIComponent(url.pathname);
    // The list of recordings the website streams: data/chants-live.json, as the website's route gives it.
    const file = rel === "/audio/chants/live.json" ? path.join(ROOT, "data/chants-live.json") : rel.startsWith("/chant-timing/") ? path.join(ROOT, "public/audio/chants", rel.slice("/chant-timing/".length)) : path.join(ROOT, "public", rel);
    if (!fs.existsSync(file)) return route.fulfill({ status: 404, body: "not found", headers: { "Access-Control-Allow-Origin": "*" } });
    const body = fs.readFileSync(file);
    const range = /^bytes=(\d*)-(\d*)$/.exec(route.request().headers()["range"] ?? "");
    const type = file.endsWith(".mp3") ? "audio/mpeg" : "application/json";
    const headers = { "Access-Control-Allow-Origin": "*", "Cross-Origin-Resource-Policy": "cross-origin", "Accept-Ranges": "bytes", "Content-Type": type };
    if (range && (range[1] || range[2])) {
      const start = range[1] ? Number(range[1]) : body.length - Number(range[2]);
      const end = range[1] && range[2] ? Math.min(Number(range[2]), body.length - 1) : body.length - 1;
      return route.fulfill({ status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${body.length}` }, body: body.subarray(start, end + 1) });
    }
    return route.fulfill({ status: 200, headers, body });
  });
  const page = await ctx.newPage();
  await go(page, `/chants/${SLUG}/`, { timeout: 60000 });
  await page.waitForSelector('[data-sung-look="page"] li[data-sung]', { timeout: 30000 });
  await page.waitForTimeout(1500);

  if (motion === "on") {
    for (const [width, height] of [[834, 1194], [844, 390], [W, H]]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(400);
      const under = await page.evaluate(covered);
      console.log(`${under.length ? "FAULT" : "ok   "} at rest, ${width} by ${height}: ${under.length ? `something lies over ${under.join(", ")}` : "the icon, the name and Play are what one sees"}`);
      if (under.length) faults += 1;
    }
  }

  // A finger reads the page down to the middle of the song.
  const cdp = await ctx.newCDPSession(page);
  for (let n = 0; n < 3; n++) {
    const x = W / 2;
    let y = H * 0.7;
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let s = 0; s < 12; s++) {
      y -= (H * 0.5) / 12;
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
      await page.waitForTimeout(16);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(150);
  }
  // A tap on a page that still glides only stops it, in the apps as in a browser: wait until it stands still.
  await page.waitForFunction(() => {
    const was = window.__stood ?? { y: -1, n: 0 };
    window.__stood = { y: scrollY, n: scrollY === was.y ? was.n + 1 : 0 };
    return window.__stood.n >= 6;
  }, null, { polling: 50, timeout: 10000 });
  const before = await page.evaluate(where);

  // Play, the page's one button, as a finger taps it.
  const play = page.locator(".chant-begin").first();
  const pb = await play.boundingBox();
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: pb.x + pb.width / 2, y: pb.y + pb.height / 2 }] });
  await page.waitForTimeout(60);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  const t0 = Date.now();
  const samples = [];
  while (Date.now() - t0 < 8000) {
    await page.waitForTimeout(250);
    samples.push({ ms: Date.now() - t0, ...(await page.evaluate(where)) });
  }
  const late = samples.filter((s) => s.ms > 1200);
  const missed = late.filter((s) => !s.inView);
  const started = samples.some((s) => s.playing);
  let fault = before.top < 40 || !started || missed.length > 0;
  console.log(
    `${fault ? "FAULT" : "ok   "} motion ${motion}, from Play: scrolled to ${before.top} first; ${started ? "playing" : "NEVER PLAYED"}; ` +
      `${missed.length ? `the line being sung OUT of view in ${missed.length} of ${late.length} looks after 1.2 s (first at ${missed[0].ms} ms: line ${missed[0].target + 1}, t ${missed[0].t} s, box at ${missed[0].top})` : `the line being sung in view in all ${late.length} looks after 1.2 s`}`,
  );
  if (fault) faults += 1;
  const { begun, over, left } = samples.at(-1).folded;
  const stays = !begun || over > 1 || left > 0;
  console.log(`${stays ? "FAULT" : "ok   "} motion ${motion}, the page folded to the singing: ${begun ? "folded" : "NOT FOLDED"}, ${over}px longer than the screen, ${left} parts of the movement left on it`);
  if (stays) faults += 1;
  const box = await page.locator('[data-sung-look="page"]').boundingBox();
  const x = box.x + box.width / 2;

  // A seek: the reader's finger scrolls the words back to the top, then taps the page's player's line
  // near its end, as a reader moves on in the song. The words go at once to the line being sung.
  if (started) {
    const n = await page.locator('[data-sung-look="page"] li[data-sung]').count();
    for (let k = 0; k < 4; k++) {
      let y = box.y + box.height * 0.2;
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      for (let s2 = 0; s2 < 12; s2++) {
        y += (box.height * 0.6) / 12;
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
        await page.waitForTimeout(16);
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await page.waitForTimeout(100);
    }
    const bar = await page.locator('[data-chant-control="dock"] [aria-valuenow]').first().boundingBox().catch(() => null);
    if (!bar) {
      console.log("FAULT the page's player has no position bar to tap");
      faults += 1;
    } else {
      const sx = bar.x + bar.width * 0.8;
      const sy = bar.y + bar.height / 2;
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: sx, y: sy }] });
      await page.waitForTimeout(60);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      const t1 = Date.now();
      const after = [];
      while (Date.now() - t1 < 3000) {
        await page.waitForTimeout(250);
        after.push({ ms: Date.now() - t1, ...(await page.evaluate(where)) });
      }
      const moved = after.some((sm) => sm.t !== null && sm.t > 60);
      const out = after.filter((sm) => sm.ms > 1200 && !sm.inView);
      const f2 = !moved || out.length > 0;
      console.log(`${f2 ? "FAULT" : "ok   "} motion ${motion}, after a seek near the end (${n} lines, at ${after.at(-1)?.t} s): ${!moved ? "the seek did not take; " : ""}${out.length ? `the line being sung OUT of view (line ${out[0].target + 1}, box at ${out[0].top})` : "the line being sung in view"}`);
      if (f2) faults += 1;
    }
  }
  await ctx.close();
}
await browser.close();
console.log(faults ? `${faults} FAULT(S)` : "no faults");
process.exit(faults ? 1 : 0);
