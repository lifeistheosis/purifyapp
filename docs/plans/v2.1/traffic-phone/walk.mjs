#!/usr/bin/env node
// The drawing, used: every control of the new Traffic tapped with a finger at 390, each judged by what it did.
// Run it as draw.mjs says, with the drawing applied:  node docs/plans/v2.1/traffic-phone/walk.mjs [http://localhost:3123]

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

import { answer, NOW } from "./sample.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = createRequire(path.join(HERE, "../../../../package.json"))("playwright");
const BASE = process.argv.slice(2).find((a) => a.startsWith("http")) ?? "http://localhost:3123";
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let bad = 0;
const say = (what, good, seen = "") => {
  if (!good) bad += 1;
  console.log(`  ${good ? "ok " : "NO "} ${what}${good || seen === "" ? "" : `: saw ${JSON.stringify(seen).slice(0, 260)}`}`);
};

async function open(tab = "traffic", { width = 390, height = 844 } = {}) {
  const phone = width < 1024;
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone, colorScheme: "dark", locale: "en-US", reducedMotion: "reduce", acceptDownloads: true });
  await ctx.route("**/api/**", (route) => {
    const a = answer(route.request().url(), {});
    return a ? route.fulfill({ status: a.status, contentType: "application/json", body: JSON.stringify(a.body) }) : route.fulfill({ status: 403, contentType: "application/json", body: '{"error":"Forbidden"}' });
  });
  ctx.setDefaultTimeout(3_000);
  const page = await ctx.newPage();
  page.faults = [];
  page.on("pageerror", (e) => page.faults.push(String(e).slice(0, 200)));
  // The clock starts at the sample's own time and runs: the map tells a double tap by it.
  await page.clock.install({ time: NOW });
  await page.goto(`${BASE}/admin/shell-preview`, { waitUntil: "load", timeout: 60_000 });
  await page.waitForSelector("[data-adm-view]", { timeout: 30_000 });
  await page.evaluate((t) => { location.hash = `tab=${t}`; }, tab);
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.waitForTimeout(1300);
  return page;
}
const text = (page, sel) => page.locator(sel).first().innerText().catch(() => "");
const view = (page) => page.locator('[data-phone-views] [aria-current="page"]').innerText().catch(() => "none");
const shown = (page, t) => page.getByText(t, { exact: true }).first().isVisible().catch(() => false);
const tap = async (page, role, name, wait = 350, which = "first") => {
  await page.getByRole(role, { name, exact: typeof name === "string" })[which]().tap();
  await page.waitForTimeout(wait);
};
const box = (page) => page.locator("svg.adm-map").getAttribute("viewBox");
/** Reads until it is as wanted, or two seconds have passed: a busy machine draws late, and late is not never. */
const until = async (read, good) => {
  for (let i = 0; i < 20; i += 1) {
    const v = await read();
    if (good(v)) return v;
    await new Promise((r) => setTimeout(r, 100));
  }
  return read();
};

