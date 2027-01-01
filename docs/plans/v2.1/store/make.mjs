#!/usr/bin/env node
// Purify 2.1's store pictures: the design and the lines of 1.9's (docs/plans/v1.9/store/), with 2.1's own screens.
//
//   node docs/plans/v2.1/store/make.mjs                            the App Store's sixteen, from the export in out/
//   node docs/plans/v2.1/store/make.mjs calendar                   one screen on both devices
//   node docs/plans/v2.1/store/make.mjs --from <commit> --final    the last set: cuts that commit's export first
//
// A draft is written to .promo/store-2.1/, which git leaves out; --final writes the pictures into this folder. Either way
// sheet.jpg (all sixteen, small) and record.json (what each one showed) are written here when the whole set is made.
//
// For each device and each screen:
//   1. the export is opened the way the phones' shells answer it, at the device's own size, as a reader with no account and
//      no Plus, on the night palette, and the screen is reached and tapped as a finger does it. Nothing is written into the
//      app's page and none of its interface is drawn by hand;
//   2. what is in view is looked at, and the picture refused for: a picture on either heritage list, an empty picture, a day
//      whose fast waits for an answer, words the note keeps out, a mark of the app's own that no reader should see;
//   3. the screen is set under its line on a page that wears the app's own style sheet, checkMock passes on that page, and
//      the picture is written at the store's exact size: PNG, 24-bit, no alpha.
//
// Two things differ from 1.9's design, both by his rules (.claude/rules/design.md): no pool of light stands behind a screen
// ("No spotlight, no glow"), and the lines are set in the app's sans ("Never a serif in a design").

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const at = (p) => pathToFileURL(path.join(ROOT, p)).href;
const { checkMock } = await import(at("scripts/mock-check.mjs"));
const { NATIVE_UA, ORIGIN, serveLikeTheShell, go } = await import(at("scripts/lib/shell-server.mjs"));
const { heritageNamedIn } = await import(at("lib/marketing/heritagePictures.ts"));

const argv = process.argv.slice(2);
const flag = (name) => (argv.includes(name) ? argv.splice(argv.indexOf(name), 2)[1] : null);
const FROM = flag("--from");
const FINAL = argv.includes("--final") && !!argv.splice(argv.indexOf("--final"), 1);

// ── The export ───────────────────────────────────────────────────────────

/** The checkout beside this one that an export is cut in, so this one's own files are never set aside by a build. */
const TREE = path.resolve(process.env.STORE_TREE || path.join(ROOT, "../purify-21"));
const git = (dir, ...a) => execFileSync("git", ["-C", dir, ...a], { encoding: "utf8" }).trim();

/** Cut a commit's export as the store build is cut, Plus locked (scripts/gate/export.mjs sets the store workflow's own switches). */
function cut(commit) {
  if (!fs.existsSync(TREE)) {
    git(ROOT, "worktree", "add", "--detach", TREE, commit);
    execFileSync("cp", ["-al", path.join(ROOT, "node_modules"), path.join(TREE, "node_modules")]);
  } else git(TREE, "checkout", "--detach", commit);
  if (git(TREE, "diff", "--name-only", git(ROOT, "rev-parse", "HEAD"), "--", "package-lock.json")) throw new Error("that commit has other packages than this checkout: npm ci in both first");
  const log = path.join(ROOT, ".promo/store-2.1/export.log");
  fs.mkdirSync(path.dirname(log), { recursive: true });
  const to = fs.openSync(log, "w");
  console.log(`cutting the export of ${git(TREE, "rev-parse", "--short=8", "HEAD")}, about two minutes: ${path.relative(ROOT, log)}`);
  try {
    execFileSync(process.execPath, ["--no-warnings", "scripts/gate/export.mjs", "--platform", "android"], { cwd: TREE, stdio: ["ignore", to, to] });
  } catch {
    throw new Error(`the export failed: ${log}`);
  }
  return path.join(TREE, "out");
}

const OUT = fs.realpathSync(FROM ? cut(FROM) : path.join(ROOT, "out"));
if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error("no export in out/: give --from <commit>");
const COMMIT = git(path.dirname(OUT), "rev-parse", "--short=8", "HEAD");
const MADE = FINAL ? HERE : path.join(ROOT, ".promo/store-2.1");
fs.mkdirSync(MADE, { recursive: true });

