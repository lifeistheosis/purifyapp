#!/usr/bin/env node
// The prayer in a screen of its own, drawn over the app itself (his word of 2026-12-28; the design: README.md beside this).
//
//   node docs/plans/v2.1/prayer-screen/draw.mjs <web> <folder for the stills> [--check]
//
// <web> is the app's own export, or a built app's assets/public (build 121's here), opened as his phone opens it: 434 by
// 964 points, its bars 46 above and 24 below (../sheet-pull/lib.mjs). Every piece is the page's own, moved or copied: the
// icon, the name, Begin, the prayers with their classes, the candle of the end. New are the ground that rises, the bar's
// three pieces (the player's own chevron, the page's own name, the bar's own notes) and the word Done (common.done).
// Nothing here is app code. `--check` holds the page, the first line and the end to checkMock, on every palette worn.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const sharp = require("sharp");
const lib = await import("../sheet-pull/lib.mjs");
const [web, to] = process.argv.slice(2);
const CHECK = process.argv.includes("--check");
fs.mkdirSync(to, { recursive: true });

/** The movement: one layer, one number, on the app's own curve and its time for a large surface (--ease-house, --duration-slow). */
const MS = 480;
const ease = (t) => {
  let lo = 0, hi = 1;
  for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (3 * (1 - m) ** 2 * m * 0.22 + 3 * (1 - m) * m * m * 0.36 + m ** 3 < t) lo = m; else hi = m; }
  return 3 * (1 - lo) ** 2 * lo + 3 * (1 - lo) * lo * lo + lo ** 3;
};
const at = (ms) => ease(Math.min(1, ms / MS));

const CSS = `
  .mock-gone { display: none !important; }
  /* The page: the icon from the screen's very top (its room above was never taken back), all else where it stands today. */
  .mock-page [data-prayer-head-picture] { margin-top: calc(-3rem - var(--inset-top) - 2rem) !important; }
  .mock-page [data-prayer-head-picture] > img, .ps-icon > img { aspect-ratio: auto !important; height: calc(125vw + 2rem); max-height: calc(62svh + 2rem) !important; }
  .mock-page { overflow: hidden !important; }
  .mock-page #prayer-title { font-family: var(--font-sans) !important; font-weight: 600 !important; }
  /* The prayer's screen: the page dims behind, its icon left in its place, and the prayer rises over it on its own dark. */
  .ps { position: fixed; inset: 0; z-index: 70; overflow: hidden; }
  .ps-behind { position: absolute; inset: 0; background: var(--color-night); opacity: var(--ps-on, 1); }
  .ps-icon { position: absolute; inset-inline: 0; top: 0; opacity: var(--ps-icon); }
  .ps-slab { position: absolute; inset: 0; transform: translateY(var(--ps-y, 0px)); }
  .ps-slab > article { position: absolute !important; inset-inline: 0; top: 0; padding-inline: 1.25rem; transform: translateY(var(--ps-scroll, 0px)); }
  .ps-slab > article > * { position: relative; }
  /* Its ground begins over the first words and its edge melts, as the icon's own foot does: no corner, no line, no shadow. */
  .ps-ground { position: absolute !important; inset-inline: 0; top: 1.5rem; bottom: -100vh; background: var(--color-night); }
  .ps-ground::before, .ps-ground::after { content: ""; position: absolute; inset-inline: 0; height: var(--ps-melt); --a: var(--color-night); background: linear-gradient(var(--to), var(--a) 0%, color-mix(in srgb, var(--a) 86%, transparent) 25%, color-mix(in srgb, var(--a) 55%, transparent) 52%, color-mix(in srgb, var(--a) 20%, transparent) 80%, transparent 100%); }
  .ps-ground::before { bottom: 100%; --to: to top; }
  .ps-ground::after { top: 100%; --to: to bottom; }
  .ps [data-line] { text-shadow: none !important; }
  .ps [data-step] > h2, .ps [data-rule-complete-words] { font-family: var(--font-sans) !important; font-style: normal !important; }
  .ps [data-step] > h2 { font-weight: 600 !important; }
  .ps-bar { position: absolute; inset-inline: 0; top: 0; padding: calc(var(--inset-top) + 0.125rem) 0.5rem 0; display: flex; align-items: center; gap: 0.25rem; opacity: calc((var(--ps-on, 1) - 0.75) / 0.25); }
  /* What stood in the bar's place has gone before the bar comes. */
  .mock-page [data-mobile-topbar] { opacity: calc(1 - var(--ps-on, 0) / 0.6); }
  /* Over another page that page is gone into the dark first, and only then does the icon come out of it: never one picture through another. */
  .ps[data-over] .ps-behind { opacity: calc(var(--ps-on, 1) / 0.6); }
  .ps[data-over] .ps-icon { opacity: calc(var(--ps-icon) * (var(--ps-on, 1) - 0.6) / 0.4); }
  .ps-bar[data-solid] { background: var(--color-night); }
  .ps-bar[data-solid]::after { content: ""; position: absolute; inset-inline: 0; top: 100%; height: 1.75rem; background: linear-gradient(to bottom, var(--color-night), transparent); pointer-events: none; }
  .ps-foot { position: absolute; inset-inline: 0; bottom: 0; height: calc(var(--ps-bottom) + 2.5rem); background: linear-gradient(to top, var(--color-night) var(--ps-bottom), transparent); pointer-events: none; }
`;

