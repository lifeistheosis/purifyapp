#!/usr/bin/env node
// The leaderboard: the pictures of the ask, and every check on the drawing (README.md beside this file).
//
//   git apply docs/plans/v2.1/traffic-phone/chart-days.patch docs/plans/v2.1/traffic-phone/draft.patch
//   git apply docs/plans/v2.1/leaderboard/draft.patch
//   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy npx next dev -p 3123 &
//   node docs/plans/v2.1/leaderboard/draw.mjs pictures | check [names, by commas] | look <name> <file.png> [http://localhost:3123]
//
// The page is the real admin. Its reads are answered from sample.mjs, where every app and figure is made up, and each
// picture says so on itself. A check that fails makes the script fail.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

import { answer, MONDAY, NOW } from "./sample.mjs";
// The frame's own reads (the bell, what waits on him, the services) are answered as they were for Traffic.
import { answer as frame } from "../traffic-phone/sample.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const { checkMock, printMockCheck, PALETTES } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);

const args = process.argv.slice(2);
const BASE = args.find((a) => a.startsWith("http")) ?? "http://localhost:3123";
const [what = "check", names, file] = args.filter((a) => !a.startsWith("http"));
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});

async function open({ width = 390, height = 844, scale = 1, state = "", light = false, ready = "[data-leaderboard]" } = {}) {
  const phone = width < 1024;
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, isMobile: phone, hasTouch: phone, colorScheme: "dark", locale: "en-US", timezoneId: "America/New_York", reducedMotion: "reduce" });
  const acts = [];
  await ctx.route("**/api/**", (route) => {
    const r = route.request();
    const a = answer(r.url(), { state, body: r.method() === "POST" ? r.postDataJSON() : null, acts }) ?? frame(r.url());
    return a ? route.fulfill({ status: a.status, contentType: "application/json", body: JSON.stringify(a.body) }) : route.fulfill({ status: 403, contentType: "application/json", body: '{"error":"Forbidden"}' });
  });
  const page = await ctx.newPage();
  page.faults = [];
  page.on("pageerror", (e) => page.faults.push(String(e).slice(0, 300)));
  await page.clock.setFixedTime(state === "monday" ? MONDAY : NOW);
  await page.goto(`${BASE}/admin/shell-preview`, { waitUntil: "load", timeout: 90_000 });
  await page.waitForSelector("[data-adm-view]", { timeout: 30_000 });
  // The admin wears dark or light by an attribute of its own; the check puts the reading palettes on <html>, and each
  // is worn here as the admin would: Light is light, every other is dark (LivePreview.tsx does the same).
  await page.evaluate(() => {
    const h = document.documentElement;
    const wear = () => h.setAttribute("data-adm-theme", h.getAttribute("data-reading-mode") === "parchment" ? "light" : "dark");
    new MutationObserver(wear).observe(h, { attributes: true, attributeFilter: ["data-reading-mode"] });
    location.hash = "tab=owner-leaderboard";
  });
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  if (light) await page.evaluate(() => document.documentElement.setAttribute("data-reading-mode", "parchment"));
  await page.waitForSelector(ready, { timeout: 30_000 });
  await page.waitForTimeout(900);
  return page;
}

// ── The pictures ────────────────────────────────────────────────────────