// ── What is shown ────────────────────────────────────────────────────────

/**
 * The phone's own day on every screen. Friday, February 12: a fast, a saint with his own free picture (St. Meletius of
 * Antioch, a mosaic), and readings that stay in their chapters. December 2026 and January 2027 both hold a day whose fast
 * waits for an answer, and the Calendar shows the whole month, so February is the first month that can be shown.
 */
const DAY = "2027-02-12T09:30:00-05:00";
/** An iPad's Calendar shows the day's readings too, and the 12th's bring St. Matthew's held picture: there the 17th is tapped. */
const TABLET_DAY = 17;

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Tap the middle of what is found, as a finger does. */
async function tap(page, loc) {
  await loc.waitFor({ state: "visible", timeout: 20000 });
  await loc.scrollIntoViewIfNeeded();
  const box = await loc.boundingBox();
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

/** The eight screens, in the order every device tells them, with 1.9's lines. */
const SHOTS = [
  { n: "01", id: "today", stand: "front", line: "The day's saint, fast and readings", route: "/", alt: "Today: Friday, a fast day, with St. Meletius of Antioch, the Epistle and the Gospel." },
  {
    n: "02",
    id: "greek",
    stand: "side",
    line: "The Greek beside the verse",
    route: "/bible/john/1/",
    alt: "The Gospel of John, chapter 1, in English with the Greek beside each verse.",
    seed: { "purify:interlinear": "1" }, // More actions, Interlinear Greek: free for every reader
    prepare: (page) => page.waitForSelector('button[aria-label^="Look up"]', { timeout: 30000 }),
  },
  {
    n: "03",
    id: "fathers",
    stand: "front",
    line: "The Fathers on the verse you are reading",
    route: "/bible/genesis/1/",
    alt: "Patristic commentary on Genesis 1:1: St. Basil the Great, Hexaemeron, Homily 1.",
    // Genesis 1:1 and not John 1: the Fathers who comment first on John 1 are on the heritage list.
    async prepare(page) {
      await tap(page, page.locator('button[aria-label="Open commentary on verse 1"]').first());
      await page.getByText("Hexaemeron, Homily 1").first().waitFor({ state: "visible", timeout: 30000 });
    },
  },
  { n: "04", id: "journal", stand: "side", line: "A journal kept by the Church's day", route: "/journal/", alt: "The journal's page for Friday: the day's saint, the fast, and the Epistle and Gospel, each with a pen.", prepare: (page) => page.waitForSelector("[data-journal-today]", { timeout: 30000 }) },
  // The rope has been opened once, so its tile no longer wears the mark of what is new: a word that dates a picture.
  { n: "05", id: "prayers", stand: "front", line: "The daily prayers, morning and evening", before: "/prayers/prayer-rope/", route: "/prayers/", alt: "Prayers: your rule, the morning prayers, and the ways to pray." },
  { n: "06", id: "saint", stand: "side", line: "The lives of the saints", route: "/saints/basil-the-great/", alt: "St. Basil the Great: his icon, his feast, and his life." },
  {
    n: "07",
    id: "calendar",
    stand: "front",
    line: "Every feast and every fast",
    route: "/calendar/",
    alt: "The Church calendar for February 2027, each day marked with its feast or its fast.",
    async prepare(page, device) {
      if (!isTablet(device)) return;
      await tap(page, page.locator(`a[href*="d=2027-02-${TABLET_DAY}"]`).filter({ visible: true }).first());
      await page.waitForFunction(() => !document.querySelector("[data-going]"), null, { timeout: 8000 });
      await page.evaluate(() => scrollTo(0, 0));
    },
  },
  // The Father's own words as his edition prints them, with its dashes.
  { n: "08", id: "reading", stand: "side", line: "The Fathers, read in full", route: "/saints/athanasius-the-great/on-the-incarnation/", printed: true, alt: "On the Incarnation of the Word, by St. Athanasius the Great, opened at chapter 1." },
];

/**
 * `canvas` is the store's size for the picture, `viewport` the device's own screen in CSS pixels and `dense` how many of its
 * own pixels it draws to each, `type` the line's size and `round` the screen's corners. A screen is taken at the device's
 * own density and sized down: at an uneven one a hairline showed where a picture ends. `device: false`: Play asks for no
 * picture of a device, so there a screen that stands "side" stands upright before the side's field. Play's three wait for
 * the word; the App Store's two are made.
 */
const DEVICES = [
  { id: "appstore-iphone-6.9", store: "App Store", name: "iPhone, 6.9 inches", device: true, canvas: [1320, 2868], viewport: [440, 956], dense: 3, type: 80, round: 0.09 },
  { id: "appstore-ipad-13", store: "App Store", name: "iPad, 13 inches", device: true, canvas: [2064, 2752], viewport: [1032, 1376], dense: 2, type: 98, round: 0.022 },
  { id: "play-phone", store: "Google Play", name: "Phone", device: false, canvas: [1080, 1920], viewport: [412, 846], dense: 3, type: 64, round: 0.07 },
  { id: "play-tablet-7", store: "Google Play", name: "7-inch tablet", device: false, canvas: [1440, 2560], viewport: [600, 960], dense: 3, type: 78, round: 0.03 },
  { id: "play-tablet-10", store: "Google Play", name: "10-inch tablet", device: false, canvas: [1800, 3200], viewport: [800, 1280], dense: 3, type: 94, round: 0.025 },
];
const isTablet = (device) => device.viewport[0] >= 600;

// ── What a picture may not show ──────────────────────────────────────────

const plainName = (n) => n.replace(/(\.v\d+)?\.\w+$/, "");
const LISTED = fs.readFileSync(path.join(ROOT, "docs/plans/saints/heritage-list/files.txt"), "utf8").split("\n").map((l) => l.trim()).filter(Boolean).map(plainName);
/** Those on the heritage list, or among the files its second reading names (docs/plans/saints/heritage-list/). */
const heldAmong = (names) => [...new Set([...Object.keys(heritageNamedIn(names.join("\n"))), ...names.filter((n) => LISTED.some((l) => plainName(n).endsWith(l)))])];
if (!LISTED.length || !Object.keys(heritageNamedIn("/saints/icons/apostle-matthew.v3.jpg")).length) throw new Error("the heritage lists could not be read");

/**
 * Whether a day's fast waits for the priest's answer: the nine questions of docs/plans/v2.1/theophany-fast/README.md, on the
 * New calendar, which every screen here keeps. When they are answered this can go.
 */
function fastWaits(iso) {
  const day = new Date(`${iso}T12:00:00Z`);
  const [md, dow] = [iso.slice(5), day.getUTCDay()];
  const wedFri = dow === 3 || dow === 5;
  const pascha = { 2026: "2026-04-12", 2027: "2027-05-02", 2028: "2028-04-16" }[iso.slice(0, 4)];
  if (!pascha) throw new Error(`no date of Pascha here for ${iso}`);
  const toPascha = Math.round((new Date(`${pascha}T12:00:00Z`) - day) / 86400000);
  return (
    ["01-05", "08-29", "09-14", "12-24"].includes(md) ||
    (["01-06", "02-02", "06-29", "08-15", "09-08", "11-21"].includes(md) && wedFri) ||
    (md >= "12-20" && md <= "12-24" && (dow === 0 || dow === 6)) ||
    (toPascha >= 49 && toPascha <= 55) || // Cheesefare Week
    toPascha === 1 // Great Saturday
  );
}

/** Words no picture may show, wherever they stand. */
const NEVER = [
  [/campaign/i, "names a campaign"],
  [/\b999\b/, "shows the app's own mark for a chapter's end"],
  [/\b(awaiting|awaits|in|under|pending) review\b/i, "says a text awaits review"],
  [/\bfree (week|trial)\b|[$€£]\s?\d/i, "names a price or an offer"],
  [/(^|\n)New( ·|\n(?!Old\b)|$)/, "wears the mark of what is new"], // not the Calendar's own New and Old
];

// ── The page a picture is set on ─────────────────────────────────────────

const frontDoor = fs.readFileSync(path.join(OUT, "index.html"), "utf8");
const HTML_CLASS = /<html[^>]*class="([^"]*)"/.exec(frontDoor)?.[1] ?? "";
const SHEETS = [...frontDoor.matchAll(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)].map((m) => m[1]);
if (!SHEETS.length) throw new Error("the front door names no style sheet");

