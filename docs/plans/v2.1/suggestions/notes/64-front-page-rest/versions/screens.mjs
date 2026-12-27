#!/usr/bin/env node
// Real screens of the Purify app for the front page's part "Take Purify with you.".
//
//   node app-shots/screens.mjs                 every screen
//   node app-shots/screens.mjs saint-nicholas  one or more, by name (or a letter: A, B, C, D)
//   node app-shots/screens.mjs --route /saints/apostle-peter saint-peter
//                                              any page at its top, saved under the name given
//   add --quick                                skip checkMock
//
// What it does, for each screen:
//   1. opens the native export (app21/out, after `npm run build:android`) the
//      way the phones' shells answer it (scripts/lib/shell-server.mjs), as a
//      new reader with no Plus, on the night palette, on one fixed day;
//   2. goes to the page by the app's own router and does what a finger would
//      (tap, scroll). Nothing is injected into the page: no style, no words;
//   3. waits until every picture in view is drawn, holds each against
//      lib/marketing/heritagePictures.ts, and takes the screen at three times
//      its size: 402 by 874 becomes 1206 by 2622;
//   4. runs scripts/mock-check.mjs (checkMock) on the page as it stands.
// Results are kept beside the pictures in results.json.
//
// The browser part is the one docs/plans/v1.9/store/make.mjs uses. What is new:
// the safe area (44 above, 20 below) is set through the browser's own
// Emulation.setSafeAreaInsetsOverride, so the app pads itself as on a phone.
// The only thing that leaves this machine is a GET for a picture that the
// app streams from purifyapp.net (it is not in the bundle).

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(process.env.ROOT ?? process.cwd()); // a checkout with the app export in out/
const OUT = path.join(ROOT, "out");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const at = (p) => pathToFileURL(path.join(ROOT, p)).href;
const { checkMock } = await import(at("scripts/mock-check.mjs"));
const { NATIVE_UA, ORIGIN, serveLikeTheShell, go } = await import(at("scripts/lib/shell-server.mjs"));
const { heritageNamedIn } = await import(at("lib/marketing/heritagePictures.ts"));
if (!fs.existsSync(path.join(OUT, "index.html"))) throw new Error("no export in out/");

// A Sunday in January 2027, in the morning.
const DAY = "2027-01-17T09:30:00-05:00";
const ZONE = "America/New_York";
const VIEW = { width: 402, height: 874 };
const SAFE = { top: 44, bottom: 20 };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Tap the middle of what a selector finds, as a finger does. */
async function tap(page, selector) {
  const loc = page.locator(selector).first();
  await loc.waitFor({ state: "visible", timeout: 20000 });
  await loc.scrollIntoViewIfNeeded();
  await wait(300);
  const box = await loc.boundingBox();
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

/**
 * Open a chapter's commentary on a verse, by its mark. The notes are read on the
 * first tap in a chapter, and a sheet that rises before they have come takes its
 * full height; so it is opened, closed by its own button, and opened again, and
 * then it stops at its own first rest, 60 percent of the screen.
 *
 *   father  read up to the card of this Father: the sheet pulled up by its
 *           handle, then its words scrolled until he stands first
 *   card    which of his cards, counted from 0
 *   rest    after that, pull the sheet back down by its handle to 60 percent
 *
 * Behind the sheet the app dims and blurs the chapter (lib/ui/useDraggableSheet.ts,
 * SCRIM_BLUR_PX), at every height, so the verse itself cannot be read there.
 */
const SHEET = '[role="dialog"][aria-labelledby="commentary-sheet-title"]';
async function drag(page, from, to) {
  const cdp = await page.context().newCDPSession(page);
  const x = 120;
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y: from }] });
  for (let i = 1; i <= 12; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: from + ((to - from) * i) / 12 }] });
    await wait(30);
  }
  await wait(250);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await wait(900);
}
const fathers = (verse, { father, card = 0, rest = false } = {}) => async (page) => {
  const mark = `button[aria-label="Open commentary on verse ${verse}"]`;
  await page.locator(mark).first().waitFor({ state: "visible", timeout: 30000 });
  await page.evaluate((m) => {
    const el = document.querySelector(m);
    window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 140);
  }, mark);
  await wait(900);
  await tap(page, mark);
  await page.locator(`${SHEET} section`).first().waitFor({ state: "visible", timeout: 20000 });
  await wait(900);
  await tap(page, `${SHEET} button[aria-label="Close"]`);
  await page.locator(SHEET).waitFor({ state: "detached", timeout: 10000 });
  await wait(500);
  await tap(page, mark);
  await page.locator(`${SHEET} section`).first().waitFor({ state: "visible", timeout: 20000 });
  await wait(1500);
  if (!father) return;
  const top = () => page.evaluate((s) => document.querySelector(`${s} [data-sheet-panel]`).getBoundingClientRect().top, SHEET);
  await drag(page, (await top()) + 14, 80);
  await page.evaluate(([s, name, n]) => {
    const section = [...document.querySelectorAll(`${s} section`)].find((x) => x.querySelector("p")?.textContent.trim() === name);
    if (!section) throw new Error(`${name} is not in the sheet`);
    const target = n ? section.querySelectorAll("article")[n] : section;
    const body = section.parentElement;
    body.scrollTop += target.getBoundingClientRect().top - body.getBoundingClientRect().top - 16;
  }, [SHEET, father, card]);
  await wait(900);
  if (rest) await drag(page, (await top()) + 14, 874 * 0.4 + 14);
};