const STRIP = 24;
const DRAWN = "The drawing. Every app and figure is made up.";
/** The page under a strip that says what the picture is: 390 by 844 in all, or the whole page. Gives a PNG. */
async function still(page, whole = false) {
  await page.evaluate((w) => {
    const d = document.createElement("div");
    d.id = "drawing-strip";
    d.textContent = w;
    d.style.cssText = "position:fixed;inset:0 0 auto 0;height:24px;z-index:2147483647;display:grid;place-items:center;background:#3d3d40;color:#fff;font:500 11.5px/24px var(--font-inter, Inter), sans-serif;letter-spacing:.01em";
    document.querySelector(".adm-page").appendChild(d);
  }, DRAWN);
  const strip = await page.locator("#drawing-strip").screenshot();
  await page.evaluate(() => document.getElementById("drawing-strip").remove());
  if (whole) {
    const tall = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width: page.viewportSize().width, height: Math.min(tall, 7000) });
    await page.waitForTimeout(600);
  }
  const shot = await page.screenshot();
  const { width, height } = await sharp(shot).metadata();
  const over = (await sharp(strip).metadata()).height;
  return sharp({ create: { width, height: height + over, channels: 3, background: "#3d3d40" } })
    .composite([{ input: strip, left: 0, top: 0 }, { input: shot, left: 0, top: over }])
    .png()
    .toBuffer();
}
async function keep(name, png, quality = 88) {
  const made = await sharp(png).jpeg({ quality, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(path.join(HERE, `${name}.jpg`));
  console.log(`  ${name}.jpg  ${made.width} by ${made.height}, ${Math.round(made.size / 1024)} KB`);
}
const PICTURE = { scale: 2, height: 844 - STRIP };
/** The page scrolled until these words stand under the bar. */
const under = async (page, words) => {
  await page.getByText(words, { exact: true }).first().evaluate((e) => {
    const bar = Math.max(0, ...[...document.querySelectorAll(".adm-page *")].filter((x) => getComputedStyle(x).position === "sticky" && x.getBoundingClientRect().top <= 0).map((x) => x.getBoundingClientRect().bottom));
    scrollBy(0, e.getBoundingClientRect().top - bar - 20);
  });
  await page.waitForTimeout(500);
};

/** The app's own sans, for the pictures drawn beside the app's screens. */
const FACE = `@font-face{font-family:DM;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, "public/invest/fonts/dm-sans-latin.woff2")).toString("base64")}) format("woff2");font-weight:100 1000}
*{margin:0;box-sizing:border-box}`;

/** Side by side, a short name over each, one height: his page slides a wide picture sideways. */
async function sideBySide(cells) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 980 }, deviceScaleFactor: 2 });
  await page.setContent(`<style>${FACE}
body{background:#1b1b1e;font-family:DM;color:#fff;display:inline-flex;gap:30px;padding:34px 34px 38px}
figcaption{font-size:23px;font-weight:600;letter-spacing:-.01em;margin:0 4px 18px;white-space:nowrap}
img{display:block;height:844px;border-radius:40px;box-shadow:0 0 0 1px rgb(255 255 255/.12)}
</style>${cells.map(([name, png]) => `<figure><figcaption>${name}</figcaption><img src="data:image/png;base64,${png.toString("base64")}"></figure>`).join("")}`);
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  const png = await page.locator("body").screenshot();
  await page.close();
  return png;
}

/** The SQL as the file has it, without its comments: its lines, by the table they are about. */
function sqlLines() {
  const whole = fs.readFileSync(path.join(HERE, "recording.sql"), "utf8").replace(/^\s*--.*$/gm, "").replace(/^comment on [\s\S]*?;$/gm, "");
  const all = whole.split("\n").filter((l) => l.trim()).map((l) => ({ deep: l.search(/\S/), text: l.trim().replace(/\s+/g, " ") }));
  const second = all.findIndex((l) => l.text.startsWith("create table if not exists public.niche_looks"));
  return [all.slice(0, second), all.slice(second)];
}
/** One table of it on a sheet of its own: what it is in plain words, then its SQL. His page shows the strip at about half
 *  its size on a phone, so the sheet is wide and its type large enough to read there. */