const page = (W, H, css, body) => `<!doctype html>
<html lang="en" dir="ltr" class="${HTML_CLASS}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=${W}, initial-scale=1">
${SHEETS.map((href) => `<link rel="stylesheet" href="${href}">`).join("\n")}
<style>
  html, body { margin: 0; width: ${W}px; height: ${H}px; overflow: hidden; background-color: var(--color-night); }
  /* The app keeps a scrollbar's room on <html>; a picture has no scrollbar. */
  html { scrollbar-gutter: auto; }
  ${css}
</style>
</head>
<body>${body}</body>
</html>`;

const r = Math.round;
/** Ink at a strength, and a plane a step off the ground: both from the palette's own tokens. */
const ink = (pct) => `color-mix(in srgb, var(--color-paper) ${pct}%, transparent)`;
const plane = (pct) => `color-mix(in srgb, var(--color-paper) ${pct}%, var(--color-night))`;

/** Where the screen stands on the picture. */
function layout(device, shot) {
  const [W, H] = device.canvas;
  const [vw, vh] = device.viewport;
  const tablet = isTablet(device);
  const lineH = r(H * 0.165);
  if (shot.stand === "side" && device.device) {
    const room = H - lineH - r(H * 0.085);
    const w = r(Math.min(W * (tablet ? 0.78 : 0.7), ((room * vw) / vh) * 0.93));
    return { stand: "side", W, H, lineH, w, h: Math.floor((w * vh) / vw), sharper: 1.25 }; // the turn draws it again
  }
  const w = Math.min(r(W * (tablet ? 0.8 : 0.74)), r(((H - lineH - r(H * (tablet ? 0.075 : 0.1))) * vw) / vh));
  return { stand: shot.stand === "side" ? "field" : "front", W, H, lineH, w, h: Math.floor((w * vh) / vw), sharper: 1 };
}