/** Scroll the page so that what a selector finds stands `top` px from the top. */
const scrollTo = (selector, top) => async (page) => {
  await page.locator(selector).first().waitFor({ state: "attached", timeout: 30000 });
  await page.evaluate(([s, y]) => window.scrollTo(0, document.querySelector(s).getBoundingClientRect().top + scrollY - y), [selector, top]);
  await wait(900);
};

const saint = (name, slug) => ({ set: "A", name, route: `/saints/${slug}` });

const SHOTS = [
  saint("saint-nicholas", "nicholas-the-wonderworker"),
  saint("saint-paul", "apostle-paul"),
  saint("saint-luke", "apostle-luke"),
  saint("saint-andrew", "apostle-andrew"),
  saint("saint-mark", "apostle-mark"),
  saint("saint-mary-magdalene", "mary-magdalene"),
  saint("saint-athanasius", "athanasius-the-great"),
  saint("saint-michael", "archangel-michael"),

  // The Gospel verse and a Father's own words on it, both on the page: the reading room, "Loneliness".
  { set: "B", name: "gospel-john-16-32-cyril", route: "/reading/collections/loneliness", prepare: scrollTo('[data-passage]:has(a[href*="/bible/john/16"])', 118) },
  // The commentary at its own first rest, opened on the verse's first Father.
  { set: "B", name: "commentary-luke-2-7-cyril-rest", route: "/bible/luke/2", prepare: fathers(7) },
  // The same, read as far as a Father whose words need no summary, then pulled back to the first rest.
  { set: "B", name: "commentary-john-3-16-hilary-rest", route: "/bible/john/3", prepare: fathers(16, { father: "St. Hilary of Poitiers", rest: true }) },
  { set: "B", name: "commentary-matthew-5-9-jerome-rest", route: "/bible/matthew/5", prepare: fathers(9, { father: "St. Jerome", rest: true }) },
  // Cards that open with the verse itself, then the Father on it; the sheet pulled up.
  { set: "B", name: "commentary-john-3-16-cyril-full", route: "/bible/john/3", prepare: fathers(16, { father: "St. Cyril of Alexandria" }) },
  // Not taken: Luke 2:7 pulled up, where St Leo the Great's icon, on the heritage list, comes into view.

  { set: "C", name: "history-timeline", route: "/history", prepare: scrollTo("#event-pentecost", 148) },
  { set: "C", name: "history-timeline-top", route: "/history" },
  { set: "C", name: "history-pentecost", route: "/history/pentecost" },
  { set: "C", name: "history-council-of-jerusalem", route: "/history/council-of-jerusalem" },
  { set: "C", name: "history-kievan-rus", route: "/history/conversion-of-kievan-rus" },
  { set: "C", name: "history-alaska", route: "/history/alaska-mission" },
  // Not taken: /history/first-council-of-nicaea, whose picture is on the heritage list.
  { set: "C", name: "history-apostolic-succession", route: "/history/apostolic-succession" },
  { set: "C", name: "history-apostolic-succession-end", route: "/history/apostolic-succession", prepare: scrollTo("[data-succession-founder]", 146) },

  { set: "D", name: "bible", route: "/bible" },
  {
    set: "D", name: "today", route: "/",
    async prepare(page) {
      // The new reader's one-question card, put away by its own button.
      const dismiss = page.locator('button[aria-label="Dismiss"]').first();
      for (let i = 0; i < 4 && (await dismiss.isVisible()); i++) {
        await tap(page, 'button[aria-label="Dismiss"]');
        await wait(1500);
      }
      await page.evaluate(() => window.scrollTo(0, 0));
    },
  },
];

