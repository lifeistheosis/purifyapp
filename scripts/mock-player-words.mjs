// The words switch on the player's Words screen (2026-12-03, the owner, with a screenshot of Agni
// Parthene's Words screen: "allow the user to change the lyric mode on here"), on the native export:
// the Words screen held to checkMock in each of its three ways, and the switch used the way a reader
// uses it, with real touch.
//
// A reader starts Agni Parthene from its own page (Play in its dock), goes on to another page, opens
// the player from the mini player and turns to Words. The switch there is the chant page's own:
// the words as sung (Ελληνικά), their sound, or each word over its sound. The recording is the
// export's bell and the live list is answered here, so nothing is asked of the network.
//
//   npm run build:android, then:
//   node scripts/mock-player-words.mjs              the walk and checkMock (pixels, every palette), in English and Arabic
//   SHOTS=dir node scripts/mock-player-words.mjs    and a still of each way (2x) in that folder
//   LOCALES=en node scripts/mock-player-words.mjs   English alone
//   PIXELS=0 LOCALES=ar node scripts/mock-player-words.mjs   Arabic, its colours read without the pixels pass
//                                                   (the same palettes and words as English: its pixels say the same)
//
// Then each word over its sound where a line stands paused while sung, the rest stepped back, held to
// checkMock where the light steps once stood under the floor (2.0, the pixels of 2026-12-03): Agni
// Parthene's own page in Both (English), and the Prayer Rope Anthem's Arabic in the player, whose
// lines have no English, so each word stands over its sound in the large line itself (Arabic).
//
// Then the player's own next (English): Psalm 135, started in English from its page, stepped in the
// player to its Greek, whose sound is written out, keeps the switch and its words; stepped on to its
// Serbian, whose sound is not, it has none to show.
import fs from "node:fs";
import path from "node:path";

import { checkMock, openPhone, printMockCheck } from "./mock-check.mjs";
import { go } from "./lib/shell-server.mjs";

const SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null;
const LOCALES = (process.env.LOCALES ?? "en,ar").split(",");
// The five palettes and the two earned by reading (checkMock's own WORN), each word read on the pixels
// under it where the cover stands behind the words. Every look as well (EVERY) is 21 palettes on every
// timed word, past half an hour a way.
const WORN = { pixels: process.env.PIXELS !== "0" };
const bell = fs.readFileSync(path.resolve("out/audio/ambience/bell.mp3"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let faults = 0;
const check = (ok, yes, no) => {
  console.log(`    ${ok ? "ok" : "NO"}   ${ok ? yes : no}`);
  if (!ok) faults += 1;
};

/** What the Words screen shows: the switch's parts, the one chosen, and the first lines' words. */
const screen = (page) =>
  page.evaluate(() => {
    const sheet = document.querySelector("[data-now-playing]");
    const panel = sheet?.querySelector("#player-view-panel-words");
    const sw = panel?.querySelector('[data-chant-control="words-view"]');
    // To the touch: the painted box, or the 44px the house's hit-44 lays over it (app/globals.css).
    const touch = (b) => {
      const box = b.getBoundingClientRect();
      const hit = getComputedStyle(b, "::after");
      const over = b.classList.contains("hit-44") && hit.content !== "none" ? parseFloat(hit.minHeight) || 0 : 0;
      return Math.round(Math.max(box.height, over));
    };
    const parts = sw ? [...sw.querySelectorAll('[role="radio"]')].map((b) => ({ name: b.innerText.trim(), on: b.getAttribute("aria-checked") === "true", h: touch(b) })) : [];
    const words = panel ? panel.innerText.replace(/\s+/g, " ") : "";
    return { up: Boolean(sheet), parts, words };
  });

const LIVE = ["agni-parthene/el", "prayer-rope-anthem/ar", "psalm-135/ar", "psalm-135/en", "psalm-135/el", "psalm-135/sr"];

/** Up into the player from another page, on Words. */
async function openWords(page) {
  await page.locator("[data-tab-bar] a").nth(3).tap();
  await sleep(2000);
  await page.locator("[data-mini-player] .mini-player-card button").first().tap();
  await sleep(1800);
  const wordsTab = page.locator("#player-view-tab-words");
  if (await wordsTab.count()) {
    await wordsTab.tap();
    await sleep(1200);
  }
}

/** The player paused, as a reader pauses it, so the words stand still while they are measured: playing,
 *  the lines glide with the voice, and a line photographed twice as it moved read as its own ground
 *  (1.00:1, the first English pixels pass of 2026-12-03, which a measure of the same words standing
 *  still passed). The line being sung stays lit where it stopped. */
async function pause(page) {
  const button = page.locator("[data-now-playing] [data-transport] button.bg-paper").first();
  const before = await page.locator("[data-now-playing]").innerText();
  const clock = async () => (await page.locator("[data-now-playing]").innerText()).match(/\d+:\d\d/g)?.join(" ") ?? "";
  // A line being sung first, so the lines stand lit and stepped back: the recording past its first
  // line's start, set going here if the dock's tap found it still loading (the Arabic anthem's first
  // run of 2026-12-03 paused before its first line, every line at rest).
  const lit = page.locator('[data-now-playing] li[data-sung="lit"]');
  for (let i = 0; i < 40 && !(await lit.count()); i++) {
    if (i === 8) {
      const still = await clock();
      await sleep(1000);
      if ((await clock()) === still) await button.tap();
    }
    await sleep(500);
  }
  await button.tap();
  await sleep(900);
  const a = await clock();
  await sleep(1500);
  if ((await clock()) !== a) {
    // Still running: the tap found it already stopped and started it again; once more stops it.
    await button.tap();
    await sleep(900);
  }
  return before !== null;
}

/** Play in the chant's dock, once the live list has lit it. */
async function playFromDock(page) {
  const playButton = page.locator('[data-chant-control="dock"] button.bg-paper').first();
  await playButton.waitFor({ timeout: 20000 });
  for (let i = 0; i < 40 && (await playButton.isDisabled()); i++) await sleep(250);
  await playButton.tap();
  await sleep(2500);
}

if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
for (const locale of LOCALES) {
  console.log(`\n  Agni Parthene, the player's Words screen (390 by 844, real touch, ${locale})`);
  const set = locale !== "en" ? { "CapacitorStorage.purify_locale": locale } : {};
  const { browser, ctx, page } = await openPhone({ scale: SHOTS ? 2 : 1, set });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  try {
    await ctx.route("https://purifyapp.net/audio/chants/live.json", (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ v: 1, live: LIVE, pulled: [] }) }));
    await ctx.route("https://audio.purifyapp.net/**/*.mp3", (r) => r.fulfill({ status: 200, contentType: "audio/mpeg", body: bell }));
    await go(page, "/chants/agni-parthene/", { timeout: 60000 });
    await sleep(1500);
    await playFromDock(page);
    // On to another page, where the mini player stands, and up into the player.
    await openWords(page);
    await pause(page);
    const first = await screen(page);
    check(first.up && first.parts.length === 3, `the Words screen carries the switch: ${first.parts.map((p) => p.name).join(" | ")}`, `the Words screen shows ${JSON.stringify(first.parts)} (player up: ${first.up})`);
    check(first.parts.every((p) => p.h >= 44), "each of its parts is 44px or more to the touch", `its parts stand ${first.parts.map((p) => p.h).join(", ")}px`);
    const ways = [
      { i: 0, name: "original", shows: /Χαῖρε|Ἁγνὴ/, label: "the words as sung, the English over them" },
      { i: 1, name: "translit", shows: /Chaire|Agni Parthene/, label: "their sound, in Latin letters" },
      { i: 2, name: "both", shows: /Χαῖρε[\s\S]*Chaire|Ἁγνὴ[\s\S]*Agni/, label: "each word over its sound" },
    ];
    for (const way of ways) {
      const part = page.locator('#player-view-panel-words [data-chant-control="words-view"] [role="radio"]').nth(way.i);
      if (!(await part.count())) break;
      await part.tap();
      await sleep(900);
      const now = await screen(page);
      check(now.parts[way.i]?.on && way.shows.test(now.words), `${now.parts[way.i]?.name}: the words change at once, where the recording is (${way.label})`, `after ${way.name} the switch is ${JSON.stringify(now.parts)} and the words read "${now.words.slice(0, 140)}"`);
      const ok = printMockCheck(await checkMock(page, "[data-now-playing]", WORN), `the player's Words screen, ${way.name} (390, ${locale})`);
      if (!ok) faults += 1;
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `player-words-${way.i + 1}-${way.name}-${locale}.png`) });
    }
    // The chant's own page keeps the same choice: one setting, the two always agree.
    const kept = await page.evaluate(() => localStorage.getItem("purify:chant.words"));
    check(/"view":"both"/.test(kept ?? ""), "the choice is kept, the same one the chant's page reads", `the kept choice is ${kept}`);
    if (errors.length) check(false, "", `page errors: ${errors.slice(0, 3).join(" | ")}`);
  } catch (e) {
    check(false, "", `the walk stopped: ${e.message}`);
  } finally {
    await browser.close();
  }
}
/** The lines' light: how many stand lit, near and far, under `root`. */
const light = (page, root) =>
  page.evaluate((root) => {
    const states = [...document.querySelectorAll(`${root} li[data-sung]`)].map((li) => li.getAttribute("data-sung"));
    const stacked = document.querySelectorAll(`${root} [data-sung-main][data-sung-stacked]`).length;
    return { lit: states.includes("lit"), back: states.some((s) => s === "near" || s === "far"), stacked, pairs: document.querySelectorAll(`${root} [data-sung-sound]`).length };
  }, root);