/** Rolling lines that draw closer toward a horizon, level there and wider toward the eye. Lines run across; none fans out. */
function field({ W, H }) {
  const u = W / 1080;
  const edge = Math.max(2, r(W / 540));
  const horizon = H * 0.43;
  const rows = Array.from({ length: 21 }, (_, k) => {
    const t = k / 20;
    const y = horizon + (H - horizon + 90 * u) * Math.pow(t, 1.85);
    const amp = (9 + 78 * Math.pow(t, 1.25)) * u;
    const pts = Array.from({ length: 91 }, (_, i) => {
      const x = -20 * u + ((W + 40 * u) * i) / 90;
      return `${x.toFixed(1)},${(y + amp * Math.sin((x / W) * Math.PI * (2.6 - 1.2 * t) + 0.4 + t * 3.1)).toFixed(1)}`;
    });
    return `<path d="M ${pts.join(" L ")}" style="fill:none;stroke:${ink(k === 0 ? 44 : (6 + 16 * t).toFixed(1))};stroke-width:${edge}"/>`;
  });
  return `<rect x="${-10 * u}" y="${r(horizon)}" width="${W + 20 * u}" height="${r(H - horizon + 10)}" style="fill:${plane(4)}"/>${rows.join("")}`;
}

/** A low hill and the line of its crest, one wide circle's arc, and the same arc fainter over it. */
function hill({ W, H, lineH, h }) {
  const crest = r(lineH + h * 0.6);
  const rise = W * 0.13;
  const R = ((W / 2) ** 2 + rise * rise) / (2 * rise);
  const fall = R - Math.sqrt(R * R - (W * 0.6) ** 2);
  const arc = (lift) => `M ${-W * 0.1} ${crest + lift + fall} A ${R} ${R} 0 0 1 ${W * 1.1} ${crest + lift + fall}`;
  const edge = Math.max(2, r(W / 540));
  const line = (lift, pct) => `<path d="${arc(-H * lift)}" style="fill:none;stroke:${ink(pct)};stroke-width:${edge}"/>`;
  return `${line(0.2, 5)}${line(0.135, 8)}${line(0.08, 11)}${line(0.035, 16)}<path d="${arc(0)} L ${W * 1.1} ${H * 1.1} L ${-W * 0.1} ${H * 1.1} Z" style="fill:${plane(6.5)}"/>${line(0, 40)}`;
}