/** In the page: the words go into the screen, and the page keeps its head. */
function build(arg) {
  const s = document.createElement("style"); s.textContent = arg.css; document.head.append(s);
  document.documentElement.classList.add("mock-page");
  const page = document.querySelector("article[data-prayer-reader]");
  const copy = page.cloneNode(true);
  copy.querySelector("header").remove();
  [...page.children].filter((c) => c.tagName !== "HEADER").forEach((c) => c.classList.add("mock-gone"));
  document.querySelectorAll(".prayer-light, .prayer-light-breath").forEach((e) => e.classList.add("mock-gone"));
  const layer = document.createElement("div");
  layer.className = "ps"; layer.dataset.sansHeadings = ""; layer.setAttribute("role", "dialog"); layer.hidden = true;
  layer.style.setProperty("--ps-melt", arg.melt + "px"); layer.style.setProperty("--ps-bottom", arg.foot + "px"); layer.style.setProperty("--ps-icon", arg.icon);
  layer.innerHTML = `<div class="ps-behind"><div class="ps-icon"></div></div><div class="ps-slab"></div><div class="ps-foot" aria-hidden="true"></div>
    <div class="ps-bar"><button type="button" aria-label="Close" class="tap-press grid h-11 w-11 shrink-0 place-items-center rounded-full text-paper"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
    <p class="min-w-0 flex-1 truncate text-center font-sans text-ui font-semibold text-paper">${document.querySelector("#prayer-title").textContent}</p>
    <button type="button" aria-label="Chant" class="tap-press grid h-11 w-11 shrink-0 place-items-center rounded-full text-paper/70"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg></button></div>`;
  const icon = page.querySelector("[data-prayer-head-picture] > img").cloneNode(); layer.querySelector(".ps-icon").append(icon);
  const ground = document.createElement("div"); ground.className = "ps-ground"; ground.setAttribute("aria-hidden", "true"); copy.prepend(ground);
  layer.querySelector(".ps-slab").append(copy);
  document.body.append(layer);
}

/** In the page: the line `n` of the prayer stands over the middle, lit there, as the scroll lights it today. */
function stand({ n, foot, y, on }) {
  const layer = document.querySelector(".ps"); layer.hidden = false; layer.style.setProperty("--ps-y", y + "px"); layer.style.setProperty("--ps-on", on); document.documentElement.style.setProperty("--ps-on", on);
  const art = layer.querySelector("article"); layer.style.setProperty("--ps-scroll", "0px");
  const slab = layer.querySelector(".ps-slab").getBoundingClientRect().top;
  const bar = layer.querySelector(".ps-bar").getBoundingClientRect().height;
  const lines = [...art.querySelectorAll("[data-line]")];
  const middle = bar + (innerHeight - foot - bar) / 2 - 2;
  layer.style.setProperty("--ps-scroll", Math.round(middle - (lines[n].getBoundingClientRect().top - slab)) + "px");
  layer.querySelector(".ps-bar").toggleAttribute("data-solid", n > 0);
  art.dataset.following = "";
  art.querySelectorAll("[data-lit],[data-praying]").forEach((e) => { delete e.dataset.lit; delete e.dataset.praying; });
  lines[n].dataset.lit = ""; lines[n].closest("[data-step]").dataset.praying = "";
  return { lines: lines.length, middle, said: lines[n].textContent.trim(), step: lines[n].closest("[data-step]").id };
}