const SHEET = 620;
async function sqlSheet(title, says, lines) {
  const safe = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const html = `<!doctype html><html lang="en"><style>
${FACE}
body{width:${SHEET}px;height:844px;background:#0c0c0e;color:#fff;font-family:DM;padding:32px}
h1{font-size:28px;line-height:36px;font-weight:650;letter-spacing:-.01em}
p{font-size:19px;line-height:26px;color:#a9a9b0;margin-top:4px}
ol{list-style:none;padding:0;margin-top:20px;font-size:17px;line-height:23px;color:#b4b4bb}
li{overflow-wrap:anywhere;text-indent:-16px}
b{font-weight:600;color:#fff}
</style><h1>${title}</h1><p>${says}</p><ol>${lines.map((l) => `<li style="padding-left:${16 + Math.min(l.deep, 6) * 8}px">${l.deep === 2 ? safe(l.text).replace(/^(?!check|unique|primary)[a-z_]+/, "<b>$&</b>") : safe(l.text)}</li>`).join("")}</ol></html>`;
  const page = await browser.newPage({ viewport: { width: SHEET, height: 844 }, deviceScaleFactor: 2 });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  const long = await page.evaluate(() => document.querySelector("ol").getBoundingClientRect().bottom);
  if (long > 812) throw new Error(`${title}: the SQL is ${long} px long and runs off its sheet`);
  // A picture on its own ground, not a page of the app: every rule but the palettes.
  const held = printMockCheck(await checkMock(page, "body", { pixels: true, palettes: ["default"] }), title);
  if (!held) throw new Error(`${title}: the check failed`);
  const png = await page.screenshot();
  await page.close();
  return png;
}

