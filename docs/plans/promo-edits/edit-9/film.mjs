#!/usr/bin/env node
// Promo edit 9, step 2: the film, drawn from the app's real screens (screens.mjs) on the stage (stage.js).
//
//   node docs/plans/promo-edits/edit-9/film.mjs --at 6.1        one moment, full size
//   node docs/plans/promo-edits/edit-9/film.mjs --stills        the eight stills and their sheet, one for each bar
//   node docs/plans/promo-edits/edit-9/film.mjs --strip 5-7.6   a stretch of it, small, side by side (--n 12)
//   node docs/plans/promo-edits/edit-9/film.mjs --sheet         stills.jpg, the one sheet he is shown, from the stills
//   node docs/plans/promo-edits/edit-9/film.mjs --check         checkMock at the eight moments
//   node docs/plans/promo-edits/edit-9/film.mjs --render        every frame, and the silent film. It waits for his yes.
//
// It starts from version 1.9's maker (docs/plans/v1.9/video/ad/compose.mjs): the same export and shell, the same thin slab,
// the same house curve, the same two-pass encoder. The ground is black, as in both references, with nothing on it.

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { ORIGIN, OUT, PHONE, ROOT, checkMock, chromium, serveLikeTheShell, sharp } from "../../v1.9/video/lib.mjs";
import { BROWSER, HERE, MADE } from "./screens.mjs";

const [W, H] = [1080, 1920];
const FPS = 60;
const TOTAL = 18.44;
const FRAMES = Math.round(TOTAL * FPS);
const PAGES = ["today", "discover", "bible", "list", "list-chosen", "today-church", "cal-1", "cal-14", "cal-15", "prayer-old", "prayer-new", "rope-0", "rope-1", "life", "new"];

/** The stills, at least one for each bar, and the short reason that stands under each on the sheet. */
const STILLS = [
  ["1", 1.2, "The mark", "Name and number rise together on black, so the news is said first."],
  ["2", 3.64, "Today", "The app whole and front on, so the new look comes before any word."],
  ["3", 4.14, "Discover", "A tap in the new bar, on the beat. The page changes as the app itself changes it."],
  ["4", 4.8, "The Bible", "The next beat, the next tab: the new look is the whole app, not one screen."],
  ["5", 5.98, "Your Church", "One tap is the news: choose your Church, and Today’s readings follow it."],
  ["6", 9.12, "Every day", "A tap a day, from the forefeast to the feast itself, so you see how quick it is."],
  ["7", 11.72, "Modern English", "The prayer everyone knows, so each changed word is seen at once."],
  ["8", 13.86, "Thirty saints", "A knot of the rope opens on St. Luke: his ox names him at sight. Then his Life, then all thirty."],
  ["9", 15.86, "The turn", "The same turn that closed 1.9, so this one follows on from it."],
  ["10", 18.2, "The end", "The mark stands where it began, so the film runs into itself."],
];

const args = process.argv.slice(2);
const flag = (n) => args.includes(`--${n}`);
const value = (n, or) => (flag(n) ? args[args.indexOf(`--${n}`) + 1] : or);
const dir = (...parts) => {
  const d = path.join(MADE, ...parts);
  fs.mkdirSync(d, { recursive: true });
  return d;
};
const fail = (text) => {
  throw new Error(text);
};

// ── The page ─────────────────────────────────────────────────────────────

const door = fs.readFileSync(path.join(OUT, "index.html"), "utf8");
const HTML_CLASS = /<html[^>]*class="([^"]*)"/.exec(door)?.[1] ?? "";
const SHEETS = [...door.matchAll(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)].map((m) => m[1]);
if (!SHEETS.length) fail("the front door names no stylesheet");
const ink = (pct) => `color-mix(in srgb, var(--color-paper) ${pct}%, transparent)`;
const plane = (pct) => `color-mix(in srgb, var(--color-paper) ${pct}%, var(--color-night-deep))`;

const RIM = 4;
const ROUND = 40;
const DEEP = 15;
const [BW, BH] = [PHONE.width + 2 * RIM, PHONE.height + 2 * RIM];
/** The body behind the screen: thin leaves, the first and the last a little lighter, so its edge is a fine line in the turn. */
const LEAVES = Array.from({ length: DEEP }, (_, i) => `<div class="f-leaf" style="transform:translateZ(${-(i + 1)}px);background-color:${plane(i === 0 || i === DEEP - 1 ? 42 : 17)}"></div>`).join("");

