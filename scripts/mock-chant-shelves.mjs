// The Chants library in shelves (2.1, his word of 2026-12-12: "use your shelves and yes play
// straight through"), drawn on the native export for his yes: the home on a phone today, with a
// language chosen, and in Bright Week (the Paschal Canon at the top, the Psalms a shelf of two with
// Play all), and on a computer; each photographed and held to checkMock on the five palettes.
// It also proves each chant stands once on the screen.
//
//   git apply docs/plans/v2.1/chant-shelves/held.patch   (the drawing's code, held for his yes)
//   npm run build:android   (or node scripts/gate/export.mjs)
//   SHOTS=<folder> node scripts/mock-chant-shelves.mjs
//
// Until the patch is applied the app has today's home, and this walk fails on it, as it should.
import fs from "node:fs";
import path from "node:path";

import { checkMock, openPhone, printMockCheck } from "./mock-check.mjs";
import { go, serveLikeTheShell } from "./lib/shell-server.mjs";

const SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null;
const OUT = path.resolve("out");
const bell = fs.readFileSync(path.join(OUT, "audio/ambience/bell.mp3"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LIVE = ["agni-parthene/el", "prayer-rope-anthem/ar", "prayer-rope-anthem/en", "prayer-rope-anthem/fr", "psalm-117/ar", "psalm-135/ar", "psalm-135/en", "psalm-135/el", "psalm-135/sr", "paschal-canon/en", "terrifying-judgement/sr"];
// Today, and Bright Monday 2027 (Pascha is 2 May 2027), at noon.
const TODAY = new Date("2026-12-12T12:00:00");
const BRIGHT_WEEK = new Date("2027-05-03T12:00:00");
let faults = 0;

function expect(what, ok, extra = "") {
  console.log(`${ok ? "ok  " : "FAIL"} ${what}${extra ? ` (${extra})` : ""}`);
  if (!ok) faults += 1;
}

async function answer(ctx) {
  const live = (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ v: 1, live: LIVE, pulled: [] }) });
  const mp3 = (r) => r.fulfill({ status: 200, contentType: "audio/mpeg", headers: { "Access-Control-Allow-Origin": "*" }, body: bell });
  await ctx.route("**/audio/chants/live.json", live);
  await ctx.route("**/audio/chants/**/*.mp3", mp3);
  await ctx.route("https://purifyapp.net/audio/chants/live.json", live);
  await ctx.route("https://audio.purifyapp.net/**/*.mp3", mp3);
  await ctx.route("https://purifyapp.net/audio/chants/**/*.mp3", mp3);
}

/** What the home shows: the chant at the top, each shelf and its chants, and how often each chant stands. */
const read = (page) =>
  page.evaluate(() => {
    const home = document.querySelector("section[data-sans-headings]");
    const top = home?.querySelector("#chants-featured")?.textContent?.trim() ?? null;
    const shelves = [...(home?.querySelectorAll('section[aria-labelledby^="chants-row-"]') ?? [])].map((s) => ({
      name: s.querySelector('[role="heading"]')?.textContent?.trim(),
      chants: [...s.querySelectorAll('a[href^="/chants/"]')].map((a) => a.getAttribute("href")),
      playAll: Boolean([...s.querySelectorAll("button")].find((b) => /Play all/.test(b.textContent || ""))),
    }));
    const shelfFirst = home?.querySelector('section[aria-labelledby^="chants-row-"]')?.getBoundingClientRect().top ?? null;
    return { top, shelves, shelfFirst: shelfFirst == null ? null : Math.round(shelfFirst) };
  });

/** Each chant once: in one shelf at most, and never in a shelf as well as at the top. */
function once(state, label) {
  const shelved = state.shelves.flatMap((s) => s.chants.map((h) => h.replace(/\/$/, "")));
  const unique = new Set(shelved);
  expect(`${label}: each chant on one shelf at most`, unique.size === shelved.length, shelved.join(", "));
  const topSlug = state.top ? state.topSlug : null;
  if (topSlug) expect(`${label}: the chant at the top on no shelf`, !unique.has(`/chants/${topSlug}`));
}

async function shoot(page, name) {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: false });
}

async function held(page, label) {
  const ok = printMockCheck(await checkMock(page, "section[data-sans-headings]", { pixels: true }), label);
  if (!ok) faults += 1;
}

async function scene(page, label, name) {
  const state = await read(page);
  state.topSlug = await page.evaluate(() => document.querySelector('#chants-featured a')?.getAttribute("href")?.replace(/^\/chants\//, "").replace(/\/$/, "") ?? null);
  console.log(label, JSON.stringify({ top: state.top, shelves: state.shelves.map((s) => `${s.name}: ${s.chants.length}${s.playAll ? " + Play all" : ""}`), shelfFirst: state.shelfFirst }));
  once(state, label);
  await shoot(page, name);
  await held(page, label);
  return state;
}

// A phone, in the app.
{
  const { browser, ctx, page } = await openPhone({ scale: 2 });
  await answer(ctx);
  await page.clock.setFixedTime(TODAY);
  await go(page, "/chants/");
  await sleep(3000);
  await scene(page, "phone, today", "after-chants-phone-today");
  // A language chosen: the shelves keep what is sung in it.
  await page.locator('button[aria-pressed]', { hasText: "العربية" }).first().click();
  await sleep(900);
  const arabic = await scene(page, "phone, Arabic chosen", "after-chants-phone-arabic");
  expect("Arabic chosen: only chants sung in Arabic", arabic.shelves.every((s) => s.chants.every((h) => /psalm-117|psalm-135|prayer-rope-anthem/.test(h))));
  await browser.close();
}
{
  const { browser, ctx, page } = await openPhone({ scale: 2 });
  await answer(ctx);
  await page.clock.setFixedTime(BRIGHT_WEEK);
  await go(page, "/chants/");
  await sleep(3000);
  const bright = await scene(page, "phone, Bright Week", "after-chants-phone-bright-week");
  const psalms = bright.shelves.find((s) => s.name === "Psalms");
  expect("Bright Week: the Paschal Canon at the top", bright.topSlug === "paschal-canon", bright.topSlug);
  expect("Bright Week: the Psalms a shelf of two with Play all", psalms?.chants.length === 2 && psalms.playAll === true);
  await browser.close();
}

// A computer, on the website's own layout.
{
  const { chromium } = await import("playwright");
  const own = "/opt/pw-browsers/chromium";
  const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
  for (const [when, name] of [
    [TODAY, "after-chants-computer-today"],
    [BRIGHT_WEEK, "after-chants-computer-bright-week"],
  ]) {
    const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: 1, colorScheme: "dark" });
    await ctx.addInitScript(() => {
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
    });
    await serveLikeTheShell(ctx, OUT, {});
    await answer(ctx);
    const page = await ctx.newPage();
    await page.clock.setFixedTime(when);
    await go(page, "/chants/");
    await sleep(3000);
    await scene(page, `computer, ${name.includes("bright") ? "Bright Week" : "today"}`, name);
    await ctx.close();
  }
  await browser.close();
}

console.log(faults ? `${faults} check(s) failed` : "every check passed");
process.exit(faults ? 1 : 0);
