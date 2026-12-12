// The player as one bar (2.1, his note of 2026-12-12), drawn on the native export for his yes:
// a chant's page on a phone at rest and singing, and on a computer singing and read down, each
// photographed and held to checkMock on the five palettes and the two earned. On the computer it
// also proves that the bar says what plays only once the page's head has gone up (each thing once
// on a screen), and that its content stands between the site bar's own edges.
//
//   git apply docs/plans/v2.1/player-revamp/held.patch   (the drawing's code, held for his yes)
//   npm run build:android   (or node scripts/gate/export.mjs)
//   SHOTS=<folder> node scripts/mock-player-bar.mjs
//
// Until the patch is applied the app has today's bar, and this walk fails on it, as it should.
//
// The recording is answered with the export's own bell, so the walk needs no network; the live
// list names Agni Parthene's Greek, as the main web's does.
import fs from "node:fs";
import path from "node:path";

import { checkMock, openPhone, printMockCheck } from "./mock-check.mjs";
import { go, serveLikeTheShell } from "./lib/shell-server.mjs";

const SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null;
const OUT = path.resolve("out");
const bell = fs.readFileSync(path.join(OUT, "audio/ambience/bell.mp3"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LIVE = ["agni-parthene/el", "prayer-rope-anthem/ar", "psalm-135/ar", "psalm-135/en", "psalm-135/el", "psalm-135/sr"];
let faults = 0;

async function answer(ctx) {
  // The website's own pages ask the same origin; the apps ask purifyapp.net.
  await ctx.route("**/audio/chants/live.json", (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ v: 1, live: LIVE, pulled: [] }) }));
  await ctx.route("**/audio/chants/**/*.mp3", (r) => r.fulfill({ status: 200, contentType: "audio/mpeg", headers: { "Access-Control-Allow-Origin": "*" }, body: bell }));
  await ctx.route("https://purifyapp.net/audio/chants/live.json", (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ v: 1, live: LIVE, pulled: [] }) }));
  await ctx.route("https://audio.purifyapp.net/**/*.mp3", (r) => r.fulfill({ status: 200, contentType: "audio/mpeg", body: bell }));
  await ctx.route("https://purifyapp.net/audio/chants/**/*.mp3", (r) => r.fulfill({ status: 200, contentType: "audio/mpeg", headers: { "Access-Control-Allow-Origin": "*" }, body: bell }));
}

/** Where the parts stand: the words' room, the bar's height, and Play against the bar's middle. */
const measure = (page) =>
  page.evaluate(() => {
    const box = (e) => (e ? e.getBoundingClientRect() : null);
    const dock = box(document.querySelector(".chant-dock"));
    const play = [...document.querySelectorAll(".chant-dock button")].find((b) => /^(Play|Pause)$/.test(b.getAttribute("aria-label") || ""));
    const p = box(play);
    const panel = box(document.querySelector("#chant-panel-words"));
    return {
      view: `${innerWidth}x${innerHeight}`,
      bar: dock ? Math.round(dock.height) : null,
      playOffMiddle: dock && p ? Math.round(p.left + p.width / 2 - (dock.left + dock.width / 2)) : null,
      wordsRoom: panel && dock ? Math.round(Math.min(dock.top, innerHeight) - panel.top) : null,
    };
  });

/** Whether the bar's first zone (the cover, the name, who sings it) is in sight. */
const nowShown = (page) =>
  page.evaluate(() => {
    const now = document.querySelector(".chant-dock > .dock-now");
    if (!now) return null;
    const style = getComputedStyle(now);
    return style.display !== "none" && style.visibility === "visible" && Number(style.opacity) > 0.99;
  });

/** The bar's content edges against the site bar's (components/nav/AppNav.tsx): left and right, in pixels. */
const edges = (page) =>
  page.evaluate(() => {
    const content = (el) => {
      const r = el.getBoundingClientRect();
      const s = getComputedStyle(el);
      return { left: r.left + parseFloat(s.paddingLeft), right: r.right - parseFloat(s.paddingRight) };
    };
    const nav = document.querySelector('[data-screen-edge="top"] .max-w-\\[1240px\\]');
    const dock = document.querySelector(".chant-dock");
    if (!nav || !dock) return { left: NaN, right: NaN };
    const a = content(nav);
    const b = content(dock);
    return { left: Math.round(b.left - a.left), right: Math.round(b.right - a.right) };
  });