/** Everything he is shown: the board alone, the page from top to foot, a computer's, and the strip of the ask. */
async function pictures() {
  await keep("board", await still(await open(PICTURE)));
  await keep("whole", await still(await open(PICTURE), true));
  const desk = await open({ ...WIDE, scale: 1.5, height: 900 - STRIP });
  await openApp(desk);
  await keep("computer", await still(desk, true));

  const app = await open(PICTURE);
  await openApp(app);
  await under(app, "84 Orthodox apps");
  const week = await open(PICTURE);
  await under(week, "This week");
  const monday = await open({ ...PICTURE, state: "monday" });
  await tap(monday, /^Monday's round/);
  const [apps, looks] = sqlLines();
  const cells = [
    ["1. It opens on this", await still(await open(PICTURE))],
    ["2. An app, beside ours", await still(app)],
    ["3. The week, and each word", await still(week)],
    ["4. Mondays, five minutes", await still(monday)],
    ["5. The SQL: the apps", await sqlSheet("A row for each app", "Public facts from the stores, nothing of a reader, and whether you added the app or took it off.", apps)],
    ["6. The SQL: the searches", await sqlSheet("A row for each search, each day", "The first fifty apps, in the store's order. Both tables are new and open to the server alone. Nothing that exists is touched.", looks)],
  ];
  await keep("strip", await sideBySide(cells), 82);
}

// ── The checks ──────────────────────────────────────────────────────────

// The page and its head. The bar over them is the shell's own, the same on every page, and is left alone.
const PAGE = ".adm-canvas";
const settle = (page, wait = 450) => page.waitForTimeout(wait);
/** A row of a list, by the words it opens with. */
const tap = async (page, name, wait) => {
  await page.locator("[data-leaderboard]").getByRole("button", { name }).first().click();
  await settle(page, wait);
};
const PHONE = { width: 360, height: 780 };
const WIDE = { width: 1440, height: 900 };
const LINE = JSON.stringify({ day: "2026-12-28", play: Object.fromEntries(["orthodox", "orthodox bible", "church fathers"].map((w) => [w, ["org.example.a", "org.example.ours", null]])), google: { orthodox: 9.4, "orthodox bible": 14.2 } });
const openApp = (page) => tap(page, /^1st/);
const openWords = async (page) => {
  await tap(page, /^Words and countries/);
  await tap(page, "Change the English words");
};
const openApps = async (page, link) => {
  await tap(page, /^Apps/);
  if (link) await page.getByLabel(/^Add an app/).fill(link);
  await settle(page);
};
const round = (name) => async (page) => {
  await tap(page, name);
  await page.getByLabel("The chat's line").fill(LINE);
  await settle(page);
};
/** Each look: how it is opened, and what is done to it. */
const LOOKS = {
  board: [{}],
  "board-360": [PHONE],
  "board-412": [{ width: 412, height: 915 }],
  "board-768": [{ width: 768, height: 1024 }],
  "board-1032": [{ width: 1032, height: 800 }],
  "board-1440": [WIDE],
  light: [{ light: true }],
  "light-app": [{ light: true }, openApp],
  app: [{}, openApp],
  "app-360": [PHONE, openApp],
  "app-1440": [WIDE, openApp],
  ask: [{}, async (p) => { await openApp(p); await tap(p, "Take it off the board"); }],
  gone: [{}, async (p) => { await openApp(p); await tap(p, "Take it off the board"); await tap(p, "Take it off", 900); }],
  folds: [{}, async (p) => { await tap(p, /^2nd to/); await tap(p, /^23rd to|^24th to/); }],
  span: [{}, async (p) => { await p.getByRole("combobox", { name: "Moves over" }).click(); await settle(p); }],
  month: [{}, async (p) => { await p.getByRole("combobox", { name: "Moves over" }).click(); await p.getByRole("option", { name: "In a month" }).click(); await settle(p); }],
  android: [{}, (p) => tap(p, "Android")],
  "android-app": [{}, async (p) => { await tap(p, "Android"); await openApp(p); }],
  together: [{}, (p) => tap(p, "Together")],
  "together-app-360": [PHONE, async (p) => { await tap(p, "Together"); await openApp(p); }],
  word: [{}, async (p) => { await tap(p, /^orthodox saints/); await tap(p, /more, /); }],
  "word-360": [PHONE, (p) => tap(p, /^orthodox saints/)],
  country: [{}, async (p) => { await tap(p, "By country"); await tap(p, /^Canada/); }],
  round: [{}, round(/^Android and Google/)],
  "round-360": [PHONE, round(/^Android and Google/)],
  words: [{}, openWords],
  "words-360": [PHONE, openWords],
  apps: [{}, (p) => openApps(p, "https://apps.apple.com/us/app/an-app/id1234567890")],
  "apps-wrong": [{}, (p) => openApps(p, "an app")],
  monday: [{ state: "monday" }],
  "monday-open": [{ state: "monday" }, round(/^Monday's round/)],
  "monday-done": [{ state: "monday" }, async (p) => { await round(/^Monday's round/)(p); await tap(p, "Save Monday's places", 900); }],
  "monday-1440": [{ ...WIDE, state: "monday" }],
  first: [{ state: "first" }],
  young: [{ state: "young" }],
  stale: [{ state: "stale" }],
  long: [{ ...PHONE, state: "long" }],
  "long-app": [{ ...PHONE, state: "long" }, openApp],
  nothing: [{ state: "nothing" }],
  unread: [{ state: "unread", ready: "text=The leaderboard could not be read" }],
};

let ok = true;
/** Two at a time in one process; run several processes for the rest, each with its own names. */
async function each(list, job) {
  const queue = [...list];
  await Promise.all([0, 1].map(async () => {
    while (queue.length) await job(queue.shift());
  }));
}

try {
  if (what === "look") {
    const [how, act] = LOOKS[names];
    const page = await open(how);
    if (act) await act(page);
    const tall = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width: how.width ?? 390, height: Math.min(tall, 7000) });
    await page.waitForTimeout(500);
    await page.screenshot({ path: file });
    console.log(`${names}: ${how.width ?? 390} by ${tall}${page.faults.length ? `, faults: ${page.faults}` : ""}`);
  } else if (what === "pictures") {
    await pictures();
  } else {
    await each(names ? names.split(",") : Object.keys(LOOKS), async (name) => {
      const [how, act] = LOOKS[name];
      try {
        const page = await open(how);
        if (act) await act(page);
        const width = how.width ?? 390;
        const wide = await page.evaluate(() => document.documentElement.scrollWidth);
        const held = printMockCheck(await checkMock(page, PAGE, { pixels: true, palettes: PALETTES }), name);
        if (wide > width) console.log(`  NO   ${name}: the page is ${wide} px wide on a ${width} screen`);
        for (const f of page.faults) console.log(`  NO   ${name}: ${f}`);
        ok = held && wide <= width && !page.faults.length && ok;
        await page.context().close();
      } catch (e) {
        ok = false;
        console.log(`  NO   ${name}: ${String(e).slice(0, 400)}`);
      }
    });
    console.log(ok ? "\nEvery check passed." : "\nA check failed: the drawing is not shown.");
  }
} finally {
  await browser.close();
}
process.exit(ok ? 0 : 1);
