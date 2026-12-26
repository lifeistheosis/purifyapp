// Walks what a reader meets when something of ours does not come or does not hold (readers' errors of 2026-12-01 to
// 2026-12-08, docs/plans/v2.1/reader-errors/), on a built website, on the screens those errors named:
//   npm run build && npx next start -p 3100
//   node scripts/reader-errors-walk.mjs http://localhost:3100 [--only stale,noise]
//
// A silent drop is played by answering "not found" for every part of the code the page has not asked for yet: that is
// what a page from an older build meets. The reports a page would send are caught here and counted; nothing leaves the
// machine but the page's own reads of the server it is pointed at. It exits 1 if a check fails. Walk a built website,
// not `next dev`: only there does React draw the error screen more than once before one stands.

import { chromium } from "playwright";

import manifest from "../data/library/new.json" with { type: "json" };
import en from "../lib/i18n/messages/en.json" with { type: "json" };

const argv = process.argv.slice(2);
const at = argv.indexOf("--only");
const only = at < 0 ? null : new Set(argv.splice(at, 2)[1].split(","));
const BASE = (argv[0] ?? "http://localhost:3100").replace(/\/$/, "");
const HOME = new URL(BASE).origin;

const PHONE = {
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  userAgent: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36",
};
const DESK = { viewport: { width: 1280, height: 860 } };

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
let failed = 0;

/** What the page's own scripts are watched for: every observer's margin, every transition started. Handlers are never put on a transition's promises: that alone would hide an unhandled one. */
function watch() {
  const w = (window.__walk = { margins: [], moves: 0 });
  const IO = window.IntersectionObserver;
  window.IntersectionObserver = class extends IO {
    constructor(call, options = {}) {
      w.margins.push(String(options.rootMargin ?? "0px"));
      super(call, options);
    }
  };
  const start = Document.prototype.startViewTransition;
  if (start) {
    Document.prototype.startViewTransition = function (...args) {
      w.moves += 1;
      return start.apply(this, args);
    };
  }
}

async function open({ device = PHONE, set = {}, time, css, refuse = new Set(), answers = {} } = {}) {
  const ctx = await browser.newContext({ colorScheme: "dark", serviceWorkers: "block", ...device });
  const seen = { reports: [], documents: [], gone: [], parts: [] };
  const had = new Set();
  let dropped = false;
  await ctx.route("**/*", (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== HOME) return route.abort();
    if (url.pathname === "/api/errors") {
      seen.reports.push(JSON.parse(req.postData() || "{}"));
      return route.fulfill({ status: 204, body: "" });
    }
    if (!["GET", "HEAD"].includes(req.method())) return route.fulfill({ status: 204, body: "" });
    if (url.pathname in answers) return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(answers[url.pathname]) });
    if (req.resourceType() === "document") seen.documents.push(url.pathname);
    if (url.pathname.startsWith("/_next/static/chunks/")) {
      seen.parts.push(url.pathname);
      if (refuse.has(url.pathname) || (dropped && !had.has(url.pathname))) {
        seen.gone.push(url.pathname);
        return route.fulfill({ status: 404, contentType: "text/plain", body: "not found" });
      }
      had.add(url.pathname);
    }
    return route.continue();
  });
  await ctx.addInitScript(watch);
  await ctx.addInitScript((values) => {
    if (sessionStorage.getItem("__walk")) return;
    sessionStorage.setItem("__walk", "1");
    for (const [k, v] of Object.entries(values)) localStorage.setItem(k, v);
  }, { "purify:onboarded": "99", "purify:whatsNewSeen": "99", ...set });
  if (css) {
    await ctx.addInitScript((text) => {
      const sheet = new CSSStyleSheet();
      sheet.replaceSync(text);
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    }, css);
  }
  const page = await ctx.newPage();
  if (time) await page.clock.install({ time });
  return {
    ctx,
    page,
    seen,
    /** The website has taken a newer build: every part this page has not asked for yet is gone. */
    drop: () => (dropped = true),
    /** The page now holds the newer build's parts. */
    whole: () => (dropped = false),
    go: async (path) => {
      await page.goto(BASE + path, { waitUntil: "load", timeout: 60_000 });
      await page.waitForFunction(() => typeof window.next?.router?.push === "function", null, { timeout: 30_000 });
      await page.waitForTimeout(700);
    },
    /** What stands on the screen in place of the page, or null: our wall, or the bare "This page couldn't load" that stands when the frame itself has failed. */
    wall: () =>
      page.evaluate(() => {
        const words = document.body?.innerText ?? "";
        if (/We hit a wall/i.test(words)) return "the wall";
        if (/client-side exception|This page couldn.t load|Application error/i.test(words)) return "the bare crash page";
        return words.trim().length < 20 ? "nothing" : null;
      }),
  };
}