const WALKS = {
  async frame() {
    const p = await open();
    say("the bar says the page's name", (await text(p, ".adm-topbar h1")) === "Traffic", await text(p, ".adm-topbar h1"));
    say("four names, none cut", (await p.locator("[data-phone-views] button").allInnerTexts()).join() === "Now,Where from,New readers,In use", await p.locator("[data-phone-views] button").allInnerTexts());
    for (const [name, sees] of [["Where from", "How they found us"], ["New readers", "Who is coming"], ["In use", "Where readers leave"], ["Now", "Who is here"]]) {
      await tap(p, "button", name, 900);
      say(`${name} opens`, (await view(p)) === name && (await shown(p, sees)), [await view(p), sees]);
    }
    await p.evaluate(() => window.scrollTo(0, 700));
    await p.waitForTimeout(300);
    const bar = await p.locator(".adm-topbar").evaluate((e) => ({ top: e.getBoundingClientRect().top, ground: getComputedStyle(e).backgroundColor }));
    say("the bar stays at the top, on a ground of its own once something is under it", bar.top === 0 && !/, 0\)$/.test(bar.ground), bar);
    await tap(p, "button", "Search the admin");
    say("the search takes the bar, the caret in it", await p.evaluate(() => document.activeElement?.getAttribute("aria-label") === "Search sections"));
    await p.keyboard.type("orders");
    await p.waitForTimeout(250);
    const found = await p.locator('[role="option"]').allInnerTexts();
    say("it finds a page by name", found.length > 0 && /orders/i.test(found[0]), found);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(250);
    say("Escape closes it", await p.getByRole("button", { name: "Search the admin" }).isVisible());
    await tap(p, "button", "Search the admin");
    await p.keyboard.type("zzz");
    await p.waitForTimeout(250);
    say("a name no page has is said", await shown(p, "No page by that name."));
    await tap(p, "button", "Close the search");
    await tap(p, "button", "Search the admin");
    await p.keyboard.type("sources");
    await p.waitForTimeout(250);
    const named = await p.locator('[role="option"]').first().innerText();
    say("the search says the phone's own name, and is still found by the rail's", named.startsWith("Traffic: Where from"), named);
    await p.locator('[role="option"]').first().tap();
    await p.waitForTimeout(900);
    say("a found page opens and the bar comes back", (await view(p)) === "Where from" && (await text(p, ".adm-topbar h1")) === "Traffic", await view(p));
    await tap(p, "button", /^Activity/, 500);
    say("the bell opens", (await p.getByRole("button", { name: /^Activity/ }).first().getAttribute("aria-expanded")) === "true", await p.getByRole("button", { name: /^Activity/ }).first().getAttribute("aria-expanded"));
    return p;
  },

  async map() {
    const p = await open();
    const first = await box(p);
    say("the map opens from Alaska to New Zealand", first.startsWith("152.00 0.00 810.00"), first);
    const frame = await p.locator("svg.adm-map").boundingBox();
    say("it reaches both sides of the screen", Math.abs(frame.x) < 1 && Math.abs(frame.width - 390) < 1, frame);
    const here = await p.evaluate(() => [...document.querySelectorAll('button[aria-label^="A reader in"]')].map((b) => ({ name: b.getAttribute("aria-label"), x: b.getBoundingClientRect().x + b.offsetWidth / 2, y: b.getBoundingClientRect().y + b.offsetHeight / 2 })));
    const LANDS = { Kenya: "Kenya", Germany: "Germany", Australia: "Australia", Canada: "Canada", Greece: "Greece", Romania: "Romania", Serbia: "Serbia", "United States": "United States", "United Kingdom": "United Kingdom", England: "United Kingdom" };
    let right = 0;
    const wrong = [];
    for (const r of here) {
      await p.touchscreen.tap(r.x, r.y);
      await p.waitForTimeout(260);
      const sheet = await p.locator('[role="dialog"], [data-map-sheet]').first().getAttribute("aria-label").catch(() => null) ?? (await p.getByRole("button", { name: "Close", exact: true }).count() ? "open" : "none");
      const land = Object.keys(LANDS).find((k) => r.name.includes(k));
      const head = await p.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => getComputedStyle(e).position === "fixed" && /Here now/.test(e.textContent ?? "")).map((e) => e.innerText).at(-1) ?? "");
      if (land && head.includes(LANDS[land])) right += 1;
      else wrong.push([r.name, sheet, head.slice(0, 40)]);
      await p.keyboard.press("Escape");
      await p.waitForTimeout(120);
      const close = p.getByRole("button", { name: /^Close/ }).last();
      if (await close.isVisible().catch(() => false)) await close.tap().catch(() => {});
      await p.waitForTimeout(160);
    }
    say(`each of the ${here.length} points opens its own country, which names who is there`, here.length > 5 && right === here.length, wrong);
    // A finger sideways brings the Pacific.
    const cdp = await p.context().newCDPSession(p);
    const y = frame.y + frame.height * 0.8;
    const finger = (type, x) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y }] });
    await finger("touchStart", 120);
    for (let x = 130; x <= 330; x += 20) await finger("touchMove", x);
    // The finger rests before it lifts: after a flick the browser spends the next tap on stopping it, on any page.
    await p.waitForTimeout(250);
    await finger("touchEnd", 330);
    await p.waitForTimeout(300);
    const slid = await until(() => box(p), (v) => Number(v.split(" ")[0]) < 60);
    say("a finger sideways moves the map", Number(slid.split(" ")[0]) < 60, slid);
    await tap(p, "button", "Zoom in");
    const closer = await until(() => box(p), (v) => Number(v.split(" ")[2]) < 800);
    say("Zoom in brings it closer", Number(closer.split(" ")[2]) < 800, closer);
    await p.getByRole("button", { name: /whole|all of it|reset/i }).last().tap();
    const back = await until(() => box(p), (v) => v === first);
    say("one tap brings it back", back === first, back);
    const lit = () => p.locator("svg.adm-map").getAttribute("aria-label");
    const today = await lit();
    await tap(p, "button", "30 days", 700);
    const month = await lit();
    say("30 days counts and shades the map again", month !== today && /30 days/.test(month ?? ""), [today, month]);
    return p;
  },

  async country() {
    const p = await open();
    const c = await p.getByRole("button", { name: /A reader in Chicago/ }).boundingBox();
    await p.touchscreen.tap(c.x + c.width / 2, c.y + c.height / 2);
    await p.waitForTimeout(400);
    say("the sheet names three of them and counts the rest", (await shown(p, "Here now")) && (await p.getByText(/^and \d+ more under Who is here$/).count()) === 1);
    await p.getByRole("button", { name: /^Los Angeles/ }).last().tap();
    await p.waitForTimeout(700);
    say("a name in it opens that reader's card", (await p.getByRole("dialog", { name: /A reader in Los Angeles/ }).count()) === 1);
    await tap(p, "button", "Close the reader", 500, "last");
    say("and the card closes", (await p.getByRole("dialog").count()) === 0);
    await p.touchscreen.tap(c.x + c.width / 2, c.y + c.height / 2);
    await p.waitForTimeout(400);
    await tap(p, "button", /Open its regions/, 1000, "last");
    say("its regions open on the map and in a list", (await p.getByRole("button", { name: "World", exact: true }).count()) === 1 && (await p.getByRole("button", { name: /California/ }).count()) > 0);
    await p.getByRole("button", { name: /California/ }).last().tap();
    await p.waitForTimeout(400);
    say("a region opens its own sheet", (await p.getByText(/California/).count()) > 1);
    await p.keyboard.press("Escape");
    const close = p.getByRole("button", { name: /^Close/ }).last();
    if (await close.isVisible().catch(() => false)) await close.tap();
    await tap(p, "button", "World", 600);
    say("World goes back", (await box(p)).startsWith("152.00"), await box(p));
    return p;
  },

  async readers() {
    const p = await open();
    const rows = p.locator("[data-live-readers] > li");
    say("the newest five stand", (await rows.count()) === 5, await rows.count());
    await tap(p, "button", "All 12");
    say("All 12 shows all", (await rows.count()) === 12, await rows.count());
    await tap(p, "button", "The first 5");
    say("The first 5 folds them", (await rows.count()) === 5, await rows.count());
    await rows.nth(1).getByRole("button").tap();
    await p.waitForTimeout(600);
    say("a row opens the reader's card", (await p.getByRole("dialog", { name: /Melbourne/ }).count()) === 1);
    await tap(p, "button", "Close the reader", 400, "last");
    say("and it closes", (await p.getByRole("dialog").count()) === 0);
    return p;
  },

  async days() {
    const p = await open();
    const on = async () => (await p.getByRole("checkbox").evaluateAll((l) => l.filter((e) => e.getAttribute("aria-checked") === "true").map((e) => e.textContent))).join();
    say("the chart opens on Visitors", (await on()) === "Visitors", await on());
    await tap(p, "checkbox", "Visitors");
    say("the last line cannot be put off", (await on()) === "Visitors", await on());
    await tap(p, "checkbox", "Page views");
    await tap(p, "checkbox", "Sign-ups");
    say("three lines at once", (await on()) === "Visitors,Page views,Sign-ups", await on());
    const slider = p.getByRole("slider", { name: "Pick a day" });
    await slider.scrollIntoViewIfNeeded();
    const s = await slider.boundingBox();
    await p.touchscreen.tap(s.x + s.width * 0.5, s.y + s.height * 0.5);
    await p.waitForTimeout(250);
    const said = await slider.getAttribute("aria-valuetext");
    say("a finger on a day says its three counts", /visitors?.*page views?.*sign-ups?/.test(said ?? ""), said);
    const max = () => slider.getAttribute("aria-valuemax");
    const was = await max();
    await p.getByRole("group", { name: "How far back" }).getByText("90 days", { exact: true }).tap();
    await p.waitForTimeout(700);
    say("90 days draws ninety", Number(await max()) > Number(was), [was, await max()]);
    await p.getByRole("group", { name: "How far back" }).getByText("All time", { exact: true }).tap();
    await p.waitForTimeout(700);
    say("All time draws", (await p.getByText(/All|in \d[\d,]* days/).count()) > 0);
    await p.getByRole("group", { name: "How far back" }).getByText("30 days", { exact: true }).tap();
    await p.waitForTimeout(500);
    await tap(p, "button", /Day by day/);
    say("Day by day opens in place", (await p.getByRole("button", { name: "Copy as Markdown", exact: true }).count()) > 0);
    await tap(p, "button", /Day by day/);
    say("and closes", (await p.getByRole("button", { name: "Copy as Markdown", exact: true }).count()) === 0);
    return p;
  },

  async from() {
    const p = await open("sources");
    const visits = () => p.getByText(/website visits\. The apps/).innerText();
    const week = await visits();
    await p.getByRole("group", { name: "Over what time" }).getByText("30 days", { exact: true }).tap();
    await p.waitForTimeout(700);
    say("30 days counts again", (await visits()) !== week, await visits());
    await p.getByRole("group", { name: "Over what time" }).getByText("All time", { exact: true }).tap();
    await p.waitForTimeout(700);
    say("on All time the countries say they are the last 30 days", await shown(p, "The last 30 days, the apps too."));
    await p.getByRole("group", { name: "Over what time" }).getByText("7 days", { exact: true }).tap();
    await p.waitForTimeout(700);
    const row = (name) => p.getByRole("button", { name }).first();
    await row(/United States/).tap();
    await p.waitForTimeout(300);
    say("a country opens in place", (await shown(p, "Top regions")) && (await shown(p, "Arrived from")) && (await shown(p, "Read on")));
    await row(/Canada/).tap();
    await p.waitForTimeout(300);
    say("one at a time", (await p.getByText("Top regions", { exact: true }).count()) === 1, await p.getByText("Top regions", { exact: true }).count());
    await tap(p, "button", /^All \d+ countries$/);
    say("all the countries, one tap away", (await p.getByRole("button", { name: "The first 6", exact: true }).count()) === 1);
    for (const [i, file] of [[0, "sources-7d.csv"], [1, "countries-7d.csv"]]) {
      const [got] = await Promise.all([p.waitForEvent("download", { timeout: 5_000 }), p.getByRole("button", { name: "Download CSV" }).nth(i).tap()]);
      const body = fs.readFileSync(await got.path(), "utf8").split("\n");
      say(`${file} saves, with its heads and its rows`, got.suggestedFilename() === file && body.length > 4, [got.suggestedFilename(), body[0]]);
    }
    for (const t of ["Languages", "Browsers", "Regions, anywhere"]) {
      await tap(p, "button", new RegExp(`^${t}`));
      say(`${t} opens`, (await p.getByRole("button", { name: new RegExp(`^${t}`) }).getAttribute("aria-expanded")) === "true");
    }
    return p;
  },

  async use() {
    const p = await open("screens");
    const word = async () => p.getByRole("group", { name: "What is in use" }).locator('[aria-pressed="true"], [aria-checked="true"], [aria-current]').innerText().catch(() => "");
    say("In use opens on Screens", (await word()) === "Screens" && (await shown(p, "Where readers leave")), await word());
    await p.getByRole("group", { name: "What is in use" }).getByText("Pages", { exact: true }).tap();
    await p.waitForTimeout(700);
    say("Pages", await shown(p, "Most-visited pages"));
    await p.getByRole("group", { name: "What is in use" }).getByText("Features", { exact: true }).tap();
    await p.waitForTimeout(700);
    say("Features", await shown(p, "Versions in use"));
    return p;
  },

  // Every address the rail, the bell and an old link use still opens the view that holds it.
  async links() {
    const p = await open();
    for (const [tab, name, sees] of [["traffic-map", "Now", "Who is here"], ["traffic-live", "Now", "Who is here"], ["sources", "Where from", "How they found us"], ["onboarding", "New readers", "Who is coming"], ["screens", "In use", "Where readers leave"], ["in-use", "In use", "Versions in use"], ["engagement", "In use", null]]) {
      await p.evaluate((t) => { location.hash = `tab=${t}`; }, tab);
      await p.waitForTimeout(1000);
      say(`#tab=${tab} opens ${name}`, (await view(p)) === name && (!sees || (await shown(p, sees))), [await view(p), sees]);
    }
    return p;
  },

  // The eye: every figure, place and count of the two new pages blurs. What finds the way stays: names, buttons, dates.
  async eye() {
    const p = await open();
    const sharp = () => p.evaluate(() => {
      const w = document.createTreeWalker(document.querySelector("[data-adm-view]"), NodeFilter.SHOW_TEXT);
      const out = [];
      while (w.nextNode()) {
        const text = w.currentNode.textContent.trim();
        const el = w.currentNode.parentElement;
        if (!text || !el.getClientRects().length) continue;
        let hidden = false;
        for (let e = el; e; e = e.parentElement) hidden ||= /blur/.test(getComputedStyle(e).filter);
        if (!hidden) out.push(text);
      }
      return out;
    });
    const WAY = /^(\d+ days|All \d+( countries)?|(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d+)$/;
    const told = (all) => all.filter((t) => (/\d/.test(t) && !WAY.test(t)) || /California|Victoria|United States|Germany/.test(t));
    const clear = told(await sharp());
    say("with the eye off the figures and places are read", clear.includes("12") && clear.includes("Los Angeles, California"), clear.slice(0, 6));
    await tap(p, "button", "Blur the screen");
    say("a tap on the eye hides every one on Now", told(await sharp()).length === 0, told(await sharp()));
    await tap(p, "button", "Where from", 900);
    say("and on Where from", told(await sharp()).length === 0, told(await sharp()));
    await tap(p, "button", "Now", 900);
    await tap(p, "button", "Unblur the screen");
    say("a second tap brings them back", told(await sharp()).length === clear.length, told(await sharp()).length);
    return p;
  },

  // One top bar (.claude/rules/design.md): the admin's is the app's own, measured beside it at one width.
  async appBar() {
    const p = await open();
    const measure = (page, sel) => page.locator(sel).first().evaluate((bar) => {
      const at = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y - bar.getBoundingClientRect().top, w: r.width, h: r.height }; };
      const name = bar.querySelector("h1");
      const s = getComputedStyle(name);
      const mark = (label) => at(bar.querySelector(`button[aria-label^="${label}"] svg`));
      const bell = [...bar.querySelectorAll("button")].at(-1).querySelector("svg");
      return { height: bar.getBoundingClientRect().height, name: [s.fontSize, s.fontWeight, s.letterSpacing].join(), nameY: at(name).y, search: mark("Search"), bell: at(bell) };
    });
    const mine = await measure(p, ".adm-topbar");
    const app = await p.context().newPage();
    await app.goto(`${BASE}/discover`, { waitUntil: "load", timeout: 60_000 });
    await app.evaluate(() => document.documentElement.classList.add("is-native"));
    await app.waitForTimeout(500);
    const theirs = await measure(app, "[data-tab-topbar]");
    await app.close();
    const near = (a, b, by = 0.6) => Math.abs(a - b) <= by;
    say("as tall as the app's bar", near(mine.height, theirs.height), [mine.height, theirs.height]);
    say("the page's name in the same letter, on the same line", mine.name === theirs.name && near(mine.nameY, theirs.nameY), [mine, theirs]);
    for (const m of ["search", "bell"]) say(`${m === "bell" ? "the bell" : "search"} at the same size and height, in the same place but for the admin's narrower margin`, near(mine[m].w, theirs[m].w) && near(mine[m].y, theirs[m].y) && near(mine[m].x, theirs[m].x, 4.5), [mine[m], theirs[m]]);
    return p;
  },

  // The bar and the row are every page's on a phone: each page's name whole, its views reachable, nothing sideways.
  async everyPage() {
    const { ADMIN_PAGES, phoneViews } = await import("../../../../lib/admin/pages.ts");
    const p = await open("today", { width: 360, height: 780 });
    let good = 0;
    const wrong = [];
    const bars = new Set();
    for (const page of ADMIN_PAGES) {
      await p.evaluate((t) => { location.hash = `tab=${t}`; }, page.views[0].tab);
      await p.waitForTimeout(500);
      const seen = await p.evaluate(() => {
        const h = document.querySelector(".adm-topbar h1");
        const row = document.querySelector("[data-phone-views] [role=group]");
        const buttons = [...document.querySelectorAll(".adm-topbar button")].map((b) => { const r = b.getBoundingClientRect(); return `${b.getAttribute("aria-label").replace(/,.*/, "")} ${Math.round(r.x)} ${Math.round(r.y)} ${Math.round(r.width)}`; }).join(" | ");
        return { buttons, name: h?.textContent, cut: h ? h.scrollWidth > h.clientWidth : true, views: row ? [...row.children].map((b) => b.textContent) : [], slides: row ? row.scrollWidth - row.clientWidth : 0, wide: document.documentElement.scrollWidth };
      });
      const views = phoneViews(page).map((v) => v.label);
      bars.add(seen.buttons);
      if (seen.name === page.label && !seen.cut && seen.views.join() === (views.length > 1 ? views.join() : "") && seen.wide <= 360) good += 1;
      else wrong.push([page.label, seen]);
      if (seen.slides > 0) console.log(`      ${page.label}: its ${views.length} views slide by ${seen.slides} px, fading at the end`);
    }
    say(`all ${ADMIN_PAGES.length} pages stand in it at 360`, good === ADMIN_PAGES.length, wrong);
    say("the same three buttons in the same three places on every one", bars.size === 1, [...bars]);
    return p;
  },

  // Turned to a computer's width, the page is the computer's, as it is.
  async computer() {
    const p = await open("traffic", { width: 1280, height: 900 });
    say("a computer has no phone bar and no phone row", (await p.locator("[data-phone-views]").count()) === 0 && (await p.locator(".adm-topbar").count()) === 0, [await p.locator("[data-phone-views]").count(), await p.locator(".adm-topbar").count()]);
    say("its head, its rail and its views stand", (await p.locator(".adm-head h1").first().isVisible()) && (await p.locator(".adm-rail-views").first().isVisible()));
    const vb = await box(p);
    say("its map shows the whole world, with its steps under it", vb.startsWith("0.00 0.00 1000.00") && (await p.getByText("on the site now", { exact: true }).count()) > 0, vb);
    return p;
  },
};

const only = process.argv.slice(2).filter((a) => !a.startsWith("http"));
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
      say(`${name} was walked`, false, String(e).slice(0, 400));
    }
  }
}));
await browser.close();
console.log(bad ? `\n${bad} did not do their work.` : "\nEvery control did its work.");
process.exit(bad ? 1 : 0);