/** The screen under its line: upright before the hill, or a plain slab turned to one side before the field. */
function picturePage(device, shot, L) {
  const { W, H, lineH, w, h } = L;
  const tablet = isTablet(device);
  const side = L.stand === "side";
  const u = W / 1080;
  const edge = Math.max(2, r(W / 540));
  const rim = side ? r(w * (tablet ? 0.016 : 0.022)) : r(W * 0.011);
  const radius = r(w * device.round * (side ? 1.07 : 1));
  const [bw, bh] = [w + 2 * rim, h + 2 * rim];
  // The slab: thin leaves behind the face, lit near the front and darker toward the back.
  const deep = r(bw * (tablet ? 0.04 : 0.105));
  const count = Math.round(deep / (1.5 * u));
  const leaves = Array.from({ length: count }, (_, i) => count - i).map((k) => `<div data-leaf style="transform:translateZ(${(-k * 1.5 * u).toFixed(1)}px);background-color:${plane((k <= 2 ? 34 : 19 - (12 * k) / count).toFixed(1))}"></div>`);
  const screen = `<figure data-store-screen><img alt="${shot.alt}" src="/__store/screen.png"></figure>`;
  const css = `
  [data-store-picture] { position: relative; box-sizing: border-box; width: ${W}px; height: ${H}px; overflow: hidden; background-color: var(--color-night); color: var(--color-paper); }
  /* The drawing starts under the words, never across them. */
  [data-back] { position: absolute; top: ${lineH}px; inset-inline: 0; width: 100%; height: ${H - lineH}px; pointer-events: none; }
  /* In a right-to-left page the drawing turns over, and the slab with its screen, as one picture. */
  :root[dir="rtl"] :is([data-back], [data-stage]) { transform: scaleX(-1); }
  [data-store-line] { position: absolute; top: 0; inset-inline: 0; box-sizing: border-box; height: ${lineH}px; margin: 0; padding: ${r(lineH * 0.1)}px ${r(W * 0.07)}px 0; display: flex; align-items: center; justify-content: center; text-align: center; text-wrap: balance; font-family: var(--font-sans); font-weight: 600; font-size: ${device.type}px; line-height: 1.14; letter-spacing: -0.03em; color: var(--color-paper); }
  [data-store-screen] { box-sizing: border-box; margin: 0; padding: ${rim}px; border-radius: ${radius + rim}px; background-color: var(--color-night-deep); }
  [data-store-screen] img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; border-radius: ${radius}px; }
  ${
    side
      ? `[data-stage] { position: absolute; top: ${r(lineH + (H - lineH - bh) / 2 - H * 0.012)}px; inset-inline-start: ${r((W - bw) / 2 - W * 0.012)}px; width: ${bw}px; height: ${bh}px; perspective: ${r(W * 3.2)}px; perspective-origin: 50% 42%; }
  [data-body] { position: absolute; inset: 0; transform: ${tablet ? "rotateY(-16deg) rotateX(5deg) rotateZ(0.8deg)" : "rotateY(-25deg) rotateX(7deg) rotateZ(1.2deg)"}; transform-style: preserve-3d; }
  [data-leaf], [data-cast] { position: absolute; inset: 0; border-radius: ${radius + rim}px; }
  [data-cast] { transform: translateZ(${-deep - 2}px); box-shadow: ${r(W * 0.05)}px ${r(W * 0.07)}px ${r(W * 0.11)}px ${r(W * 0.01)}px color-mix(in srgb, var(--color-night-deep) 96%, transparent); }
  [data-store-screen] { position: absolute; inset: 0; outline: ${edge}px solid ${ink(34)}; outline-offset: -${edge}px; }`
      : `[data-store-screen] { position: absolute; top: ${lineH - rim}px; inset-inline-start: ${r((W - w) / 2) - rim}px; width: ${bw}px; height: ${bh}px; outline: ${edge}px solid ${ink(22)}; box-shadow: 0 ${r(W * 0.04)}px ${r(W * 0.09)}px color-mix(in srgb, var(--color-night-deep) 94%, transparent); }`
  }`;
  return page(
    W,
    H,
    css,
    `<main data-store-picture>
  <svg data-back aria-hidden="true" viewBox="0 ${lineH} ${W} ${H - lineH}" preserveAspectRatio="none">${L.stand === "front" ? hill(L) : field(L)}</svg>
  <h1 data-store-line>${shot.line}</h1>
  ${side ? `<div data-stage><div data-body><div data-cast aria-hidden="true"></div>${leaves.join("")}${screen}</div></div>` : screen}
</main>`,
  );
}