// A chant's own page, each word over its sound, a line sung and the rest stepped back: the sound
// stands at its word's strength (it stood at 72% of it, under the floor once its line stepped back).
{
  console.log("\n  Agni Parthene's own page, Both, paused while a line is sung (390 by 844, real touch, en)");
  const { browser, ctx, page } = await openPhone({ scale: SHOTS ? 2 : 1 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  try {
    await ctx.route("https://purifyapp.net/audio/chants/live.json", (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ v: 1, live: LIVE, pulled: [] }) }));
    await ctx.route("https://audio.purifyapp.net/**/*.mp3", (r) => r.fulfill({ status: 200, contentType: "audio/mpeg", body: bell }));
    await go(page, "/chants/agni-parthene/", { timeout: 60000 });
    await sleep(1500);
    await playFromDock(page);
    await page.locator('[data-chant-control="words-view"] [role="radio"]').nth(2).tap();
    await sleep(3500);
    // Paused as a reader pauses it, in the dock: the line being sung stays lit where it stopped.
    await page.locator('[data-chant-control="dock"] button.bg-paper').first().tap();
    await sleep(1200);
    const now = await light(page, '[data-sung-look="page"]');
    check(now.lit && now.back && now.pairs > 0, `a line lit, the rest stepped back, each word over its sound (${now.pairs} sounds)`, `the page's lines stand ${JSON.stringify(now)}`);
    const ok = printMockCheck(await checkMock(page, '[data-sung-look="page"]', WORN), "the chant's page, Both, a line sung (390, en)");
    if (!ok) faults += 1;
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, "page-words-both-en.png") });
    if (errors.length) check(false, "", `page errors: ${errors.slice(0, 3).join(" | ")}`);
  } catch (e) {
    check(false, "", `the walk stopped: ${e.message}`);
  } finally {
    await browser.close();
  }
}

