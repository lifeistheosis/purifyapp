#!/usr/bin/env node
// The drawing, used: every control of the leaderboard tapped with a finger at 390, each judged by what it did.
// Run it as draw.mjs says, with the drawing applied:  node docs/plans/v2.1/leaderboard/walk.mjs [names] [http://localhost:3123]

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

import { answer, LANGUAGES, MONDAY, NOW } from "./sample.mjs";
import { answer as frame } from "../traffic-phone/sample.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(path.join(HERE, "../../../../package.json"))("playwright");
const args = process.argv.slice(2);
const BASE = args.find((a) => a.startsWith("http")) ?? "http://localhost:3123";
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let bad = 0;
const say = (what, good, seen = "") => {
  if (!good) bad += 1;
  console.log(`  ${good ? "ok " : "NO "} ${what}${good || seen === "" ? "" : `: saw ${JSON.stringify(seen).slice(0, 300)}`}`);
};

/** One visit. What he changes in it stays for its own reads; `visit.state` can turn while the page is open. */
async function open({ width = 390, height = 844, state = "" } = {}) {
  const phone = width < 1024;
  const visit = { state, acts: [], posts: [] };
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, colorScheme: "dark", locale: "en-US", timezoneId: "America/New_York" });
  await ctx.route("**/api/**", (route) => {
    const r = route.request();
    const body = r.method() === "POST" ? r.postDataJSON() : null;
    if (body && r.url().includes("/leaderboard")) visit.posts.push(body);
    const a = answer(r.url(), { state: visit.state, body, acts: visit.acts }) ?? frame(r.url());
    return a ? route.fulfill({ status: a.status, contentType: "application/json", body: JSON.stringify(a.body) }) : route.fulfill({ status: 403, contentType: "application/json", body: '{"error":"Forbidden"}' });
  });
  ctx.setDefaultTimeout(4_000);
  const page = await ctx.newPage();
  page.visit = visit;
  page.faults = [];
  page.on("pageerror", (e) => page.faults.push(String(e).slice(0, 200)));
  await page.clock.install({ time: state === "monday" ? MONDAY : NOW });
  await page.goto(`${BASE}/admin/shell-preview`, { waitUntil: "load", timeout: 60_000 });
  await page.waitForSelector("[data-adm-view]", { timeout: 30_000 });
  await page.evaluate(() => { location.hash = "tab=owner-leaderboard"; });
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.waitForTimeout(1500);
  return page;
}
const P = "[data-leaderboard]";
/** A finger on it, or the mouse on a computer. */
const press = async (l, wait = 500) => {
  await l.scrollIntoViewIfNeeded();
  if (l.page().viewportSize().width < 1024) await l.tap();
  else await l.click();
  await l.page().waitForTimeout(wait);
};
const button = (page, name) => page.locator(P).getByRole("button", { name, exact: typeof name === "string" }).first();
const shown = (page, t) => page.getByText(t, { exact: typeof t === "string" }).first().isVisible().catch(() => false);
const opened = (page) => page.locator(`${P} section li button[aria-expanded="true"]`).allInnerTexts().then((l) => l.map((t) => t.split("\n").filter((x) => !/^\d+$/.test(x))[1] ?? t));
const count = (page) => page.locator(`${P} section`).first().getByText(/^\d+ Orthodox apps$/).innerText();
const PURIFY = /^\d+\w\w Purify/;