// ── In the app's page ────────────────────────────────────────────────────

/** Every picture that is in view, the words in view, and the days a month in view shows. */
function inView() {
  const seen = (b) => b.width > 0 && b.height > 0 && b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth;
  const pictures = [];
  const add = (src, box, ok = true) => src && src !== "none" && !src.startsWith("data:") && seen(box) && pictures.push({ src: src.replace(location.origin, ""), ok });
  const urls = (v) => [...String(v ?? "").matchAll(/url\((["']?)(.*?)\1\)/g)].map((m) => m[2]);
  for (const el of document.querySelectorAll("*")) {
    if (!el.checkVisibility({ visibilityProperty: true })) continue;
    const box = el.getBoundingClientRect();
    if (el.tagName === "IMG") add(el.currentSrc || el.src, box, el.complete && el.naturalWidth > 0);
    if (el.tagName === "image") add(el.href?.baseVal, box);
    if (el.tagName === "VIDEO") add(el.poster, box);
    for (const pseudo of [null, "::before", "::after"]) {
      const s = getComputedStyle(el, pseudo);
      for (const prop of ["backgroundImage", "maskImage", "webkitMaskImage", "borderImageSource", "content", "listStyleImage"]) for (const u of urls(s[prop])) add(u, box);
    }
  }
  const words = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const el = n.parentElement;
    if (!n.textContent.trim() || !el || el.closest("script, style, noscript, .sr-only") || !el.checkVisibility({ visibilityProperty: true })) continue;
    range.selectNodeContents(n);
    if (seen(range.getBoundingClientRect())) words.push(n.textContent.trim());
  }
  const days = [...document.querySelectorAll('[data-cal-section="month"] a')].map((a) => /[?&]d=(\d{4}-\d\d-\d\d)/.exec(a.getAttribute("href") ?? "")?.[1]).filter(Boolean);
  return { pictures, words: words.join("\n"), days: [...new Set(days)], plus: localStorage.getItem("purify:plusFeatures"), tier: localStorage.getItem("purify:premiumTier") };
}

// ── The work ─────────────────────────────────────────────────────────────

const browserPath = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(browserPath) ? { executablePath: browserPath } : {});

/** A page that wears the app's style sheet, with `files` answered under /__store/. */
async function setPage([W, H], html, files) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, colorScheme: "dark", locale: "en-US", reducedMotion: "reduce" });
  await serveLikeTheShell(ctx, OUT, {});
  await ctx.route(`${ORIGIN}/__store/**`, (route) => {
    const name = new URL(route.request().url()).pathname.replace("/__store/", "");
    if (name === "page.html") return route.fulfill({ contentType: "text/html; charset=utf-8", body: html });
    return files[name] ? route.fulfill({ contentType: "image/png", body: files[name] }) : route.fulfill({ status: 404, body: "not found" });
  });
  const p = await ctx.newPage();
  await p.goto(`${ORIGIN}/__store/page.html`, { waitUntil: "load" });
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
  });
  await wait(200);
  return { ctx, page: p };
}
const mockFaults = async (p, selector) => (await checkMock(p, selector)).failures.map((f) => `${f.check}: ${f.what}: ${f.detail}`);