function expect(what, ok) {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
  if (!ok) faults += 1;
}

async function playHere(page) {
  const play = page.locator('.chant-dock button[aria-label="Play"]').first();
  await play.click();
  await sleep(4200);
}

async function shoot(page, name) {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
}

async function held(page, label, selector = ".chant-screen") {
  const ok = printMockCheck(await checkMock(page, selector, { pixels: true }), label);
  if (!ok) faults += 1;
}

// A phone, in the app.
{
  const { browser, ctx, page } = await openPhone({ scale: 2 });
  await answer(ctx);
  await go(page, "/chants/agni-parthene/");
  await sleep(3500);
  console.log("phone, at rest", JSON.stringify(await measure(page)));
  await shoot(page, "after-chant-phone-rest");
  await held(page, "the chant's page at rest (390, en)");
  await playHere(page);
  console.log("phone, singing", JSON.stringify(await measure(page)));
  await shoot(page, "after-chant-phone-singing");
  await held(page, "the chant's page singing (390, en)");
  await browser.close();
}

// A computer, on the website's own layout.
{
  const { chromium } = await import("playwright");
  const own = "/opt/pw-browsers/chromium";
  const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1, colorScheme: "dark" });
  await ctx.addInitScript(() => {
    localStorage.setItem("purify:onboarded", "99");
    localStorage.setItem("purify:whatsNewSeen", "99");
  });
  await serveLikeTheShell(ctx, OUT, {});
  await answer(ctx);
  const page = await ctx.newPage();
  await go(page, "/chants/agni-parthene/");
  await sleep(3500);
  await playHere(page);
  console.log("computer, singing", JSON.stringify(await measure(page)));
  // Each thing once (his rule of 2026-11-22): beside the page's head, the bar does not say what plays.
  expect("the bar keeps what plays out of sight beside the head", (await nowShown(page)) === false);
  const edge = await edges(page);
  console.log("computer, the bar's edges against the site bar's", JSON.stringify(edge));
  expect("the bar's content starts where the site bar's does", Math.abs(edge.left) <= 1);
  expect("the bar's content ends where the site bar's does", Math.abs(edge.right) <= 1);
  await shoot(page, "after-chant-computer-singing");
  await held(page, "the chant's page singing (1366, en)");
  // Read on down: with Words open the page is the screen and only the words scroll in their own
  // box, so the head stays (app/globals.css, .chant-screen). About runs longer and the page
  // scrolls: the head goes up under the site bar, and the bar takes up what plays.
  await page.locator(".chant-doors button", { hasText: "About" }).first().click();
  await sleep(700);
  await page.evaluate(() => {
    const head = document.querySelector(".chant-screen header");
    if (head) window.scrollBy({ top: head.getBoundingClientRect().bottom + 40, behavior: "instant" });
  });
  await sleep(900);
  expect("once the head has gone up, the bar says what plays", (await nowShown(page)) === true);
  // Under a phone's keyboard the bar steps away whole (html[data-keyboard="up"]), and what plays
  // goes with it: inherited, never said visible of itself (lib/ui/__tests__/rootFlagRestyle.test.ts).
  await page.evaluate(() => document.documentElement.setAttribute("data-keyboard", "up"));
  await sleep(400);
  expect("under a keyboard, what plays steps away with the bar", (await nowShown(page)) === false);
  await page.evaluate(() => document.documentElement.removeAttribute("data-keyboard"));
  await sleep(400);
  console.log("computer, read down", JSON.stringify(await measure(page)));
  await shoot(page, "after-chant-computer-read-down");
  // The bar alone here: About is not part of the drawing, and its sources' links are its line's
  // height to a mouse by their own rule (components/chants/ChantAbout.tsx, pointer-fine:min-h-0;
  // 44px to a finger), which checkMock excuses only for a link written inline.
  await held(page, "the bar read down over About (1366, en)", ".chant-dock");
  // And back up: the head says it again, and the bar lets it go.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await sleep(900);
  expect("back at the head, the bar lets what plays go", (await nowShown(page)) === false);
  await browser.close();
}

console.log(faults ? `${faults} check(s) failed` : "every check passed");
process.exit(faults ? 1 : 0);