const WALKS = {
  async board() {
    const p = await open();
    const rows = () => p.locator(`${P} section[aria-label="The board"] li`).count();
    say("it opens on the iPhone, with ours open and its line under it", (await count(p)) === "84 Orthodox apps" && (await button(p, PURIFY).getAttribute("aria-expanded")) === "true" && (await p.getByRole("slider", { name: /^Purify, its place/ }).count()) === 1, [await count(p), await opened(p)]);
    const few = await rows();
    await press(button(p, /^2nd to 19th/));
    say("the fold over us opens to its eighteen", (await rows()) === few + 18, [few, await rows()]);
    await press(button(p, /^2nd to 19th/));
    say("and closes", (await rows()) === few, [few, await rows()]);
    await press(button(p, /^1st App A/));
    say("another app opens, and ours closes: one at a time", (await button(p, /^1st App A/).getAttribute("aria-expanded")) === "true" && (await button(p, PURIFY).getAttribute("aria-expanded")) === "false" && (await shown(p, "Average place")));
    await press(button(p, /^1st App A/));
    say("a second tap closes it", (await button(p, /^1st App A/).getAttribute("aria-expanded")) === "false" && !(await shown(p, "Average place")));
    await press(button(p, PURIFY));
    say("ours opens again by its row", (await button(p, PURIFY).getAttribute("aria-expanded")) === "true");
    for (const [name, n] of [["Android", "62 Orthodox apps"], ["Together", "92 Orthodox apps"], ["iPhone", "84 Orthodox apps"]]) {
      await press(button(p, name));
      say(`${name} shows its own board, ours open in it`, (await count(p)) === n && (await button(p, PURIFY).getAttribute("aria-expanded")) === "true", [await count(p), await opened(p)]);
    }
    const over = p.getByRole("combobox", { name: "Moves over" });
    await press(over);
    say("the menu offers a day, a week and a month", (await p.getByRole("option").allInnerTexts()).join() === "In a day,In a week,In a month", await p.getByRole("option").allInnerTexts());
    if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/menu.png` });
    await press(p.getByRole("option", { name: "In a month" }));
    say("a month shows how far we came in it", /Up 5/.test(await button(p, PURIFY).innerText()), await button(p, PURIFY).innerText());
    await press(button(p, "Android"));
    await press(over);
    say("Android offers no day: it is read once a week", (await p.getByRole("option").allInnerTexts()).join() === "In a week,In a month", await p.getByRole("option").allInnerTexts());
    await p.keyboard.press("Escape");
    return p;
  },

  async line() {
    const p = await open();
    const line = p.getByRole("slider", { name: /^Purify, its place/ });
    const s = await line.boundingBox();
    await p.touchscreen.tap(s.x + s.width * 0.5, s.y + s.height * 0.5);
    await p.waitForTimeout(300);
    const said = await line.getAttribute("aria-valuetext");
    say("a finger on the line says its day and place", /^Dec 11, \d+\w\w$/.test(said ?? "") && (await shown(p, /^Dec 11 · \d+\w\w$/)), said);
    if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/line.png` });
    await line.focus();
    await p.keyboard.press("ArrowRight");
    say("the arrow keys go day by day", (await line.getAttribute("aria-valuetext"))?.startsWith("Dec 12"), await line.getAttribute("aria-valuetext"));
    await p.keyboard.press("Home");
    say("Home goes to its first day", (await line.getAttribute("aria-valuetext"))?.startsWith("Nov 26"), await line.getAttribute("aria-valuetext"));
    await p.keyboard.press("Escape");
    say("Escape puts the words away", !(await shown(p, /^\w+ \d+ · \d+\w\w$/)));
    await press(button(p, /^1st App A/));
    const two = p.getByRole("slider", { name: /^App A, its place/ });
    await two.scrollIntoViewIfNeeded();
    const t = await two.boundingBox();
    await p.touchscreen.tap(t.x + t.width - 2, t.y + 40);
    await p.waitForTimeout(300);
    const both = await two.getAttribute("aria-valuetext");
    say("beside another app it says both, and stays on the screen", /App A \d+\w\w, Purify \d+\w\w/.test(both ?? ""), both);
    return p;
  },

  // Two names as long as the stores allow, on the narrowest phone: what the line says stays on the screen, wherever the finger is.
  async long() {
    const p = await open({ width: 360, height: 780, state: "long" });
    await press(button(p, /^1st /));
    const line = p.getByRole("slider", { name: /, its place day by day$/ });
    await line.scrollIntoViewIfNeeded();
    const s = await line.boundingBox();
    const out = [];
    for (const k of [0, 0.2, 0.26, 0.5, 0.74, 0.8, 1]) {
      await p.touchscreen.tap(s.x + Math.min(s.width - 1, Math.max(1, s.width * k)), s.y + 40);
      await p.waitForTimeout(200);
      const w = await line.locator("span.w-max").boundingBox();
      if (!w || w.x < 0 || w.x + w.width > 360) out.push([k, w]);
      if (process.env.SHOTS && k === 0.5) await p.screenshot({ path: `${process.env.SHOTS}/long.png` });
    }
    say("the line's words stay on a narrow screen with two long names", out.length === 0, out);
    return p;
  },

  async off() {
    const p = await open();
    await press(button(p, /^1st App A/));
    await press(button(p, "Take it off the board"));
    say("taking an app off asks once, by its name", await shown(p, "Take App A off the board? You can put it back."));
    await press(button(p, "Keep it"));
    say("Keep it changes nothing", (await count(p)) === "84 Orthodox apps" && !p.visit.posts.length, p.visit.posts);
    await press(button(p, "Take it off the board"));
    await press(button(p, "Take it off"), 900);
    say("taken off, it leaves its place and says so there", (await shown(p, "App A is off the board.")) && (await count(p)) === "83 Orthodox apps" && !(await button(p, /App A,?\s/).isVisible().catch(() => false)), [await count(p), p.visit.posts]);
    say("we stand one higher, since it stood before us", await button(p, /^20th Purify/).isVisible());
    await press(button(p, "Put it back"), 900);
    say("and Put it back brings it back", (await count(p)) === "84 Orthodox apps" && (await button(p, /^1st App A/).isVisible()) && !(await shown(p, "App A is off the board.")), [await count(p), p.visit.posts]);
    return p;
  },

  async places() {
    const p = await open();
    await press(button(p, /^orthodox saints/));
    say("a word opens to its countries, Google Play and Google", (await shown(p, /^Google Play/)) && (await shown(p, /^Google's web search/)) && (await button(p, /^orthodox saints/).getAttribute("aria-expanded")) === "true");
    await press(button(p, /^20 more/));
    say("the other words, one tap away, those with no place last", (await button(p, /^calendar ortodox/).isVisible()) && (await button(p, /^acatiste/).innerText()).includes("not found"));
    await press(button(p, "By country"));
    say("by country", (await button(p, /^United States/).isVisible()) && (await button(p, /^5 more/).isVisible()) && !(await shown(p, /^Google Play/)));
    await press(button(p, /^Canada/));
    say("a country opens to its words", (await button(p, /^Canada/).getAttribute("aria-expanded")) === "true" && (await shown(p, "Not in the first 50")));
    return p;
  },

  async monday() {
    const p = await open({ state: "monday" });
    const row = button(p, /^Monday's round/);
    say("on its Monday the round stands first, and nowhere else", (await row.isVisible()) && (await p.locator(P).getByText("Android and Google").count()) === 0);
    await press(row);
    const links = await p.locator(`${P} a[href^="https://play.google.com/store/search"]`).evaluateAll((l) => l.map((a) => [new URL(a.href).searchParams.get("q"), a.target, a.rel, new URL(a.href).searchParams.get("gl")]));
    say("ten links, one for each word, each in a page of its own", links.map((l) => l[0]).join() === LANGUAGES[0].words.join() && links.every((l) => l[1] === "_blank" && l[2].includes("noopener") && l[3] === "US"), links);
    say("and the way to Google's own report", (await p.locator(`${P} a[href^="https://search.google.com/search-console"]`).count()) === 1);
    const field = p.getByLabel("The chat's line");
    await field.fill("hello");
    say("words that are not the line save nothing", (await shown(p, "That is not the chat's line. Nothing is saved.")) && (await button(p, "Save Monday's places").count()) === 0);
    const line = { day: "2026-12-28", play: Object.fromEntries(LANGUAGES[0].words.map((w) => [w, Array.from({ length: 12 }, (_, i) => `org.example.app${i}`)])), google: { orthodox: 9.4 } };
    await field.fill(JSON.stringify(line));
    say("the line is read back in words first", await shown(p, "December 28: 10 searches on Google Play, 1 on Google"));
    await press(button(p, "Save Monday's places"), 900);
    say("saved, it says so and the row says when the next is", (await shown(p, "Saved. Android and Together are up to date.")) && (await row.innerText()).includes("Done. The next is January 4."), [await row.innerText(), p.visit.posts.length]);
    await press(button(p, "Android"));
    say("Android is read today", await shown(p, /^By their average place in 10 searches, read at /));
    return p;
  },

  async round() {
    const p = await open();
    say("on another day the round waits under How it is read", (await button(p, /^Monday's round/).count()) === 0 && (await button(p, /^Android and Google/).innerText()).includes("The next is December 28."));
    await press(button(p, /^Android and Google/));
    say("and opens there", await shown(p, "1. Open each word, and take a picture of it"));
    await press(button(p, /^Words and countries/));
    say("one at a time", !(await shown(p, "1. Open each word, and take a picture of it")) && (await shown(p, "English")));
    return p;
  },

  async words() {
    const p = await open();
    await press(button(p, /^Words and countries/));
    say("each language's words are read, not boxed", (await p.locator(`${P} textarea`).count()) === 0 && (await shown(p, "Romania 10%")));
    await press(button(p, "Change the Romanian words"));
    const field = p.locator(`${P} textarea`);
    say("a tap makes them a field, with nothing to save yet", (await field.count()) === 1 && (await button(p, "Save the words").count()) === 0 && (await field.evaluate((e) => e === document.activeElement)));
    await field.fill("orthodox\ncalendar ortodox\nAcatiste \nacatiste\nbiblia ortodoxa");
    await press(button(p, "Save the words"), 900);
    say("saved once each, in small letters", JSON.stringify(p.visit.posts.at(-1)) === JSON.stringify({ act: "words", language: "ro", words: ["orthodox", "calendar ortodox", "acatiste", "biblia ortodoxa"] }), p.visit.posts);
    say("and read again as words", (await p.locator(`${P} textarea`).count()) === 0 && (await shown(p, "orthodox, calendar ortodox, acatiste, biblia ortodoxa")));
    await press(button(p, "Change the Greek words"));
    await press(button(p, "Cancel"));
    say("Cancel puts the field away", (await p.locator(`${P} textarea`).count()) === 0 && p.visit.posts.length === 1);
    return p;
  },

  async apps() {
    const p = await open();
    await press(button(p, /^Apps/));
    const off = p.getByRole("button", { name: "Put it back" });
    const before = await off.count();
    await press(off.first(), 900);
    say("an app he took off comes back", (await off.count()) === before - 1 && (await count(p)) === "85 Orthodox apps", [before, await off.count(), await count(p)]);
    const field = p.getByLabel(/^Add an app/);
    await field.fill("https://example.com/app");
    say("a link to no store is said, with no button", (await shown(p, "That is not an app's link in either store.")) && (await button(p, "Add it to the board").count()) === 0);
    await field.fill("https://play.google.com/store/apps/details?hl=en&id=org.example.prayers");
    say("a store's link is known", await shown(p, "On Google Play"));
    await press(button(p, "Add it to the board"), 900);
    say("added, it says when it will stand there", (await shown(p, "Added. It stands on the board once a search finds it.")) && (await field.inputValue()) === "", p.visit.posts);
    return p;
  },

  async unread() {
    const p = await open({ state: "unread" });
    say("not read, it says so and shows no figure", (await shown(p, "The leaderboard could not be read.")) && (await p.locator(P).count()) === 0);
    p.visit.state = "";
    await press(p.getByRole("button", { name: "Try again" }), 900);
    say("Try again reads it", (await count(p)) === "84 Orthodox apps");
    return p;
  },

  // The eye: every name of another app, every place and every figure blurs. What finds the way stays.
  async eye() {
    const p = await open();
    await press(button(p, /^1st App A/));
    const sharp = () => p.evaluate(() => {
      const w = document.createTreeWalker(document.querySelector("[data-adm-view]"), NodeFilter.SHOW_TEXT);
      const out = [];
      while (w.nextNode()) {
        const text = w.currentNode.textContent.trim();
        const el = w.currentNode.parentElement;
        if (!text || !el.getClientRects().length || el.closest(".sr-only")) continue;
        let hidden = false;
        for (let e = el; e; e = e.parentElement) hidden ||= /blur/.test(getComputedStyle(e).filter);
        if (!hidden) out.push(text);
      }
      return out;
    });
    // How many Orthodox apps there are stands in a heading, which the eye leaves alone: it is the stores' own.
    const told = (all) => all.filter((t) => /\d|App [A-Z]|Up |Down /.test(t) && !/^\d+ Orthodox apps$/.test(t));
    say("with the eye off they are read", told(await sharp()).length > 30, told(await sharp()).length);
    await press(p.getByRole("button", { name: "Blur the screen" }));
    say("a tap on the eye hides them", told(await sharp()).length === 0, told(await sharp()));
    if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/eye.png` });
    await press(p.getByRole("button", { name: "Unblur the screen" }));
    say("a second tap brings them back", told(await sharp()).length > 30);
    return p;
  },

  async computer() {
    const p = await open({ width: 1440, height: 900 });
    const side = p.locator(`${P} aside`);
    const beside = () => side.innerText().then((t) => t.replace(/\s+/g, " "));
    say("ours stands beside the board", (await beside()).startsWith("Purify Its place, day by day 26th"), await beside());
    await press(button(p, /^1st App A/));
    say("another app takes its place there, and nothing opens in the list", (await beside()).startsWith("App A Its place, day by day App A Purify 3rd") && (await p.getByText("Average place", { exact: true }).filter({ visible: true }).count()) === 1, await beside());
    await press(side.getByRole("button", { name: "Take it off the board" }));
    await press(side.getByRole("button", { name: "Take it off", exact: true }), 900);
    say("it can be taken off from there", (await count(p)) === "83 Orthodox apps" && (await beside()).startsWith("Purify Its place, day by day 25th"), [await count(p), await beside()]);
    say("Strategy's two views stand in the rail", (await p.locator(".adm-rail-views").innerText()).split("\n").filter(Boolean).join() === "Overview,Leaderboard", await p.locator(".adm-rail-views").innerText());
    return p;
  },
};

const only = args.filter((a) => !a.startsWith("http"));
const queue = Object.keys(WALKS).filter((k) => !only.length || only.includes(k));
await Promise.all([0, 1, 2].map(async () => {
  while (queue.length) {
    const name = queue.shift();
    try {
      const page = await WALKS[name]();
      const wide = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      say(`${name}: nothing threw, nothing slides sideways`, !page.faults.length && wide[0] <= wide[1], [page.faults, wide]);
      await page.context().close();
    } catch (e) {
      say(`${name} was walked`, false, String(e).slice(0, 500));
    }
  }
}));
await browser.close();
console.log(bad ? `\n${bad} did not do their work.` : "\nEvery control did its work.");
process.exit(bad ? 1 : 0);