/** Every picture the page draws, whether it is drawn whole, and whether any of it is on the screen. */
function picturesOnPage() {
  const vw = innerWidth, vh = innerHeight, seen = [];
  const add = (src, r, ok = true) => {
    if (!src || src === "none") return;
    seen.push({ src: src.startsWith("data:") ? `${src.slice(0, 32)}...` : src, ok, inView: r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw });
  };
  const urls = (v) => [...String(v ?? "").matchAll(/url\((["']?)(.*?)\1\)/g)].map((m) => m[2]);
  for (const el of document.querySelectorAll("*")) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const r = el.getBoundingClientRect();
    if (el.tagName === "IMG") add(el.currentSrc || el.src, r, el.complete && el.naturalWidth > 0);
    if (el.tagName === "image") add(el.href?.baseVal, r);
    if (el.tagName === "VIDEO") add(el.poster, r);
    for (const pseudo of [null, "::before", "::after"]) {
      const s = pseudo ? getComputedStyle(el, pseudo) : cs;
      for (const prop of ["backgroundImage", "maskImage", "webkitMaskImage", "borderImageSource", "content"]) for (const u of urls(s[prop])) add(u, r);
    }
  }
  return seen;
}

/** The Android shell, as far as the app's own check goes. */
function android() {
  window.androidBridge = { postMessage() {} };
  window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
}

const args = process.argv.slice(2);
const quick = args.includes("--quick");
const at0 = args.indexOf("--route");
const own = at0 < 0 ? null : { set: "own", route: args[at0 + 1], name: args[at0 + 2] };
if (own && !(own.route?.startsWith("/") && /^[a-z0-9-]+$/.test(own.name ?? ""))) throw new Error("use: --route /saints/apostle-peter saint-peter");
const only = args.filter((a) => !a.startsWith("--"));
const wanted = own ? [own] : SHOTS.filter((s) => !only.length || only.includes(s.name) || only.includes(s.set));

const exe = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(exe) ? { executablePath: exe } : {});
const kept = path.join(HERE, "results.json");
const results = fs.existsSync(kept) ? JSON.parse(fs.readFileSync(kept, "utf8")) : {};

for (const shot of wanted) {
  const ctx = await browser.newContext({
    viewport: VIEW, deviceScaleFactor: 3, colorScheme: "dark", isMobile: true, hasTouch: true,
    userAgent: NATIVE_UA, locale: "en-US", timezoneId: shot.zone ?? ZONE, reducedMotion: "reduce",
  });
  try {
    // The welcome and "what's new" have been seen, as on a phone in its second day.
    await ctx.addInitScript((values) => {
      for (const [k, v] of Object.entries(values)) localStorage.setItem(k, v);
    }, {
      "purify:onboarded": "99",
      "purify:whatsNewSeen": "99",
      // The app's own record of what this phone has seen (lib/library/newMarks.ts): Purify is not an update here, so
      // nothing wears "New in 2.1". It is what the app writes for a reader whose first version is this one.
      "purify:seen": JSON.stringify({ knew: false, met: false, seen: null }),
      ...(shot.seed ?? {}),
    });
    await ctx.addInitScript(android);
    const log = await serveLikeTheShell(ctx, OUT, {});
    const streamed = new Set();
    // This export was built with no NEXT_PUBLIC_SITE_URL, so it asks lib/site.ts's fallback host for the pictures it
    // streams. The store build asks purifyapp.net for the same paths, so they are sent there, and kept for the next run.
    await ctx.route(/^https:\/\/(purifyapp\.net|purifyapp\.onrender\.com)\/.*\.(avif|jpe?g|png|webp)(\?.*)?$/, async (route) => {
      if (route.request().method() !== "GET") return route.abort();
      const { pathname } = new URL(route.request().url());
      const file = path.join(HERE, "streamed", pathname.replaceAll("/", "_"));
      if (!fs.existsSync(file)) {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        try {
          execFileSync("curl", ["-sSf", "--max-time", "60", "-o", file, `https://purifyapp.net${pathname}`]);
        } catch {
          console.log("  not on purifyapp.net:", pathname);
          return route.fulfill({ status: 404, body: "not found" });
        }
      }
      streamed.add(pathname);
      const type = { ".avif": "image/avif", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" }[path.extname(pathname)];
      return route.fulfill({ path: file, contentType: type });
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => {
      if (!/^"\w+" plugin is not implemented on android$/.test(e.message)) errors.push(e.message);
    });
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: SAFE });
    await page.clock.install({ time: new Date(shot.day ?? DAY) });
    await go(page, shot.route.endsWith("/") ? shot.route : `${shot.route}/`);
    await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
    await wait(1500);
    if (shot.prepare) await shot.prepare(page);
    await page.evaluate(() => document.fonts.ready);
    // Until every picture in view is drawn, for half a minute at the most.
    for (let i = 0; i < 60; i++) {
      if (!(await page.evaluate(picturesOnPage)).some((p) => p.inView && !p.ok)) break;
      await wait(500);
    }
    await page.waitForLoadState("networkidle", { timeout: 6000 }).catch(() => {});
    await wait(2000);

    const pictures = await page.evaluate(picturesOnPage);
    const inView = pictures.filter((p) => p.inView);
    const safeArea = await page.evaluate(() => {
      const d = document.createElement("div");
      d.style.cssText = "position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)";
      document.body.append(d);
      const s = getComputedStyle(d), out = [s.paddingTop, s.paddingBottom];
      d.remove();
      return out;
    });
    await page.screenshot({ path: path.join(HERE, `${shot.name}.png`), type: "png" });
    const check = quick ? null : await checkMock(page, "body");
    const r = (results[shot.name] = {
      set: shot.set, route: shot.route, safeArea, errors,
      heritageInView: heritageNamedIn(inView.map((p) => p.src).join("\n")),
      heritageElsewhereOnThePage: Object.keys(heritageNamedIn(pictures.filter((p) => !p.inView).map((p) => p.src).join("\n"))),
      emptyInView: [...new Set(inView.filter((p) => !p.ok).map((p) => p.src))],
      picturesInView: [...new Set(inView.map((p) => p.src))].filter((s) => !s.startsWith("data:")),
      streamed: [...streamed], missing: log.missing,
      ...(check ? { checkMock: [...new Set(check.failures.map((f) => `${f.check}${f.palette ? ` (${f.palette})` : ""}: ${f.what}: ${f.detail}`))], notMeasured: check.unmeasured } : {}),
    });
    console.log(shot.name, "| safe", safeArea.join("/"), "| heritage", JSON.stringify(r.heritageInView), "| empty", r.emptyInView.length, "| errors", errors.length, "| checkMock", check ? (r.checkMock.length ? r.checkMock.length + " said" : "pass") : "skipped");
  } catch (e) {
    console.log(shot.name, "FAILED", e.message.split("\n")[0]);
  } finally {
    fs.writeFileSync(kept, JSON.stringify(results, null, 1));
    await ctx.close();
  }
}
await browser.close();