/** The cross exactly as components/ui/PurifyMark.tsx draws it, the name, and the last words in a fine square box. */
const MARK = `<div class="f-mark" dir="ltr"><div class="f-cross"><svg viewBox="0 0 100 176" fill="currentColor" aria-hidden="true"><rect x="41" y="2" width="18" height="172" rx="1"/><rect x="22" y="20" width="56" height="15" rx="1"/><rect x="0" y="55" width="100" height="16" rx="1"/><rect x="22" y="131" width="56" height="15" rx="1" transform="rotate(18 50 138)"/></svg></div><div class="f-name">PURIFY 2.1</div><div class="f-now"><span>Update now</span></div></div>`;

/*
 * What the check is told, in its own way of being told: the film is one picture, dark on every palette (dark-island), and
 * it is not turned round for a language read from the right (dir). The round mark is a finger, not a frame with no picture.
 */
const page = () => `<!doctype html>
<html lang="en" dir="ltr" class="${HTML_CLASS}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=${W}, initial-scale=1">
${SHEETS.map((href) => `<link rel="stylesheet" href="${href}">`).join("\n")}
<style>
  html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background: #000; }
  .f-stage { position: relative; width: ${W}px; height: ${H}px; overflow: hidden; background: #000; color: var(--color-paper); font-family: var(--font-sans); -webkit-font-smoothing: antialiased; }
  .f-space { position: absolute; inset: 0; perspective: 2700px; perspective-origin: 50% 50%; }
  .f-slab { position: absolute; top: ${-BH / 2}px; left: ${-BW / 2}px; width: ${BW}px; height: ${BH}px; transform-style: preserve-3d; transform-origin: 50% 50%; }
  .f-leaf, .f-front, .f-rear { position: absolute; inset: 0; border-radius: ${ROUND + RIM}px; }
  .f-front { background: var(--color-night-deep); box-shadow: inset 0 0 0 1.2px ${ink(36)}; backface-visibility: hidden; transform: translateZ(0.2px); }
  /* The rim lies over the seam between the screen and the phone, or the browser leaves specks along the curve. */
  .f-front::after { content: ""; position: absolute; inset: 1.2px; box-sizing: border-box; border: ${RIM + 1}px solid var(--color-night-deep); border-radius: ${ROUND + RIM - 1.2}px; pointer-events: none; }
  .f-screen { position: absolute; inset: ${RIM}px; clip-path: inset(0 round ${ROUND}px); background: var(--color-night); }
  .f-screen iframe { position: absolute; top: 0; left: 0; width: ${PHONE.width}px; height: ${PHONE.height}px; border: 0; visibility: hidden; }
  .f-over { position: absolute; top: ${RIM}px; left: ${RIM}px; width: ${PHONE.width}px; height: ${PHONE.height}px; backface-visibility: hidden; transform: translateZ(1px); transform-style: preserve-3d; pointer-events: none; }
  .f-corners { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; fill: none; stroke: var(--color-paper); stroke-width: 2.4; stroke-linecap: square; }
  .f-finger { position: absolute; top: -27px; left: -27px; box-sizing: border-box; width: 54px; height: 54px; border-radius: 50%; background: ${ink(26)}; border: 1.5px solid ${ink(62)}; }
  .f-spot { position: absolute; visibility: hidden; }
  .f-rear { transform: translateZ(${-DEEP - 0.6}px) rotateY(180deg); backface-visibility: hidden; background: var(--color-night-deep); box-shadow: inset 0 0 0 1.2px ${ink(36)}; }
  .f-rear .f-mark { left: 50%; top: 50%; transform: scale(${1 / (1.86 * (2700 / (2700 - 1.86 * (DEEP + 0.6))))}); }
  .f-mark { position: absolute; top: 0; left: 0; width: 0; height: 0; transform-origin: 0 0; }
  .f-cross { position: absolute; left: -84px; top: -350px; width: 168px; height: 296px; overflow: hidden; }
  .f-cross svg { display: block; width: 168px; height: 296px; }
  .f-name { position: absolute; left: 0; top: 6px; transform: translateX(-50%); width: max-content; height: 124px; overflow: hidden; font-weight: 800; font-size: 132px; line-height: 124px; letter-spacing: -0.03em; white-space: pre; }
  .f-now { position: absolute; left: 0; top: 214px; transform: translateX(-50%); box-sizing: border-box; border: 2px solid ${ink(88)}; padding: 27px 46px 27px 52px; overflow: hidden; }
  .f-now span { display: block; font-weight: 600; font-size: 37px; line-height: 44px; letter-spacing: 0.17em; text-transform: uppercase; white-space: nowrap; }
  .f-ring { position: absolute; box-sizing: border-box; overflow: hidden; top: 0; left: 0; outline: 1.2px solid ${ink(78)}; outline-offset: -0.6px; visibility: hidden; }
  .f-ring img { position: absolute; max-width: none; }
  .f-group { position: absolute; left: 80px; top: 134px; width: 940px; visibility: hidden; }
  .f-mask { overflow: hidden; }
  .f-label { font-weight: 600; font-size: 27px; line-height: 36px; letter-spacing: 0.36em; text-transform: uppercase; color: ${ink(66)}; }
  .f-big { position: relative; margin-left: -9px; width: max-content; height: 164px; overflow: hidden; font-weight: 800; font-size: 200px; line-height: 164px; letter-spacing: -0.045em; text-transform: uppercase; white-space: pre; }
  .f-label + .f-big, .f-mask + .f-big { margin-top: 20px; }
  .f-big > span, .f-name > span { position: absolute; top: 0; }
  .f-line { margin-top: 0; padding: 26px 0 4px; font-weight: 600; font-size: 38px; line-height: 48px; letter-spacing: -0.01em; white-space: nowrap; }
</style>
</head>
<body>
<main class="f-stage dark-island" data-stage>
  <div class="f-space" dir="ltr" data-space>
    <div class="f-slab" data-slab>
      ${LEAVES}
      <div class="f-front"><div class="f-screen">${PAGES.map((n) => `<iframe data-page="${n}" title="" tabindex="-1" src="/__film/${n}.html"></iframe>`).join("")}</div></div>
      <div class="f-over"><svg class="f-corners" data-corners viewBox="0 0 ${PHONE.width} ${PHONE.height}" aria-hidden="true"><path d=""/></svg><div class="f-finger" data-finger data-mock-allow="picture" data-mock-why="the finger's mark, not a picture's frame"></div><div class="f-spot" data-spot></div><div class="f-ring" data-ring><img src="/__film/luke.jpg" alt=""></div></div>
      <div class="f-rear">${MARK}</div>
    </div>
  </div>
  ${MARK}
  <div dir="ltr" data-words></div>
</main>
<script src="/__film/stage.js"></script>
</body>
</html>`;