/** What the page told the errors list about its own scripts. A call the local server answers 5xx to, having no key to the
 *  database, is told as well (`source: "request"`), and is not what is walked here. */
const said = (seen) => seen.reports.filter((r) => r.source === "screen").map((r) => r.message ?? r.status);
/** A tap on the page's own heading, which does nothing but say the reader is here. */
const touch = (page) => page.locator("main h1, main h2").first().tap();
const picture = (page) => page.locator('[role="dialog"] canvas, [role="dialog"] [role="tablist"]').first();

/** A verse held as a finger holds it, and its Image tapped. */
async function verseAsPicture(page) {
  const verse = page.locator("#v3");
  await verse.scrollIntoViewIfNeeded();
  const b = await verse.boundingBox();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: b.x + b.width / 2, y: b.y + 16 }] });
  await page.waitForTimeout(750);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(600);
  await page.getByRole("menuitem", { name: en["bible.strip.image"] }).tap();
}

/** Each walk: a name and a function that gets `must`. */
const WALKS = {
  /** A page that never went wrong says nothing, and Numbers 1, where React error #130 was met twice, opens whole. */
  async healthy(must) {
    const { ctx, page, seen, go, wall } = await open();
    for (const path of ["/", "/bible/numbers/1", "/saints", "/history", "/calendar", "/prayers/today", "/account", "/councils"]) {
      await go(path);
      for (let i = 0; i < 6; i++) {
        await page.mouse.wheel(0, 1400);
        await page.waitForTimeout(90);
      }
      must((await wall()) === null, `${path} stands, read to well down the page`);
    }
    must(said(seen).length === 0, `and nothing was reported (${JSON.stringify(said(seen))})`);
    await ctx.close();
  },

  /** A part asked for by a tap, met in a render: the page loads again once, unreported; the second time in a minute, the wall, reported once. */
  async stale(must) {
    const { ctx, page, seen, drop, whole, go, wall } = await open();
    await go("/councils/first-nicaea");
    drop();
    const again = page.waitForEvent("load", { timeout: 15_000 }).then(() => true, () => false);
    await page.locator("[data-council-share]").tap();
    const reloaded = await again;
    whole();
    await page.waitForTimeout(900);
    must(reloaded && seen.documents.length === 2, `a tap on a part that is gone loads the page again (${seen.documents.length - 1} times, ${seen.gone.length} parts gone)`);
    must(said(seen).length === 0, `and says nothing to the errors list (${JSON.stringify(said(seen))})`);
    must((await wall()) === null, `the page is whole again (${await wall()})`);
    drop();
    await page.locator("[data-council-share]").tap();
    await page.waitForFunction(() => /We hit a wall/i.test(document.body.innerText), null, { timeout: 12_000 }).catch(() => {});
    await page.waitForTimeout(500);
    must((await wall()) === "the wall", "gone again within the minute, the wall is shown and nothing reloads without end");
    must(seen.documents.length === 2 && said(seen).length === 1, `and it is reported once (${JSON.stringify(said(seen))})`);
    await ctx.close();
  },

  /** With no signal: the wall, and never the browser's own "no internet" in the page's place. Try again gives the page
   *  back with no signal still, and with the signal back it opens (the small push's check, 2026-12-26). */
  async nosignal(must) {
    for (const [name, path, tap, opened] of [
      ["a council's share", "/councils/first-nicaea", (page) => page.locator("[data-council-share]").tap(), picture],
      ["the picture of a verse", "/bible/john/1", verseAsPicture, picture],
    ]) {
      const { ctx, page, seen, go, wall } = await open();
      await go(path);
      await ctx.setOffline(true);
      await tap(page);
      await page.waitForTimeout(2500);
      must((await wall()) === "the wall" && seen.documents.length === 1, `${name}, with no signal: the wall, and the page is not lost (${await wall()}, ${seen.documents.length} loads)`);
      await page.getByRole("button", { name: en["error.tryAgain"] }).tap();
      await page.waitForTimeout(1200);
      must((await wall()) === null && new URL(page.url()).pathname.replace(/\/$/, "") === path, `and Try again gives the page back, with no signal still (${await wall()})`);
      // The browser remembers that the part did not come, so the first tap loads the page again, once, and the next opens it.
      await ctx.setOffline(false);
      await page.waitForTimeout(600);
      const again = page.waitForEvent("load", { timeout: 6000 }).then(() => true, () => false);
      await tap(page);
      if (await again) await page.waitForTimeout(1200);
      if ((await opened(page).count()) === 0) await tap(page);
      const came = await opened(page).waitFor({ state: "visible", timeout: 15_000 }).then(() => true, () => false);
      must(came && (await wall()) === null && seen.documents.length <= 2, `and with the signal back it opens (${await wall()}, ${seen.documents.length} loads)`);
      await ctx.close();
    }
  },

  /** Where the tab keeps nothing, on a slow phone: a part gone for good loads the page again once, and then it is the
   *  wall. The clock was read twice, a moment apart, and more than half of the taps loaded it more than once. */
  async keepsnothing(must) {
    const loads = [];
    for (let i = 0; i < 8; i++) {
      const { ctx, page, seen, drop, go, wall } = await open();
      await ctx.addInitScript(() => Object.defineProperty(window, "sessionStorage", { get() { throw new DOMException("refused", "SecurityError"); } }));
      await (await ctx.newCDPSession(page)).send("Emulation.setCPUThrottlingRate", { rate: 6 });
      await go("/councils/first-nicaea");
      drop();
      for (let tap = 0; tap < 6 && (await wall()) === null; tap++) {
        const again = page.waitForEvent("load", { timeout: 4000 }).then(() => true, () => false);
        await page.locator("[data-council-share]").tap();
        if (await again) await page.waitForFunction(() => typeof window.next?.router?.push === "function", null, { timeout: 30_000 });
        await page.waitForTimeout(1200);
      }
      loads.push(`${seen.documents.length - 1}${(await wall()) === "the wall" ? "" : ` and ${await wall()}`}`);
      await ctx.close();
    }
    must(loads.every((n) => n === "1"), `where nothing is kept, on a slow phone, the page loads again once and then it is the wall (${loads.join(", ")})`);
  },

  /** The same for a door whose part is fetched as the finger comes to it, before the render asks: once, unreported. */
  async door(must) {
    const { ctx, page, seen, drop, whole, go, wall } = await open();
    await go("/councils");
    drop();
    const again = page.waitForEvent("load", { timeout: 15_000 }).then(() => true, () => false);
    await page.locator(".atlas-door").first().tap();
    const reloaded = await again;
    whole();
    await page.waitForTimeout(900);
    must(reloaded && seen.documents.length === 2 && (await wall()) === null, `the atlas's door, its part gone, loads the page again, once (${seen.documents.length - 1}, ${await wall()})`);
    must(said(seen).length === 0, `and says nothing to the errors list (${JSON.stringify(said(seen))})`);
    await page.locator(".atlas-door").first().tap();
    await page.waitForTimeout(1500);
    must((await page.locator('[role="dialog"]').count()) > 0 && (await wall()) === null, "and the atlas opens then");
    await ctx.close();
  },

  /** A part that fails outside any render. After the reader's tap the page loads again; with words half written, with no
   *  signal, or when the page asked for the part by itself, the page they are on is never taken from them. */
  async outside(must) {
    for (const [how, name] of [["tapped", "after a tap"], ["words", "after a tap, with words half written in a field"], ["offline", "after a tap, with no signal"], ["alone", "when the page asked for it by itself"]]) {
      const { ctx, page, seen, drop, whole, go, wall } = await open();
      await go("/councils");
      if (how === "words") await page.evaluate(() => { const f = document.createElement("textarea"); f.value = "Pray for my mother"; document.querySelector("main, body").append(f); });
      drop();
      if (how === "offline") await ctx.setOffline(true);
      if (how !== "alone") await touch(page);
      // Whatever the walk does on a page counts there as the reader's tap, for five seconds: the page is left alone longer.
      else await page.evaluate(() => void setTimeout(() => document.querySelector(".atlas-door").focus(), 6500));
      const again = page.waitForEvent("load", { timeout: how === "alone" ? 9500 : 3500 }).then(() => true, () => false);
      if (how !== "alone") await page.locator(".atlas-door").first().focus();
      const reloaded = await again;
      whole();
      await page.waitForTimeout(500);
      if (how === "tapped") {
        must(reloaded && seen.documents.length === 2 && (await wall()) === null, `${name}, a part gone outside a render loads the page again, once`);
        must(said(seen).length === 0, `and says nothing to the errors list (${JSON.stringify(said(seen))})`);
      } else {
        must(!reloaded && seen.documents.length === 1 && (await wall()) === null, `${name}, the page stays as it is (${seen.gone.length || "every"} parts refused)`);
        // With no signal the report cannot leave either; the browser is what refuses it, not Purify.
        must(said(seen).length === (how === "offline" ? said(seen).length : 1), `and the failure is reported (${JSON.stringify(said(seen))})`);
      }
      await ctx.close();
    }
  },

  /** Noise beside a real fault: the real one alone is reported. */
  async noise(must) {
    const { ctx, page, seen, go } = await open();
    await go("/saints");
    await page.evaluate(() => {
      const thrown = (e) => setTimeout(() => { throw e; });
      const refused = (e) => void Promise.reject(e);
      refused(new DOMException("Transition was aborted because of invalid state", "InvalidStateError"));
      refused(new DOMException("View transition was skipped because document visibility state is hidden.", "InvalidStateError"));
      refused(new TypeError("Failed to fetch"));
      refused(new DOMException("The user aborted a request.", "AbortError"));
      refused("Object Not Found Matching Id:3, MethodName:update, ParamCount:4");
      thrown(new TypeError("Cannot read properties of undefined (reading 'x') at window.ethereum"));
      thrown(new Error("ResizeObserver loop completed with undelivered notifications."));
      thrown(new TypeError("Cannot read properties of undefined (reading 'walked')"));
    });
    await page.waitForTimeout(900);
    must(said(seen).length === 1 && /reading 'walked'/.test(said(seen)[0]), `seven kinds of noise and one real fault: the fault alone is reported (${JSON.stringify(said(seen))})`);
    await ctx.close();
  },

  /** A page switch the browser aborts (the screen changes size under it), forward and back: the page still comes, and nothing is reported. */
  async moves(must) {
    const { ctx, page, seen, go, wall } = await open();
    await go("/saints");
    for (const [i, height] of [560, 844, 600, 844].entries()) {
      const before = await page.evaluate(() => window.__walk.moves);
      if (i % 2 === 0) await page.evaluate(() => window.next.router.push("/councils/first-nicaea"));
      else await page.locator("[data-mobile-topbar] button, [data-mobile-topbar] a").first().tap();
      await page.waitForFunction((n) => window.__walk.moves > n, before, { timeout: 8000, polling: "raf" }).catch(() => {});
      await page.setViewportSize({ width: 390, height });
      await page.waitForTimeout(1100);
    }
    const moves = await page.evaluate(() => window.__walk.moves);
    must(moves >= 2, `the switches are transitions (${moves} started)`);
    must((await wall()) === null && seen.documents.length === 1, "each page came, without a load");
    must(said(seen).length === 0, `and an aborted one is not reported (${JSON.stringify(said(seen))})`);
    await ctx.close();
  },

  /** A page switch while the page is in the background: the app starts no transition the browser would abort. */
  async background(must) {
    const { ctx, page, seen, go } = await open();
    await go("/saints");
    await page.evaluate(() => window.next.router.push("/councils/first-nicaea"));
    await page.waitForFunction(() => location.pathname.startsWith("/councils/first-nicaea"), null, { timeout: 10_000 });
    await page.waitForTimeout(900);
    const before = await page.evaluate(() => {
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
      return window.__walk.moves;
    });
    await page.evaluate(() => document.querySelector("[data-mobile-topbar] button, [data-mobile-topbar] a").click());
    await page.waitForFunction(() => !location.pathname.startsWith("/councils/first-nicaea"), null, { timeout: 10_000 }).catch(() => {});
    await page.waitForTimeout(700);
    const now = await page.evaluate(() => ({ moves: window.__walk.moves, path: location.pathname }));
    must(!now.path.startsWith("/councils/first-nicaea") && now.moves === before, `Back in the background goes back, with no transition (${now.moves - before} started, on ${now.path})`);
    must(said(seen).length === 0, `and nothing is reported (${JSON.stringify(said(seen))})`);
    await ctx.close();
  },

  /** The first-Liturgy guide, card to card, each Next tapped from the foot of a long card. */
  async guide(must) {
    const { ctx, page, seen, go, wall } = await open();
    await go("/start/first-liturgy");
    const card = page.locator('section[aria-labelledby="liturgy-step-title"]');
    await card.locator("button").first().tap();
    await page.waitForTimeout(500);
    const kinds = card.locator('[role="radio"]');
    must((await kinds.count()) > 1, "the first answer turns to the kinds of church");
    await kinds.first().tap();
    const names = [];
    for (let i = 0; i < 40; i++) {
      names.push(await page.locator("#liturgy-step-title").innerText());
      const next = card.locator("button.bg-paper");
      if ((await next.count()) === 0 || (await wall()) !== null) break;
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await page.waitForTimeout(60);
      const was = names.at(-1);
      await next.last().tap();
      await page.waitForFunction((n) => document.getElementById("liturgy-step-title")?.innerText !== n, was, { timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(220);
      if (names.includes(await page.locator("#liturgy-step-title").innerText().catch(() => was))) break;
    }
    must(names.length >= 7 && (await wall()) === null, `${names.length} cards, each Next tapped from the foot of the one before, and none is the wall (${names.join(" | ")})`);
    must(said(seen).length === 0, `and nothing is reported (${JSON.stringify(said(seen))})`);
    await ctx.close();
  },

  /** Every margin measured from the page, read while what it is measured from stands above the screen. */
  async margins(must) {
    const above = ".history-era-head,[data-event-parts],.saint-doors-pin,[data-guide-progress]{top:-420.5px !important}";
    for (const path of ["/history", "/history/first-council-of-nicaea", "/saints/nicholas-the-wonderworker", "/start/first-liturgy"]) {
      const { ctx, page, seen, go, wall } = await open({ css: above });
      await go(path);
      await page.waitForTimeout(500);
      const margins = await page.evaluate(() => window.__walk.margins);
      const bad = margins.filter((m) => /--|NaN|Infinity/.test(m));
      must((await wall()) === null && bad.length === 0, `${path}: ${margins.length} observers, each margin one the browser takes (${JSON.stringify(bad)}${(await wall()) ? `, ${await wall()}` : ""})`);
      must(said(seen).length === 0, `and nothing is reported (${JSON.stringify(said(seen))})`);
      await ctx.close();
    }
  },

  /** The day an update opens: its tour comes by itself, in the frame around every page, where the error screen does not
   *  reach. Its part gone: the page stands, and the tour comes another time. Asked for on What's New, the same part gone:
   *  the page loads again and the tour goes on; held back, the page stands. */
  async tour(must) {
    const time = new Date(Date.parse(manifest.opens) + 3_600_000);
    const set = { "purify:tour": JSON.stringify({ [manifest.since.version]: "finished" }), "purify:whatsNewSeen": manifest.since.version };
    const up = (page) => page.locator("[data-tour-offer]").count();

    const first = await open({ device: DESK, set, time });
    await first.go("/");
    const early = new Set(first.seen.parts);
    await first.page.waitForTimeout(4500);
    must((await up(first.page)) === 1 && (await first.wall()) === null, "on the day, the tour opens by itself on the front page");
    must(said(first.seen).length === 0, `and nothing is reported (${JSON.stringify(said(first.seen))})`);
    const layer = new Set();
    for (const part of first.seen.parts) if (!early.has(part) && part.endsWith(".js") && /data-tour-offer/.test(await (await fetch(BASE + part)).text())) layer.add(part);
    await first.ctx.close();
    must(layer.size > 0, `its own part is known (${[...layer].map((p) => p.split("/").pop()).join(", ")})`);

    const refuse = new Set(layer);
    const front = await open({ device: DESK, set, time, refuse });
    await front.go("/");
    await front.page.waitForTimeout(5500);
    must(front.seen.gone.length > 0 && (await up(front.page)) === 0 && (await front.wall()) === null, `its part gone, the front page stands without it (${await front.wall()}, ${front.seen.gone.length} refused)`);
    must(front.seen.documents.length === 1 && said(front.seen).length === 1, `with no load under the reader, and the failure is reported (${front.seen.documents.length} loads, ${JSON.stringify(said(front.seen))})`);
    refuse.clear();
    await front.go("/");
    await front.page.waitForTimeout(4500);
    must((await up(front.page)) === 1, "and the tour is offered the next time they come, never lost");
    await front.ctx.close();

    layer.forEach((p) => refuse.add(p));
    const told = await open({ device: DESK, set: { ...set, "purify:tour": JSON.stringify({ [manifest.since.version]: "finished", [manifest.release]: "finished" }), "purify:whatsNewSeen": manifest.release }, time, refuse });
    await told.go("/whats-new");
    const take = told.page.locator("[data-tour-replay]").first();
    const again = told.page.waitForEvent("load", { timeout: 9000 }).then(() => true, () => false);
    await take.click();
    const reloaded = await again;
    refuse.clear();
    await told.page.waitForTimeout(3500);
    const on = await told.page.evaluate(() => ({ kept: sessionStorage.getItem("purify:tour.place"), layer: document.querySelectorAll("[data-tour-root]").length }));
    must(reloaded && (await told.wall()) === null && said(told.seen).length === 0, `Take the tour, its part gone: the page loads again, unreported (${told.seen.documents.length} loads, ${await told.wall()}, ${JSON.stringify(said(told.seen))})`);
    must(on.layer > 0, `and the tour goes on (${JSON.stringify(on)})`);
    await told.ctx.close();

    layer.forEach((p) => refuse.add(p));
    const held = await open({ device: DESK, set: { ...set, "purify:tour": JSON.stringify({ [manifest.since.version]: "finished", [manifest.release]: "finished" }), "purify:whatsNewSeen": manifest.release }, time, refuse });
    await held.go("/whats-new");
    await held.page.evaluate(() => sessionStorage.setItem(`purify:stale-reload:${location.pathname}`, String(Date.now())));
    await held.page.locator("[data-tour-replay]").first().click();
    await held.page.waitForTimeout(3000);
    must((await held.wall()) === null && held.seen.documents.length === 1 && said(held.seen).length === 1, `gone again within the minute: What's New stands, and it is reported once (${held.seen.documents.length} loads, ${await held.wall()}, ${JSON.stringify(said(held.seen))})`);
    await held.ctx.close();
  },

  /** Every place a picture of words is made from: the sheet, fetched on the tap, opens there. */
  async pictures(must) {
    const line = {
      id: "46464646-4646-4646-8646-464646464646", kind: "scripture", title: null, body: null, quote_text: "In the beginning was the Word, and the Word was with God, and the Word was God.",
      quote_source: "John 1:1", quote_href: "/bible/john/1#v1", author_name: "Ben", author_handle: "ben", author_avatar: null, author_verified: false, author_mark: null, author_decoration: null, author_name_color: null, author_clergy: null,
      like_count: 0, dislike_count: 0, reply_count: 0, pinned_at: null, category: null, chapter_ref: null, feast_slug: null, amen_count: 0, praying_count: 0, glory_count: 0, clergy_reply_count: 0, edited_at: null, created_at: new Date(Date.now() - 3 * 3600_000).toISOString(),
    };
    const share = en["common.share"];
    const asPicture = en["today.verse.shareAsPicture"];
    // Today's three on a computer: the mobile website's Today does not draw them.
    const places = [
      ["Today's verse", DESK, "/prayers/today", (page) => page.getByRole("button", { name: share, exact: true }).first().click()],
      ["the Father's words on Today", DESK, "/prayers/today", (page) => page.locator("[data-saying-share]").first().click()],
      ["the saint's words on Today", DESK, "/prayers/today", (page) => page.locator("[data-saint-share]").first().click(), new Date("2026-11-13T17:00:00Z")],
      ["words chosen in a homily", DESK, "/saints/john-chrysostom/paschal-homily", async (page) => {
        const words = page.locator("[data-mk-text]").first();
        await words.scrollIntoViewIfNeeded();
        const b = await words.boundingBox();
        await page.mouse.move(b.x + 40, b.y + 14);
        await page.mouse.down();
        await page.mouse.move(b.x + 260, b.y + 14, { steps: 8 });
        await page.mouse.up();
        await page.getByRole("button", { name: asPicture }).last().click({ timeout: 8000 });
      }],
      ["a council's words", PHONE, "/councils/first-nicaea", (page) => page.locator("[data-council-share]").tap()],
      ["a passage in Theology", PHONE, "/theology/essence-energies/read", async (page) => {
        // The first part that has one, turned to by its own mark at the top.
        const part = await page.evaluate(() => Number(document.querySelector("[data-quote-share]").closest("[data-part]").getAttribute("data-part")));
        if (part > 1) await page.locator("[data-part-segments] :is(a, button)").nth(part - 1).tap();
        await page.locator("[data-quote-share]:visible").first().tap();
      }],
      ["the invite on Parishes", PHONE, "/parishes", (page) => page.locator("[data-invite-friend]").first().tap()],
      ["a shared line in Community", PHONE, "/community", (page) => page.getByRole("button", { name: asPicture }).first().tap()],
      ["a verse of the Bible", PHONE, "/bible/john/1", verseAsPicture],
    ];
    const one = async ([name, device, path, tap, time]) => {
      const { ctx, page, seen, go, wall } = await open({ device, time, answers: { "/api/community/posts": { posts: [line] } } });
      page.setDefaultTimeout(12_000);
      try {
        await go(path);
        await tap(page);
        await picture(page).waitFor({ state: "visible", timeout: 10_000 });
        await page.waitForTimeout(400);
        must((await wall()) === null && said(seen).length === 0, `${name}: the picture's sheet opens (${await wall()}, ${JSON.stringify(said(seen))})`);
      } catch (e) {
        must(false, `${name}: ${String(e?.message ?? e).split("\n")[0]} (${JSON.stringify(said(seen))})`);
      }
      await ctx.close();
    };
    await Promise.all([places.slice(0, 4), places.slice(4)].map(async (some) => { for (const place of some) await one(place); }));
  },
};

const names = Object.keys(WALKS).filter((n) => !only || only.has(n));
const waiting = [...names];
const results = new Map();
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let name = waiting.shift(); name; name = waiting.shift()) {
      const lines = [];
      const must = (ok, says) => {
        if (!ok) failed += 1;
        lines.push(`  ${ok ? "ok  " : "FAIL"}  ${says}`);
      };
      const began = Date.now();
      try {
        await WALKS[name](must);
      } catch (e) {
        must(false, `the walk stopped: ${String(e?.message ?? e).split("\n")[0]}`);
      }
      results.set(name, [`${name} (${((Date.now() - began) / 1000).toFixed(0)}s)`, ...lines]);
    }
  }),
);
for (const name of names) console.log(`\n${results.get(name).join("\n")}`);
await browser.close();
console.log(failed ? `\n${failed} FAILED` : "\nEvery one holds.");
process.exit(failed ? 1 : 0);
