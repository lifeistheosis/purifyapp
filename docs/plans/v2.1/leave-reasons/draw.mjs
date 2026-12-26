#!/usr/bin/env node
// How a member's reply gets its reason, and the bars it feeds: the pictures of the ask, and every check on them
// (README.md beside this file). The readers and every figure are made up, and nothing outside this machine is asked.
//
//   git apply docs/plans/v2.1/leave-reasons/draft.patch
//   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy NEXT_PUBLIC_SITE_URL=https://purifyapp.net npx next dev -p 3123 &
//   node docs/plans/v2.1/leave-reasons/draw.mjs pictures [names, by commas] | check [names, by commas] [http://localhost:3123]
//
// It is the real admin, with its reads answered from sample.mjs. A check that fails makes the script fail.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

import { answers, NOW } from "./sample.mjs";

process.env.NEXT_PUBLIC_SITE_URL = "https://purifyapp.net";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const need = createRequire(path.join(ROOT, "package.json"));
const { chromium } = need("playwright");
const sharp = need("sharp");
const { checkMock, printMockCheck, PALETTES } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);

const args = process.argv.slice(2);
const BASE = args.find((a) => a.startsWith("http")) ?? "http://localhost:3123";
const [what = "check", names] = args.filter((a) => !a.startsWith("http"));
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});

/** One phone for every picture beside another: 412 by 915, with the strip that says what it is. */
const WIDE = 412;
const TALL = 915;
const STRIP = 24;

// ── The admin, with made-up readers ─────────────────────────────────────
async function admin({ width = 390, height = 844, scale = 1, theme = "dark", unread = false, none = false, tab = "messages" } = {}) {
  const phone = width < 1024;
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, isMobile: phone, hasTouch: phone, colorScheme: "dark", locale: "en-US", timezoneId: "America/New_York", reducedMotion: "reduce" });
  const say = answers(ROOT);
  const sent = [];
  const state = { unread, none };
  await ctx.route("**/api/**", (route) => {
    const body = route.request().postDataJSON?.() ?? null;
    if (route.request().method() === "POST") sent.push(body);
    const a = say(route.request().url(), body, state);
    return route.fulfill({ status: a?.status ?? 403, contentType: "application/json", body: JSON.stringify(a?.body ?? { error: "Forbidden" }) });
  });
  await ctx.route((url) => !["localhost", "127.0.0.1"].includes(url.hostname), (route) => route.abort());
  const page = await ctx.newPage();
  Object.assign(page, { faults: [], sent, state });
  page.on("pageerror", (e) => page.faults.push(String(e).slice(0, 300)));
  await page.clock.setFixedTime(NOW);
  await page.goto(`${BASE}/admin/shell-preview`, { waitUntil: "load", timeout: 90_000 });
  await page.waitForSelector("[data-adm-view]", { timeout: 40_000 });
  await page.evaluate(([t, to]) => {
    const h = document.documentElement;
    h.setAttribute("data-adm-theme", t);
    // The check puts the reading palettes on <html>: the admin wears Light as its light, every other as its dark.
    new MutationObserver(() => h.setAttribute("data-adm-theme", h.getAttribute("data-reading-mode") === "parchment" ? "light" : t)).observe(h, { attributes: true, attributeFilter: ["data-reading-mode"] });
    location.hash = `tab=${to}`;
  }, [theme, tab]);
  // The panel's older light, under the open page in the bar at the foot and round the open request in the list, is left
  // out of the pictures: it goes by itself (docs/handoffs/admin.md, "The panel's older halo").
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; } .adm { --adm-glow: none !important; } .adm [class*='__lit'] { box-shadow: 0 0 0 1px var(--adm-line-strong) !important; }" });
  return page;
}
const settle = async (page) => { await page.waitForTimeout(700); await page.mouse.move(0, 0); };
/** Peter's reply, open. */
async function reply(o) {
  const page = await admin(o);
  await page.getByRole("button", { name: /Would you tell us why/ }).first().click({ timeout: 30_000 });
  await page.getByRole("group", { name: "Why they leave" }).waitFor({ timeout: 20_000 });
  await settle(page);
  return page;
}
const tap = async (page, name) => { await page.getByRole("button", { name, exact: true }).click(); await settle(page); };
/** Money, Members: the bars. */
async function bars(o) {
  const page = await admin({ ...o, tab: "subscriptions" });
  const head = page.getByRole("heading", { name: "Why they leave" });
  await head.waitFor({ timeout: 30_000 });
  await head.evaluate((e) => e.closest("section").setAttribute("data-bars", ""));
  await settle(page);
  return page;
}