async function openStage(browser) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true, colorScheme: "dark", locale: "en-US" });
  await serveLikeTheShell(ctx, OUT, {});
  await ctx.route(`${ORIGIN}/__film/**`, (route) => {
    const name = new URL(route.request().url()).pathname.replace("/__film/", "");
    if (name === "stage.html") return route.fulfill({ contentType: "text/html; charset=utf-8", body: page() });
    if (name === "stage.js") return route.fulfill({ contentType: "text/javascript; charset=utf-8", body: fs.readFileSync(path.join(HERE, "stage.js"), "utf8") });
    // St. Luke's icon, whole: a larger copy where one was fetched (its page is in STILLS.md), or else the app's own.
    if (name === "luke.jpg") return route.fulfill({ contentType: "image/jpeg", path: [path.join(MADE, "luke.jpg"), path.join(ROOT, "public/saints/icons/apostle-luke.jpg")].find((f) => fs.existsSync(f)) });
    const kept = PAGES.find((n) => `${n}.html` === name);
    return kept ? route.fulfill({ contentType: "text/html; charset=utf-8", body: fs.readFileSync(path.join(MADE, name), "utf8") }) : route.fulfill({ status: 404, body: "not found" });
  });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log(`  the stage: ${e.message}`));
  await p.goto(`${ORIGIN}/__film/stage.html`, { waitUntil: "load" });
  const told = await p.evaluate(() => window.film.ready());
  const face = await p.evaluate(() => {
    const f = getComputedStyle(document.querySelector(".f-big")).fontFamily.split(",")[0].trim();
    return { f, on: document.fonts.check(`800 200px ${f}`) };
  });
  if (!/DM Sans/.test(face.f) || !face.on) fail(`the film's words are not in the app's sans (${JSON.stringify(face)})`);
  const cdp = await ctx.newCDPSession(p);
  return {
    page: p,
    told,
    wear: (t) => p.evaluate((x) => window.film.wear(x), t),
    shoot: async (type = "jpeg") => Buffer.from((await cdp.send("Page.captureScreenshot", type === "png" ? { format: "png" } : { format: "jpeg", quality: 97 })).data, "base64"),
  };
}