// A version whose lines have no English (the Prayer Rope Anthem's Arabic), in Both: each word over its
// sound in the large line itself, which Now Playing steps back by the steps that hold the small sound.
{
  console.log("\n  The Prayer Rope Anthem's Arabic, Both, in the player (390 by 844, real touch, ar)");
  const set = { "CapacitorStorage.purify_locale": "ar", "purify:chant.words": JSON.stringify({ view: "both", en: true }) };
  const { browser, ctx, page } = await openPhone({ scale: SHOTS ? 2 : 1, set });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  try {
    await ctx.route("https://purifyapp.net/audio/chants/live.json", (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ v: 1, live: LIVE, pulled: [] }) }));
    await ctx.route("https://audio.purifyapp.net/**/*.mp3", (r) => r.fulfill({ status: 200, contentType: "audio/mpeg", body: bell }));
    await go(page, "/chants/prayer-rope-anthem/", { timeout: 60000 });
    await sleep(1500);
    await playFromDock(page);
    await openWords(page);
    await pause(page);
    const now = await light(page, "[data-now-playing]");
    check(now.lit && now.back && now.stacked > 0, `a line lit, the rest stepped back, each word over its sound in the large line (${now.stacked} lines)`, `the player's lines stand ${JSON.stringify(now)}`);
    const ok = printMockCheck(await checkMock(page, "[data-now-playing]", WORN), "the player's Words screen, Both, no English (390, ar)");
    if (!ok) faults += 1;
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, "player-words-stacked-ar.png") });
    if (errors.length) check(false, "", `page errors: ${errors.slice(0, 3).join(" | ")}`);
  } catch (e) {
    check(false, "", `the walk stopped: ${e.message}`);
  } finally {
    await browser.close();
  }
}

// The player's own next: the words of a version the player steps to are its page's, switch and all.
{
  console.log("\n  Psalm 135, the player's own next (390 by 844, real touch, en)");
  const { browser, ctx, page } = await openPhone({ scale: 1 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  try {
    await ctx.route("https://purifyapp.net/audio/chants/live.json", (r) => r.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ v: 1, live: LIVE, pulled: [] }) }));
    await ctx.route("https://audio.purifyapp.net/**/*.mp3", (r) => r.fulfill({ status: 200, contentType: "audio/mpeg", body: bell }));
    await go(page, "/chants/psalm-135/", { timeout: 60000 });
    await sleep(1500);
    await playFromDock(page);
    await openWords(page);
    const playing = () => page.evaluate(() => document.querySelector("audio")?.currentSrc ?? document.querySelector("[data-now-playing]")?.innerText.slice(0, 80));
    const english = await screen(page);
    check(english.up && english.parts.length === 0, "in English, whose sound is the words themselves, the Words screen has no switch", `in English the Words screen shows ${JSON.stringify(english.parts)} (player up: ${english.up})`);
    const next = page.locator("[data-now-playing] [data-transport] > :last-child");
    const step = async () => {
      await next.tap();
      for (let i = 0; i < 20; i++) {
        await sleep(300);
        if ((await screen(page)).words.length > 40) break;
      }
      await sleep(1200);
    };
    await step();
    const greek = await screen(page);
    check(greek.parts.length === 3 && /Ἐξομολογεῖσθε|Κυρίῳ/.test(greek.words) && /Give thanks|the Lord/i.test(greek.words), `stepped to the Greek, the switch is there and the English with the words: ${greek.parts.map((p) => p.name).join(" | ")}`, `after next the switch is ${JSON.stringify(greek.parts)}, playing ${await playing()}, and the words read "${greek.words.slice(0, 160)}"`);
    const sound = page.locator('#player-view-panel-words [data-chant-control="words-view"] [role="radio"]').nth(1);
    if (await sound.count()) {
      await sound.tap();
      await sleep(900);
      const shown = await screen(page);
      check(shown.parts[1]?.on && /Exomologeisthe|Kyrio/i.test(shown.words), "and its Transliteration turns the Greek words to their sound at once", `after Transliteration the words read "${shown.words.slice(0, 160)}"`);
      // Back as sung, for the next reader of this walk.
      await page.locator('#player-view-panel-words [data-chant-control="words-view"] [role="radio"]').nth(0).tap();
      await sleep(600);
    }
    await step();
    const serbian = await screen(page);
    check(serbian.parts.length === 0 && serbian.words.length > 40, "stepped on to the Serbian, whose sound is not written out, the words show and no switch stands over them", `after the second next the switch is ${JSON.stringify(serbian.parts)}, playing ${await playing()}, and the words read "${serbian.words.slice(0, 160)}"`);
    if (errors.length) check(false, "", `page errors: ${errors.slice(0, 3).join(" | ")}`);
  } catch (e) {
    check(false, "", `the walk stopped: ${e.message}`);
  } finally {
    await browser.close();
  }
}

console.log(`\nthe player's words switch: ${faults ? `${faults} faults` : "every check passes"}`);
process.exit(faults ? 1 : 0);