/** In the page: the end. The prayer's dark has gone up past the icon; what closes the rule stands where Begin stood. */
function finish({ foot }) {
  const layer = document.querySelector(".ps"); layer.hidden = false; layer.style.setProperty("--ps-y", "0px"); layer.style.setProperty("--ps-on", 1);
  layer.querySelector(".ps-bar").classList.add("mock-gone"); layer.querySelector(".ps-foot").classList.add("mock-gone");
  const art = layer.querySelector("article"); layer.style.setProperty("--ps-scroll", "0px");
  [...art.children].forEach((c) => { if (!c.hasAttribute("data-rule-room")) c.classList.add("mock-gone"); });
  art.style.height = "100%";
  const begin = [...document.querySelectorAll("[data-service-actions] > button")][0].getBoundingClientRect();
  const room = art.querySelector("[data-rule-room]"); room.style.cssText = "height:100%;min-height:0;position:relative";
  const end = room.querySelector("[data-rule-end]"); end.className = "absolute inset-x-0 flex flex-col items-center justify-end gap-3 text-center"; end.style.cssText = `top:0;height:${begin.bottom}px`;
  const done = document.createElement("button"); done.type = "button"; done.textContent = "Done";
  done.className = "tap-press mt-5 inline-flex min-h-[52px] w-full max-w-[360px] items-center justify-center rounded-[16px] px-6 font-sans text-ui font-semibold text-paper ring-1 ring-inset ring-paper/15";
  end.append(done);
  const from = room.querySelector("[data-prayer-sources]"); from.className = "group/sources absolute inset-x-0"; from.style.bottom = `calc(${foot}px + 0.75rem)`; from.querySelector("summary").className = "mx-auto flex min-h-11 w-max cursor-pointer list-none items-center justify-center gap-1.5 px-4 font-sans text-caption font-medium text-paper/70 [&::-webkit-details-marker]:hidden";
}

const b = await lib.launch();
const TOP = 46, FOOT = 24, MELT = Number(process.env.MELT ?? 180), ICON = Number(process.env.ICON ?? 0.42);
const prayer = async (scale) => {
  const p = await lib.phone(b, web, { page: "/prayers/evening/", scale, top: TOP, foot: FOOT, keys: { "purify:chant.ask": "off" } });
  await p.page.evaluate(() => scrollTo(0, 0)); return p;
};
const shot = (p, name) => p.page.waitForTimeout(500).then(() => p.page.screenshot({ path: path.join(to, `${name}.png`) }));
/** From under the screen's foot (its edge just out of sight) to its place. */
const rise = (ms) => ({ y: Math.round((lib.H - 380 + MELT) * (1 - at(ms))), on: +at(ms).toFixed(3) });