/** The app's screen, taken as it stands, and everything that is wrong with showing it. */
async function takeScreen(device, shot) {
  const [width, height] = device.viewport;
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: device.dense, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA, locale: "en-US", timezoneId: "America/New_York", reducedMotion: "reduce" });
  await ctx.addInitScript((seed) => {
    for (const [k, v] of Object.entries(seed)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v);
    window.androidBridge = { postMessage() {} }; // the shell, as far as the app's own check goes: Plus is sold there
    window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
  }, { "purify:onboarded": "99", "purify:whatsNewSeen": "99", "purify:secondchance.done": "1", "purify.bible.hintSeen": "1", "purify.bible.introsSeen": '["john","genesis"]', ...(shot.seed ?? {}) }); // the welcome and the first-visit lines are behind this reader
  await serveLikeTheShell(ctx, OUT, {});
  // Pictures the app asks of the website (covers the bundle does not carry), as on a phone with signal. Nothing else leaves.
  await ctx.route(/^https:\/\/purifyapp\.net\/.*\.(avif|jpe?g|png|webp)(\?.*)?$/, (route) => route.continue());
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => /^"\w+" plugin is not implemented on android$/.test(e.message) || errors.push(e.message)); // the stand-in shell has no plugins
  await p.clock.install({ time: new Date(DAY) });
  if (shot.before) await go(p, shot.before), await wait(1500);
  await go(p, shot.route);
  await wait(1200);
  await shot.prepare?.(p, device);
  // The app's opening cover lies over the page until it has played, however busy this machine is.
  await p.waitForFunction(() => {
    const cover = document.querySelector("[data-launch-frame]");
    return !cover || getComputedStyle(cover).visibility === "hidden";
  }, null, { timeout: 30000 });
  await p.evaluate(() => document.fonts.ready);
  await wait(1500);

  const seen = await p.evaluate(inView);
  const screen = await p.screenshot({ type: "png" });
  await ctx.close();
  const pictures = [...new Set(seen.pictures.map((x) => x.src))];
  const problems = errors.map((e) => `page error: ${e}`);
  const held = heldAmong(pictures);
  if (held.length) problems.push(`shows a held picture: ${held.join(", ")}`);
  for (const x of seen.pictures) if (!x.ok) problems.push(`an empty picture: ${x.src}`);
  for (const d of new Set([DAY.slice(0, 10), ...seen.days])) if (fastWaits(d)) problems.push(`shows ${d}, whose fast waits for an answer`);
  for (const [re, says] of NEVER) if (re.test(seen.words)) problems.push(says);
  if (!shot.printed && seen.words.includes(String.fromCodePoint(0x2014))) problems.push("shows an em dash");
  if (seen.plus !== "0" || (seen.tier && seen.tier !== "free")) problems.push("the reader has Plus");
  return { screen, problems, pictures, days: seen.days.length ? `${seen.days[0]} to ${seen.days.at(-1)}` : undefined };
}