/** Scrolled until the bars' panel stands whole over the bar at the foot. */
const toBars = (page) => page.getByRole("heading", { name: "Why they leave" }).evaluate((e) => {
  let bar = document.elementFromPoint(innerWidth / 2, innerHeight - 12);
  while (bar && !/fixed|sticky/.test(getComputedStyle(bar).position)) bar = bar.parentElement;
  scrollBy(0, e.closest("section").getBoundingClientRect().bottom - (bar ? bar.getBoundingClientRect().top : innerHeight) + 20);
}).then(() => page.waitForTimeout(300));

/** The admin under a strip that says what the picture is. */
async function shot(page) {
  await page.evaluate(() => {
    const d = document.createElement("div");
    d.id = "drawing-strip";
    d.textContent = "The drawing. The readers and every figure are made up.";
    d.style.cssText = "position:fixed;inset:0 0 auto 0;height:24px;z-index:2147483647;display:grid;place-items:center;background:#3d3d40;color:#fff;font:500 11.5px/24px var(--font-inter, Inter), sans-serif;letter-spacing:.01em";
    document.querySelector(".adm-page").appendChild(d);
  });
  const strip = await page.locator("#drawing-strip").screenshot();
  await page.evaluate(() => document.getElementById("drawing-strip").remove());
  const png = await page.screenshot();
  await page.context().close();
  const { width, height } = await sharp(png).metadata();
  const over = (await sharp(strip).metadata()).height;
  return sharp({ create: { width, height: height + over, channels: 3, background: "#3d3d40" } }).composite([{ input: strip, left: 0, top: 0 }, { input: png, left: 0, top: over }]).png().toBuffer();
}