/** A reader who has answered Today's one question, so nothing but Today is drawn. */
const TODAY = { "purify:onboarded": "4", "purify:level": "practicing", "purify:depth": "practicing", "purify:background": "orthodox", "purify:calendar.style": "new" };
const scale = 2;
const MOMENTS = [60, 110, 200];
{
  const p = await prayer(scale);
  // The end is drawn by the app itself: the page is read to its foot first, then stands at its top again.
  for (let i = 0; i < 60; i++) { await p.page.evaluate(() => scrollBy(0, innerHeight * 0.4)); await p.page.waitForTimeout(30); }
  await p.page.waitForTimeout(1800);
  await p.page.evaluate(() => { document.querySelector("[data-rule-kept]")?.remove(); document.querySelector("[data-rule-reset]")?.previousSibling?.remove(); document.querySelector("[data-rule-reset]")?.remove(); scrollTo(0, 0); });
  await p.page.waitForTimeout(600);
  await p.page.evaluate(build, { css: CSS, melt: MELT, foot: FOOT, icon: ICON });
  await shot(p, "1-page");
  if (CHECK) await check(p.page, "main", "the page");
  for (const [i, ms] of MOMENTS.entries()) { await p.page.evaluate(stand, { n: 0, foot: FOOT, ...rise(ms) }); await shot(p, `${i + 2}-rising-${ms}`); }
  console.log(await p.page.evaluate(stand, { n: 0, foot: FOOT, y: 0, on: 1 })); await shot(p, "5-first-line");
  if (CHECK) await check(p.page, ".ps", "the first line");
  console.log(await p.page.evaluate(stand, { n: 14, foot: FOOT, y: 0, on: 1 })); await shot(p, "6-further-on");
  const layer = await p.page.evaluate(() => document.querySelector(".ps").outerHTML);
  await p.page.evaluate(finish, { foot: FOOT }); await shot(p, "7-end");
  if (CHECK) await check(p.page, ".ps", "the end");
  await p.c.close();
  // Today: the same screen at once, over Today itself, and Today again with the day's mark.
  const keys = { "purify:chant.ask": "off", ...TODAY };
  const today = await lib.phone(b, web, { page: "/today/", scale, top: TOP, foot: FOOT, keys });
  await today.page.waitForTimeout(700); await shot(today, "8-today");
  await today.page.evaluate(({ css, layer }) => { const s = document.createElement("style"); s.textContent = css; document.head.append(s); document.body.insertAdjacentHTML("beforeend", layer); document.querySelector(".ps").dataset.over = ""; }, { css: CSS, layer });
  await today.page.evaluate(stand, { n: 0, foot: FOOT, ...rise(MOMENTS[1]) }); await shot(today, "9-today-rising");
  await today.c.close();
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
  const after = await lib.phone(b, web, { page: "/today/", scale, top: TOP, foot: FOOT, keys: { ...keys, "purify.prayers.evening.dates": JSON.stringify([day]) } });
  await after.page.waitForTimeout(700); await shot(after, "a-today-after");
  await after.c.close();
}
async function check(page, selector, name) {
  const { checkMock, printMockCheck } = await import("../../../../scripts/mock-check.mjs");
  printMockCheck(await checkMock(page, selector, { pixels: true }), name);
}

// The sheet: nine phones, three to a row, a small label over each.
const SHEET = [["1-page", "The page"], ["2-rising-60", "After 0.06 s"], ["3-rising-110", "After 0.11 s"], ["5-first-line", "After 0.48 s, the first line"], ["6-further-on", "Further on"], ["7-end", "The end"], ["8-today", "Today"], ["9-today-rising", "After 0.11 s"], ["a-today-after", "Back on Today"]];
{
  const css = fs.readFileSync(path.join(web, "index.html"), "utf8").match(/href="([^"]+\.css)"/g).map((h) => h.slice(6, -1));
  const c = await b.newContext({ viewport: { width: 1424, height: 3104 }, deviceScaleFactor: 1.6 });
  await (await import("../../../../scripts/lib/shell-server.mjs")).serveLikeTheShell(c, web);
  const p = await c.newPage(); await p.goto("https://localhost/prayers.txt").catch(() => {}); await p.goto("https://localhost/manifest.webmanifest").catch(() => {});
  const img = (n) => `data:image/png;base64,${fs.readFileSync(path.join(to, `${n}.png`)).toString("base64")}`;
  const vars = /class="([^"]*)"/.exec(/<html[^>]*>/.exec(fs.readFileSync(path.join(web, "index.html"), "utf8"))[0])?.[1] ?? "";
  await p.setContent(`<html class="${vars}" style="font-size:16px"><head><base href="https://localhost/">${css.map((h) => `<link rel="stylesheet" href="${h}">`).join("")}<style>body{margin:0;background:#1d1d21}.s{display:grid;grid-template-columns:repeat(3,434px);gap:36px 29px;padding:32px 32px}.s p{margin:0 0 12px;text-align:center;font:500 19px/1.3 var(--font-sans);color:rgb(255 255 255/.72)}.s img{display:block;width:434px;height:964px;border-radius:34px;box-shadow:0 0 0 1px rgb(255 255 255/.1)}</style></head><body><div class="s">${SHEET.map(([n, l]) => `<div><p>${l}</p><img src="${img(n)}"></div>`).join("")}</div></body></html>`);
  await p.waitForTimeout(1200); await p.evaluate(() => document.fonts.ready);
  console.log("the sheet's face:", await p.evaluate(() => getComputedStyle(document.querySelector("p")).fontFamily + " / " + [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family).join(", ")));
  const shotOf = await p.locator(".s").screenshot();
  await sharp(shotOf).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(HERE, "sheet.jpg"));
}
await b.close();