async function take(device, shot) {
  const L = layout(device, shot);
  const { screen, problems, ...record } = await takeScreen(device, shot);
  const sized = await sharp(screen).resize(r(L.w * L.sharper), r(L.h * L.sharper), { fit: "fill" }).png().toBuffer();
  const set = await setPage(device.canvas, picturePage(device, shot, L), { "screen.png": sized });
  const shown = await set.page.screenshot({ type: "png" });
  const face = await set.page.evaluate(() => ({ family: getComputedStyle(document.querySelector("[data-store-line]")).fontFamily, loaded: [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family) }));
  if (!/^["']?DM Sans/.test(face.family) || !face.loaded.some((f) => /DM Sans/.test(f) && !/Fallback/.test(f))) problems.push(`the line is not in DM Sans (${face.family})`);
  problems.push(...(await mockFaults(set.page, "[data-store-picture]")).map((f) => `checkMock, ${f}`));
  await set.ctx.close();
  const file = `${device.id}-${shot.n}-${shot.id}.png`;
  // No `effort` here: with it sharp writes a palette of 256 colours, and says three channels all the same. So the file's own
  // head is read: eight bits, colour type 2. Nothing is lost either way of packing, so the smaller one is written.
  const packed = await Promise.all([false, true].map((adaptiveFiltering) => sharp(shown).removeAlpha().png({ compressionLevel: 9, adaptiveFiltering }).toBuffer()));
  const png = packed.sort((a, b) => a.length - b.length)[0];
  const meta = await sharp(png).metadata();
  if (meta.width !== device.canvas[0] || meta.height !== device.canvas[1]) problems.push(`${meta.width} by ${meta.height}: not what the store takes`);
  if (png[24] !== 8 || png[25] !== 2) problems.push(`colour type ${png[25]} at ${png[24]} bits, a palette or an alpha: the store's page wants 24-bit colour`);
  fs.writeFileSync(path.join(MADE, file), png);
  console.log(`${problems.length ? "NO  " : "ok  "}${file}  ${(png.length / 1024).toFixed(0)} KB${problems.map((x) => `\n      ${x}`).join("")}`);
  return { file, device: device.id, line: shot.line, screen: shot.route, stands: L.stand, problems, ...record };
}

/** The whole set small on one page, four across, as a store shows them in their order. */
async function sheet(devices) {
  const [cell, gap, edge] = [640, 28, 56];
  const W = 4 * cell + 3 * gap + 2 * edge;
  const files = {};
  let H = edge;
  const parts = [];
  for (const d of devices) {
    const h = r((cell * d.canvas[1]) / d.canvas[0]);
    for (const s of SHOTS) files[`${d.id}-${s.n}.png`] = await sharp(path.join(MADE, `${d.id}-${s.n}-${s.id}.png`)).resize({ width: cell }).png().toBuffer();
    parts.push(`<h2>${d.store} · ${d.name}</h2><div data-row>${SHOTS.map((s) => `<img alt="${s.alt}" src="/__store/${d.id}-${s.n}.png" width="${cell}" height="${h}">`).join("")}</div>`);
    H += 96 + 2 * h + gap + edge;
  }
  const css = `body { background-color: ${plane(16)}; } main { box-sizing: border-box; padding: ${edge}px ${edge}px 0; }
  h2 { box-sizing: border-box; height: 96px; margin: 0; font-family: var(--font-sans); font-weight: 600; font-size: 44px; line-height: 1.2; letter-spacing: -0.02em; color: var(--color-paper); }
  [data-row] { display: grid; grid-template-columns: repeat(4, ${cell}px); gap: ${gap}px; margin-bottom: ${edge}px; } img { display: block; border-radius: 18px; }`;
  const set = await setPage([W, H], page(W, H, css, `<main data-sheet>${parts.join("")}</main>`), files);
  const shown = await set.page.screenshot({ type: "png" });
  const faults = await mockFaults(set.page, "[data-sheet]");
  await set.ctx.close();
  await sharp(shown).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(HERE, "sheet.jpg"));
  console.log(`${faults.length ? "NO  " : "ok  "}sheet.jpg  ${W} by ${H}  ${(fs.statSync(path.join(HERE, "sheet.jpg")).size / 1024).toFixed(0)} KB${faults.map((x) => `\n      ${x}`).join("")}`);
  return faults;
}

const asked = (x) => argv.length === 0 || argv.includes(x.id);
const named = DEVICES.filter((d) => argv.includes(d.id));
const devices = named.length ? named : DEVICES.filter((d) => d.store === "App Store");
const shots = SHOTS.some((s) => argv.includes(s.id)) ? SHOTS.filter(asked) : SHOTS;
console.log(`from ${COMMIT}, ${FINAL ? "the last set" : "a draft"}, into ${path.relative(ROOT, MADE)}/`);
const queue = devices.flatMap((d) => shots.map((s) => [d, s]));
const total = queue.length;
const book = [];
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const [d, s] = queue.shift();
      book.push(await take(d, s).catch((e) => (console.log(`NO  ${d.id} ${s.id}: ${e.message.split("\n")[0]}`), { file: `${d.id}-${s.n}-${s.id}.png`, problems: [e.message.split("\n")[0]] })));
    }
  }),
);
book.sort((a, b) => a.file.localeCompare(b.file));
const wrong = book.filter((b) => b.problems.length);
if (total === 16 && devices.every((d) => d.store === "App Store") && !wrong.some((b) => !fs.existsSync(path.join(MADE, b.file)))) {
  if ((await sheet(devices)).length) process.exitCode = 1;
  fs.writeFileSync(path.join(HERE, "record.json"), `${JSON.stringify({ export: COMMIT, set: FINAL ? "the last set" : "a draft", day: DAY.slice(0, 10), pictures: book }, null, 1)}\n`);
}
await browser.close();
console.log(wrong.length ? `${wrong.length} of ${total} refused` : `all ${total} pass`);
if (wrong.length) process.exitCode = 1;