// ── The work ─────────────────────────────────────────────────────────────

const browser = await chromium.launch(BROWSER);
const stage = await openStage(browser);

/** Frames side by side, small. */
async function strip(frames, wide, cols, file, quality = 80) {
  const tall = Math.round((wide * H) / W);
  const gap = 10;
  const small = await Promise.all(frames.map((f) => sharp(f).resize(wide, tall).toBuffer()));
  await sharp({ create: { width: cols * (wide + gap) - gap, height: Math.ceil(frames.length / cols) * (tall + gap) - gap, channels: 3, background: "#4a4a4e" } })
    .composite(small.map((input, n) => ({ input, left: (n % cols) * (wide + gap), top: Math.floor(n / cols) * (tall + gap) })))
    .jpeg({ quality })
    .toFile(file);
  console.log(file);
}

if (flag("at")) {
  for (const t of value("at").split(",").map(Number)) {
    await stage.wear(t);
    const file = path.join(dir("at"), `${t.toFixed(2)}.png`);
    fs.writeFileSync(file, await stage.shoot("png"));
    console.log(file);
  }
} else if (flag("strip")) {
  const [from, to] = value("strip").split("-").map(Number);
  const n = Number(value("n", 12));
  const frames = [];
  for (let i = 0; i < n; i++) {
    await stage.wear(from + ((to - from) * i) / (n - 1));
    frames.push(await stage.shoot());
  }
  await strip(frames, Number(value("wide", 200)), Math.min(n, Number(value("cols", 8))), path.join(dir("at"), `strip-${from}-${to}.jpg`));
} else if (flag("stills")) {
  const frames = [];
  for (const [n, t] of STILLS) {
    await stage.wear(t);
    frames.push(await stage.shoot("png"));
    fs.writeFileSync(path.join(dir("stills"), `${n}.png`), frames.at(-1));
  }
  await strip(frames, 330, 5, path.join(dir("stills"), "draft.jpg"));
  console.log(JSON.stringify(stage.told));
} else if (flag("sheet")) {
  // The one sheet he is shown: the stills as --stills drew them, each with its reason, in the app's own DM Sans.
  const wide = 420;
  const sheet = `<!doctype html><html lang="en" class="${HTML_CLASS}"><head><meta charset="utf-8">${SHEETS.map((href) => `<link rel="stylesheet" href="${href}">`).join("")}<style>
    html, body { margin: 0; background: var(--color-night-soft); }
    main { box-sizing: border-box; width: ${5 * wide + 4 * 36 + 2 * 56}px; padding: 56px; background: var(--color-night-soft); color: var(--color-paper); font-family: var(--font-sans); }
    h1 { margin: 0; font-family: var(--font-sans); font-weight: 700; font-size: 46px; line-height: 1.1; letter-spacing: -0.02em; }
    .under { margin: 12px 0 44px; font-weight: 500; font-size: 27px; line-height: 1.35; color: ${ink(76)}; }
    ol { display: grid; grid-template-columns: repeat(5, ${wide}px); gap: 52px 36px; margin: 0; padding: 0; list-style: none; }
    img { display: block; width: ${wide}px; height: ${Math.round((wide * H) / W)}px; outline: 1px solid ${ink(16)}; }
    h2 { display: flex; justify-content: space-between; align-items: baseline; margin: 22px 0 8px; font-family: var(--font-sans); font-weight: 700; font-size: 31px; line-height: 1.15; letter-spacing: -0.01em; }
    h2 span { font-weight: 500; font-size: 24px; letter-spacing: 0; color: ${ink(66)}; }
    li p { margin: 0; text-wrap: pretty; font-weight: 500; font-size: 26px; line-height: 1.34; color: ${ink(84)}; }
  </style></head><body><main><h1>Purify 2.1, the trailer</h1><p class="under">Ten stills from one shot, never cut, 18.4 seconds.</p><ol>${STILLS.map(([n, t, name, why]) => `<li><img src="/__film/still-${n}.png" alt=""><h2>${name}<span>${t.toFixed(1)} s</span></h2><p>${why}</p></li>`).join("")}</ol></main></body></html>`;
  const ctx = await browser.newContext({ viewport: { width: 2440, height: 1200 }, deviceScaleFactor: 1, colorScheme: "dark", locale: "en-US" });
  await serveLikeTheShell(ctx, OUT, {});
  await ctx.route(`${ORIGIN}/__film/**`, (route) => {
    const still = /still-(\d+)\.png$/.exec(new URL(route.request().url()).pathname);
    return still ? route.fulfill({ contentType: "image/png", body: fs.readFileSync(path.join(dir("stills"), `${still[1]}.png`)) }) : route.fulfill({ contentType: "text/html; charset=utf-8", body: sheet });
  });
  const p = await ctx.newPage();
  await p.goto(`${ORIGIN}/__film/sheet.html`, { waitUntil: "load" });
  await p.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  const file = path.join(HERE, "stills.jpg");
  await sharp(await p.locator("main").screenshot({ type: "png" })).jpeg({ quality: 80, mozjpeg: true }).toFile(file);
  console.log(`${file} ${Math.round(fs.statSync(file).size / 1024)} KB`);
} else if (flag("check")) {
  const results = [];
  for (const [n, t, name] of STILLS) {
    await stage.wear(t);
    const r = await checkMock(stage.page, "[data-stage]");
    const failures = [...new Set(r.failures.map((f) => `${f.check}${f.palette ? ` (${f.palette})` : ""}: ${f.what}: ${f.detail}`))];
    results.push({ bar: n, name, at: t, pass: !failures.length, failures, allowed: r.allowed, unmeasured: r.unmeasured });
    console.log(`${failures.length ? "NO " : "ok "} ${n} ${name} (${t}s)${failures.length ? `\n      ${failures.slice(0, 10).join("\n      ")}` : ""}`);
  }
  // And every frame of the film, for what should be in none of them.
  const seen = await stage.page.evaluate(([frames, fps]) => {
    const found = {};
    for (let n = 0; n < frames; n++) {
      window.film.wearNow(n / fps);
      for (const what of window.film.unwanted()) (found[what] ??= []).push(n);
    }
    return Object.entries(found).map(([what, at]) => `${what}: ${at.length} frame(s), ${(at[0] / fps).toFixed(2)} to ${(at.at(-1) / fps).toFixed(2)} s`);
  }, [FRAMES, FPS]);
  results.push({ name: "every frame", pass: !seen.length, failures: seen });
  console.log(seen.length ? `NO  in the picture and should not be:\n      ${seen.join("\n      ")}` : `ok  ${FRAMES} frames: no Church below Jerusalem, and no picture that was left out`);
  fs.writeFileSync(path.join(MADE, "check.json"), JSON.stringify(results, null, 1));
  process.exitCode = results.some((r) => !r.pass) ? 1 : 0;
} else if (flag("render")) {
  const frame = (n) => path.join(dir("frames"), `f${String(n).padStart(5, "0")}.jpg`);
  for (let n = 0; n < FRAMES; n++) {
    if (!flag("fresh") && fs.existsSync(frame(n))) continue;
    await stage.wear(n / FPS);
    fs.writeFileSync(frame(n), await stage.shoot());
  }
  const file = path.join(MADE, "purify-2.1.silent.mp4");
  const common = ["-y", "-loglevel", "error", "-framerate", String(FPS), "-i", path.join(MADE, "frames", "f%05d.jpg"), "-vf", "scale=in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-profile:v", "high", "-level", "4.2", "-b:v", "14000k", "-maxrate", "20000k", "-bufsize", "28000k", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-passlogfile", path.join(MADE, "pass")];
  execFileSync("ffmpeg", [...common, "-pass", "1", "-an", "-f", "null", "/dev/null"]);
  execFileSync("ffmpeg", [...common, "-pass", "2", "-an", "-movflags", "+faststart", file]);
  console.log(file);
}
await browser.close();