// ── The pictures ────────────────────────────────────────────────────────
async function keep(name, png, quality = 86) {
  const made = await sharp(png).jpeg({ quality, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(path.join(HERE, `${name}.jpg`));
  console.log(`  ${name}.jpg  ${made.width} by ${made.height}, ${Math.round(made.size / 1024)} KB`);
}
const FACE = `@font-face{font-family:DM;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, "public/invest/fonts/dm-sans-latin.woff2")).toString("base64")}) format("woff2");font-weight:100 1000}`;
/** Side by side, a short name over each, one height: his page slides a wide picture sideways. */
async function sideBySide(cells) {
  const page = await browser.newPage({ viewport: { width: 1600, height: TALL + 140 }, deviceScaleFactor: 2 });
  await page.setContent(`<style>${FACE}
*{margin:0;box-sizing:border-box}
body{background:#2a2a2e;font-family:DM;color:#fff;display:inline-flex;gap:30px;padding:34px 34px 38px}
figcaption{font-size:23px;font-weight:600;letter-spacing:-.01em;margin:0 4px 18px;white-space:nowrap}
img{display:block;height:${TALL}px;border-radius:32px;box-shadow:0 0 0 1px rgb(255 255 255/.12)}
</style>${cells.map(([name, png]) => `<figure><figcaption>${name}</figcaption><img src="data:image/png;base64,${png.toString("base64")}"></figure>`).join("")}`);
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  const png = await page.locator("body").screenshot();
  await page.close();
  return png;
}
/** The SQL as it stands in its file, without its notes, for the yes it wants. */
async function sqlSheet(title, says) {
  const safe = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const lines = fs.readFileSync(path.join(HERE, "reasons.sql"), "utf8").split("\n").filter((l) => !/^\s*--/.test(l)).join("\n").trim().replace(/\n{3,}/g, "\n\n").split("\n");
  const page = await browser.newPage({ viewport: { width: 620, height: TALL }, deviceScaleFactor: 2 });
  await page.setContent(`<!doctype html><html lang="en"><style>${FACE}
*{margin:0;box-sizing:border-box}
body{width:620px;height:${TALL}px;background:#0c0c0e;color:#fff;font-family:DM;padding:36px 34px}
h1{font-size:30px;line-height:38px;font-weight:650;letter-spacing:-.01em}
p{font-size:21px;line-height:30px;color:#a9a9b0;margin-top:8px}
ol{list-style:none;padding:0;margin-top:30px;font-size:21px;line-height:33px;color:#c9c9cf}
li{overflow-wrap:anywhere;text-indent:-18px;padding-inline-start:18px}
</style><h1>${title}</h1><p>${says}</p><ol>${lines.map((l) => (l.trim() ? `<li style="margin-inline-start:${(l.length - l.trimStart().length) * 9}px">${safe(l.trim().replace(/\s{2,}/g, " "))}</li>` : `<li aria-hidden="true" style="height:14px"></li>`)).join("")}</ol></html>`);
  await page.evaluate(() => document.fonts.ready);
  const long = await page.evaluate(() => document.querySelector("ol").getBoundingClientRect().bottom);
  if (long > TALL - 30) throw new Error(`the SQL is ${Math.round(long)} px long and runs off its sheet`);
  if (!printMockCheck(await checkMock(page, "body", { pixels: true, palettes: ["default"] }), title)) throw new Error(`${title}: the check failed`);
  const png = await page.screenshot();
  await page.close();
  return png;
}
const PHONE = { width: WIDE, height: TALL - STRIP, scale: 2 };
const PICTURES = {
  async strip() {
    const [before, after, money, sql] = await Promise.all([
      reply(PHONE).then(shot),
      reply(PHONE).then(async (p) => { await tap(p, "Too expensive"); return shot(p); }),
      // The bars with Peter's reply counted, as they are after his tap.
      reply(PHONE).then(async (p) => { await tap(p, "Too expensive"); await p.evaluate(() => { location.hash = "tab=subscriptions"; }); await p.getByRole("heading", { name: "Why they leave" }).waitFor({ timeout: 30_000 }); await settle(p); await toBars(p); return shot(p); }),
      sqlSheet("Where the reason is kept", "A new table: which reply, its reason, and when. Only the server can open it, and nothing that exists is touched."),
    ]);
    await keep("strip", await sideBySide([["1. A member's reply", before], ["2. One tap", after], ["3. Money counts it", money], ["4. The SQL it needs", sql]]));
  },
  async computer() {
    const page = await reply({ width: 1440, height: 900, scale: 1.5 });
    await tap(page, "Too expensive");
    await keep("computer", await shot(page), 84);
  },
};

// ── The checks ──────────────────────────────────────────────────────────
let ok = true;
const no = (name, words) => { ok = false; console.log(`  NO   ${name}: ${words}`); };
const is = (name, what, got, want) => (JSON.stringify(got) === JSON.stringify(want) ? console.log(`  yes  ${name}: ${what}`) : no(name, `${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`));
const SIZES = { 360: 780, 390: 844, 412: 915, 768: 1024, 1440: 900 };
/** Every rule, with pixels, on every palette. Wider than a phone the panel's controls are a mouse's size (docs/plans/v2.0/admin-calm.md). */
async function held(page, name, selector, width = 390) {
  const m = await checkMock(page, selector, { pixels: true, palettes: PALETTES });
  if (width >= 768) m.failures = m.failures.filter((f) => f.check !== "target");
  // The panel's own bars (Bars, components/admin/daily/parts.tsx) run from the left: it is written in English alone.
  if (selector === PANEL) m.failures = m.failures.filter((f) => f.check !== "mirror");
  if (!printMockCheck(m, name)) ok = false;
  const wide = await page.evaluate(() => document.documentElement.scrollWidth);
  if (wide > width) no(name, `the page is ${wide} px wide on a ${width} screen`);
  for (const f of page.faults) no(name, f);
  await page.context().close();
}
const ROW = '[role="group"][aria-label="Why they leave"]';
const PANEL = "[data-bars]";
const line = (page) => page.locator(ROW).getByRole("status").innerText();
const chosen = (page) => page.locator(ROW).locator('[aria-pressed="true"]').allInnerTexts();
const CHECKS = {
  ...Object.fromEntries(Object.entries(SIZES).flatMap(([w, height]) => {
    const width = Number(w);
    return [
      [`reply-${w}`, async (n) => held(await reply({ width, height }), n, ROW, width)],
      [`chosen-${w}`, async (n) => { const p = await reply({ width, height }); await tap(p, "Something missing"); is(n, "the one tapped is chosen", await chosen(p), ["Something missing"]); await held(p, n, ROW, width); }],
      [`bars-${w}`, async (n) => held(await bars({ width, height }), n, PANEL, width)],
    ];
  })),
  /** One tap gives it, another changes it, the same again takes it back. The reader is sent nothing. */
  async taps(n) {
    const p = await reply();
    is(n, "none is chosen at first", [await chosen(p), await line(p)], [[], "One tap, and Money counts it"]);
    await tap(p, "Too expensive");
    is(n, "one tap", [await chosen(p), await line(p)], [["Too expensive"], "Counted in Money"]);
    await tap(p, "Not using it");
    is(n, "another in its place", await chosen(p), ["Not using it"]);
    await tap(p, "Not using it");
    is(n, "the same again takes it back", [await chosen(p), await line(p)], [[], "One tap, and Money counts it"]);
    is(n, "what was asked of the server", p.sent.filter((b) => b?.action).map((b) => [b.action, b.reason]), [["reason", "too-expensive"], ["reason", "not-using"], ["reason", null]]);
    is(n, "where the request stands", await p.getByRole("group", { name: "Where it stands" }).locator('[aria-pressed="true"]').innerText(), "On you");
    await p.context().close();
  },
  /** A tap the server refused goes back to what it was, and says so. */
  async "not-kept"(n) {
    const p = await reply();
    p.state.unread = true;
    await tap(p, "Too expensive");
    is(n, "it goes back, and says so", [await chosen(p), await line(p)], [[], "That tap was not kept"]);
    await held(p, n, ROW);
  },
  /** Reasons that cannot be read are never shown as none, nor as a count of 0. */
  async unread(n) {
    const p = await reply({ unread: true });
    is(n, "Messages says so, and offers no choice", [await line(p), await p.locator(ROW).getByRole("button").count()], ["Not read, so none is shown", 0]);
    await held(p, n, ROW);
    const m = await bars({ unread: true });
    is(n, "Money says so, and shows no bar", [(await m.locator(PANEL).innerText()).replace(/\s+/g, " "), await m.locator(PANEL).locator(".adm-hbar-fill").count()], ["Why they leave The reasons could not be read. This is not a count of none.", 0]);
    await held(m, n, PANEL);
  },
  /** Before the first reply it says what will come, and shows no 0. */
  async none(n) {
    const m = await bars({ none: true });
    is(n, "nothing is counted yet", (await m.locator(PANEL).innerText()).replace(/\s+/g, " "), "Why they leave No one has replied to our email yet. It asks each member who turns renewal off.");
    await held(m, n, PANEL);
  },
  /** The bars' door opens the reply that has no reason, and a request about something else has no such row. */
  async door(n) {
    const p = await bars();
    const words = (await p.locator(PANEL).innerText()).replace(/\s+/g, " ");
    is(n, "the count and what is left", words, "Why they leave From 9 members' replies, since October 14. Too expensive 4 Not using it 3 Something missing 1 Just trying it 1 2 replies have no reason yet. Open the newest");
    is(n, "no one is named in it", /Example|@|TKT-/.test(words), false);
    await p.getByRole("button", { name: "Open the newest" }).click();
    await p.getByRole("group", { name: "Why they leave" }).waitFor({ timeout: 20_000 });
    is(n, "its door opens the newest", await p.getByText("TKT-7C41A9E2").first().isVisible(), true);
    await p.getByRole("button", { name: /^Messages/ }).last().click();
    await p.getByRole("button", { name: /Can I follow the fast/ }).click();
    await settle(p);
    is(n, "another request has no such row", await p.locator(ROW).count(), 0);
    await p.context().close();
  },
};

try {
  const list = names ? names.split(",") : Object.keys(what === "pictures" ? PICTURES : CHECKS);
  if (what === "pictures") for (const n of list) await PICTURES[n]();
  else {
    const queue = [...list];
    await Promise.all([0, 1].map(async () => { while (queue.length) { const n = queue.shift(); try { await CHECKS[n](n); } catch (e) { no(n, String(e).slice(0, 400)); } } }));
    console.log(ok ? "\nEvery check passed." : "\nA check failed: the drawing is not shown.");
  }
} finally {
  await browser.close();
}
process.exit(ok ? 0 : 1);
