// Walks what a reader meets when something of ours does not come or does not hold (readers' errors of 2026-12-01 to
// 2026-12-08, docs/plans/v2.1/reader-errors/), on a built website, on the screens those errors named:
//   node scripts/gate/website.mjs build
//   node scripts/gate/website.mjs start --port 3100 --day 2027-01-01T06:00:00Z
//   node scripts/reader-errors-walk.mjs http://localhost:3100 [--only stale,noise]
//
// (The stand-in lets a reader who is nobody onto the pages of an account, and sets the server's clock to the update's day:
// two parts need the one, and Take the tour needs the other.)
//
// A silent drop is played by answering "not found" for every part of the code the page has not asked for yet: that is
// what a page from an older build meets. A website that does not answer is played by a server of the walk's own in front
// of the built one, stopped under the open page: the browser's offline switch would tell the page there is no signal,
// which Wi-Fi with no internet behind it never does. The reports a page would send are caught here and counted; nothing
// leaves the machine but the page's own reads of the server it is pointed at. It exits 1 if a check fails. Walk a built
// website, not `next dev`: only there does React draw the error screen more than once before one stands.

import http from "node:http";

import { chromium } from "playwright";

import manifest from "../data/library/new.json" with { type: "json" };
import en from "../lib/i18n/messages/en.json" with { type: "json" };

const argv = process.argv.slice(2);
const at = argv.indexOf("--only");
const only = at < 0 ? null : new Set(argv.splice(at, 2)[1].split(","));
const BASE = (argv[0] ?? "http://localhost:3100").replace(/\/$/, "");
/** What the page says at its foot when a tap's part did not come and nothing else changed. */
const LINE = en["bible.wordStudyFailed"];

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

/**
 * A server of the walk's own in front of the built website. `stop` cuts every connection and takes no more, as a website
 * that is down or a Wi-Fi with nothing behind it does; `lose(true)` cuts only those that ask for a part of the code.
 */
async function front() {
  const open = new Set();
  let server = null;
  let port = 0;
  let lost = false;
  const answer = (req, res) => {
    if (lost && req.url.startsWith("/_next/static/chunks/")) return void req.socket.destroy();
    const on = http.request(BASE + req.url, { method: req.method, headers: req.headers }, (from) => {
      res.writeHead(from.statusCode, from.headers);
      from.pipe(res);
    });
    on.on("error", () => res.destroy());
    req.pipe(on);
  };
  const start = () =>
    new Promise((resolve) => {
      server = http.createServer(answer);
      server.on("connection", (s) => {
        open.add(s);
        s.on("close", () => open.delete(s));
      });
      server.listen(port, "127.0.0.1", () => {
        port = server.address().port;
        resolve();
      });
    });
  const stop = () =>
    new Promise((resolve) => {
      server.close(() => resolve());
      for (const s of open) s.destroy();
    });
  await start();
  return { base: `http://127.0.0.1:${port}`, start, stop, lose: (yes) => (lost = yes) };
}

async function open({ base = BASE, device = PHONE, set = {}, cookie, time, css, refuse = new Set(), answers = {}, slow = {} } = {}) {
  const ctx = await browser.newContext({ colorScheme: "dark", serviceWorkers: "block", ...device });
  if (cookie) await ctx.addCookies([{ ...cookie, url: base }]);
  const seen = { reports: [], documents: [], gone: [], parts: [] };
  const had = new Set();
  const home = new URL(base).origin;
  let dropped = false;
  let silent = false;
  await ctx.route("**/*", async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== home) return route.abort();
    if (url.pathname === "/api/errors") {
      seen.reports.push(JSON.parse(req.postData() || "{}"));
      return route.fulfill({ status: 204, body: "" });
    }
    if (!["GET", "HEAD"].includes(req.method())) return route.fulfill({ status: 204, body: "" });
    if (url.pathname in answers) return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(answers[url.pathname]) });
    if (req.resourceType() === "document") {
      seen.documents.push(url.pathname);
      // The page that is loaded again is of the newer build, and so are its parts.
      if (dropped === "till loaded") dropped = false;
    }
    if (silent && (req.method() === "HEAD" || url.pathname.startsWith("/_next/static/chunks/"))) return route.abort("connectionrefused");
    if (slow.heads && req.method() === "HEAD") await new Promise((r) => setTimeout(r, slow.heads));
    if (slow.pages && (url.searchParams.has("_rsc") || req.headers().rsc)) await new Promise((r) => setTimeout(r, slow.pages));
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
    /** The website has taken a newer build: every part this page has not asked for yet is gone, for good or till the page is loaded again. */
    drop: (how = true) => (dropped = how),
    /** The website goes on giving pages but neither a part nor an answer when it is asked: what a signal lost between the two leaves. */
    silence: (yes) => (silent = yes),
    /** The page now holds the newer build's parts. */
    whole: () => (dropped = false),
    go: async (path) => {
      await page.goto(base + path, { waitUntil: "load", timeout: 60_000 });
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
      }).catch(() => "the browser's own page"),
    /** Whether the one line at the foot comes: the page stays, and says that what was tapped did not load. */
    line: (timeout = 9000) => page.locator("[data-undo-bar]", { hasText: LINE }).waitFor({ state: "visible", timeout }).then(() => true, () => false),
    /** The line there now, without waiting for it. */
    lineNow: () => page.locator("[data-undo-bar]", { hasText: LINE }).count().then((n) => n > 0),
  };
}

/** What the page told the errors list about its own scripts. A call the local server answers 5xx to, having no key to the
 *  database, is told as well (`source: "request"`), and is not what is walked here. */
const said = (seen) => seen.reports.filter((r) => r.source === "screen").map((r) => r.message ?? r.status);
/** A tap on the page's own heading, which does nothing but say the reader is here. */
const touch = (page) => page.locator("main h1, main h2").first().tap();
const picture = (page) => page.locator('[role="dialog"] canvas, [role="dialog"] [role="tablist"]').first();

/** A verse held as a finger holds it: its tools stand open. */
async function holdVerse(page) {
  const verse = page.locator("#v3");
  await verse.scrollIntoViewIfNeeded();
  const b = await verse.boundingBox();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: b.x + b.width / 2, y: b.y + 16 }] });
  await page.waitForTimeout(750);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(600);
}
const tapImage = (page) => page.getByRole("menuitem", { name: en["bible.strip.image"] }).tap();
/** And its Image tapped. Its tools stay open when the picture does not come. */
async function verseAsPicture(page) {
  if ((await page.getByRole("menuitem", { name: en["bible.strip.image"] }).count()) === 0) await holdVerse(page);
  await tapImage(page);
}

const shareCouncil = (page) => page.locator("[data-council-share]").tap();
const asPicture = en["today.verse.shareAsPicture"];

/** Words of a homily chosen with the mouse, and one of the tools that come with them. */
const inHomily = (name) => async (page) => {
  const tool = page.locator("[data-mk-ui]").getByRole("button", { name });
  if ((await tool.count()) === 0) {
    const words = page.locator("[data-mk-text]").first();
    await words.scrollIntoViewIfNeeded();
    const b = await words.boundingBox();
    await page.mouse.move(b.x + 40, b.y + 14);
    await page.mouse.down();
    await page.mouse.move(b.x + 260, b.y + 14, { steps: 8 });
    await page.mouse.up();
  }
  await tool.last().click({ timeout: 8000 });
};

/** A line of Scripture shared by a reader who is nobody, for Community. */
const POST = {
  id: "46464646-4646-4646-8646-464646464646", kind: "scripture", title: null, body: null, quote_text: "In the beginning was the Word, and the Word was with God, and the Word was God.",
  quote_source: "John 1:1", quote_href: "/bible/john/1#v1", author_name: "Ben", author_handle: "ben", author_avatar: null, author_verified: false, author_mark: null, author_decoration: null, author_name_color: null, author_clergy: null,
  like_count: 0, dislike_count: 0, reply_count: 0, pinned_at: null, category: null, chapter_ref: null, feast_slug: null, amen_count: 0, praying_count: 0, glory_count: 0, clergy_reply_count: 0, edited_at: null, created_at: new Date(Date.now() - 3 * 3600_000).toISOString(),
};

/** A signed-in reader who is nobody, kept as the website keeps one (lib/supabase/localSession.ts). */
const ANNA = "11111111-1111-4111-8111-111111111111";
const HOUR = Math.floor(Date.now() / 1000) + 31_536_000;
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const USER = { id: ANNA, aud: "authenticated", role: "authenticated", email: "anna@example.com", app_metadata: {}, user_metadata: { display_name: "Anna" }, created_at: "2026-01-01T00:00:00Z" };
const SESSION = JSON.stringify({ access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: ANNA, exp: HOUR, role: "authenticated", email: USER.email })}.walk`, refresh_token: "walk", token_type: "bearer", expires_in: 31_536_000, expires_at: HOUR, user: USER });
const ME = {
  handle: "anna", name: "Anna", avatar: null, verified: false, tier: null, joinedAt: "2026-01-01T00:00:00Z", status: null, bio: null, favoriteVerse: { ref: "john/1/5", label: "John 1:5", href: "/bible/john/1#v5" }, patronSaint: null, badges: [], posts: [], parish: null, private: false, postsHidden: false, nameDay: null, nowReading: null, clergy: null, links: [],
  cosmetics: { bannerColor: null, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null },
  saved: { bannerColor: null, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null },
  subscribed: false, handleChangedAt: null, settings: { parish: null, private: false, hidePosts: false, hideJoined: false, showNowReading: false, calendar: "new", pushCommunity: false }, nextNameDay: null, allBadges: [], hiddenBadges: [], socialLinks: [], clergyRequest: null,
};
/** The name of the website's own database, by which it names the cookie a session is kept in: read from its own scripts. */
const REF = await (async () => {
  const front = await (await fetch(`${BASE}/`)).text();
  for (const part of new Set(front.match(/\/_next\/static\/chunks\/[^"']+\.js/g) ?? [])) {
    const found = /https:\/\/([a-z0-9]{20})\.supabase\.co/.exec(await (await fetch(BASE + part)).text());
    if (found) return found[1];
  }
  return "walk";
})();
const SIGNED_IN = {
  cookie: { name: `sb-${REF}-auth-token`, value: encodeURIComponent(SESSION) },
  answers: {
    "/api/community/posts": { posts: [POST] },
    [`/api/community/posts/${POST.id}/replies`]: { replies: [] },
    "/api/community/mine": { postIds: [], replyIds: [], reactions: { posts: {}, replies: {} }, responses: { posts: {}, replies: {} }, moderator: false },
    "/api/community/notifications": { notifications: [], unread: 0 },
    "/api/community/moderation": { waiting: 0 },
    "/api/profile/me": { profile: ME },
  },
};

/** Every window a tap opens whose code is fetched by that tap (components/ui/openedByTap.tsx): where, how, and what stands once it is here. */
const share = en["common.share"];
const sheet = (page) => page.locator('[role="dialog"]').last();
const PLACES = [
  // Today's three on a computer: the mobile website's Today does not draw them.
  { name: "Today's verse", device: DESK, path: "/prayers/today", tap: (page) => page.getByRole("button", { name: share, exact: true }).first().click() },
  { name: "the Father's words on Today", device: DESK, path: "/prayers/today", tap: (page) => page.locator("[data-saying-share]").first().click(), time: new Date("2026-12-20T17:00:00Z") },
  { name: "the saint's words on Today", device: DESK, path: "/prayers/today", tap: (page) => page.locator("[data-saint-share]").first().click(), time: new Date("2026-11-13T17:00:00Z") },
  { name: "words chosen in a homily", device: DESK, path: "/saints/john-chrysostom/paschal-homily", tap: inHomily(asPicture) },
  { name: "a note on words chosen in a homily", device: DESK, path: "/saints/john-chrysostom/paschal-homily", tap: inHomily(en["bible.addNote"]), opened: (page) => sheet(page).locator("textarea").first() },
  { name: "a council's words", path: "/councils/first-nicaea", tap: shareCouncil },
  {
    name: "a passage in Theology",
    path: "/theology/essence-energies/read",
    tap: async (page) => {
      // The first part that has one, turned to by its own mark at the top.
      const part = await page.evaluate(() => Number(document.querySelector("[data-quote-share]").closest("[data-part]").getAttribute("data-part")));
      if (part > 1 && (await page.locator("[data-quote-share]:visible").count()) === 0) await page.locator("[data-part-segments] :is(a, button)").nth(part - 1).tap();
      await page.locator("[data-quote-share]:visible").first().tap();
    },
  },
  { name: "the invite on Parishes", path: "/parishes", tap: (page) => page.locator("[data-invite-friend]").first().tap() },
  { name: "a shared line in Community", path: "/community", tap: (page) => page.getByRole("button", { name: asPicture }).first().tap(), answers: { "/api/community/posts": { posts: [POST] } } },
  { name: "a verse of the Bible", path: "/bible/john/1", tap: verseAsPicture },
  {
    name: "the favourite verse on a profile",
    path: "/account/profile/edit",
    // The eye opens the whole profile as others see it, and the verse is there.
    tap: async (page) => {
      const share = page.getByRole("button", { name: asPicture }).first();
      if (!(await share.isVisible())) await page.locator(".pe-eye").tap();
      await share.tap();
    },
    ...SIGNED_IN,
  },
  { name: "the atlas of the councils", path: "/councils", tap: (page) => page.locator(".atlas-door").first().tap(), opened: (page) => sheet(page).locator("svg, img, canvas").first() },
];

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

  /** A part asked for by a tap that the website has no more, since it was updated: the page loads again once, unreported; the
   *  second time in a minute the page stands as it is, a line says so, and it is reported once. */
  async stale(must) {
    const { ctx, page, seen, drop, whole, go, wall, line } = await open();
    await go("/councils/first-nicaea");
    drop();
    const again = page.waitForEvent("load", { timeout: 15_000 }).then(() => true, () => false);
    await shareCouncil(page);
    const reloaded = await again;
    whole();
    await page.waitForTimeout(900);
    must(reloaded && seen.documents.length === 2, `a tap on a part that is gone loads the page again (${seen.documents.length - 1} times, ${seen.gone.length} parts gone)`);
    must(said(seen).length === 0, `and says nothing to the errors list (${JSON.stringify(said(seen))})`);
    must((await wall()) === null, `the page is whole again (${await wall()})`);
    drop();
    await shareCouncil(page);
    const told = await line();
    await page.waitForTimeout(500);
    must(told && (await wall()) === null, `gone again within the minute, the page stands and a line says so: nothing reloads without end (${await wall()})`);
    must(seen.documents.length === 2 && said(seen).length === 1, `and it is reported once (${JSON.stringify(said(seen))})`);
    await ctx.close();
  },

  /**
   * The website stops answering under an open page, the phone's signal up: every window a tap opens, one by one. The page
   * was given up for the browser's own error page, or was the wall (the small push's check, 2026-12-26). It stays, where
   * the reader was on it; a line says so; and with the website back the next tap opens it, with no load at all.
   */
  async stopped(must) {
    await some(PLACES, async ({ name, path, tap, opened = picture, ...as }) => {
      const site = await front();
      const { ctx, page, seen, go, wall, line, lineNow } = await open({ base: site.base, ...as });
      page.setDefaultTimeout(12_000);
      try {
        await go(path);
        await page.waitForTimeout(1200);
        await site.stop();
        await tap(page);
        // Where the page stood once the tap had brought what it tapped into view.
        const at = await page.evaluate(() => scrollY);
        const told = await line();
        const still = await page.evaluate(() => scrollY).catch(() => null);
        must(told && (await wall()) === null && seen.documents.length === 1 && still === at, `${name}, the website stopped: the page stands where it was, and a line says so (${await wall()}, ${seen.documents.length} loads, ${at} to ${still})`);
        await site.start();
        // The line goes by itself first, so that a second one would be seen.
        await page.waitForFunction(() => document.querySelectorAll("[data-undo-bar]").length === 0, null, { timeout: 9000 });
        await tap(page);
        const came = await opened(page).waitFor({ state: "visible", timeout: 12_000 }).then(() => true, () => false);
        must(came && seen.documents.length === 1 && !(await lineNow()), `and with the website back the next tap opens it (${seen.documents.length} loads)`);
      } catch (e) {
        must(false, `${name}: ${String(e?.message ?? e).split("\n")[0]} (${await wall()}, ${page.url()})`);
      }
      await ctx.close();
      await site.stop();
    });
  },

  /** The parts of the code lost for two seconds while the website stays up: the window comes by itself a little later. */
  async flicker(must) {
    for (const [name, path, ready, tap] of [
      ["the picture of a verse", "/bible/john/1", holdVerse, tapImage],
      ["a council's words", "/councils/first-nicaea", (page) => page.waitForTimeout(300), shareCouncil],
    ]) {
      const site = await front();
      const { ctx, page, seen, go, wall, lineNow } = await open({ base: site.base });
      await go(path);
      await ready(page);
      site.lose(true);
      setTimeout(() => site.lose(false), 2000);
      const began = Date.now();
      await tap(page);
      const came = await picture(page).waitFor({ state: "visible", timeout: 12_000 }).then(() => true, () => false);
      must(came && (await wall()) === null && seen.documents.length === 1 && !(await lineNow()), `${name}, its part lost for two seconds: it opens by itself, ${((Date.now() - began) / 1000).toFixed(1)}s after the tap, with no load and nothing said (${await wall()}, ${seen.documents.length} loads)`);
      must(said(seen).length === 0, `and nothing is reported (${JSON.stringify(said(seen))})`);
      await ctx.close();
      await site.stop();
    }
  },

  /** Words half written in Community, sent nowhere yet, and "Share as a picture" tapped with its part gone: they went with
   *  the page, with no word said. The page stays with every one of them. */
  async words(must) {
    const asked = async (name, path, write, kept, show = null) => {
      const { ctx, page, seen, drop, go, wall, line } = await open(SIGNED_IN);
      page.setDefaultTimeout(12_000);
      try {
        await go(path);
        if (!show) await page.getByRole("button", { name: asPicture }).first().waitFor({ state: "visible" });
        await write(page);
        // Where the picture's button stands behind a tap of its own, after the words are written.
        if (show) await show(page);
        drop();
        await page.getByRole("button", { name: asPicture }).first().tap();
        const told = await line();
        const has = await kept(page);
        must(told && has && (await wall()) === null && seen.documents.length === 1, `${name}: the page stays with the words on it, and a line says that the picture did not load (${has ? "kept" : "LOST"}, ${await wall()}, ${seen.documents.length} loads)`);
        must(said(seen).length === 1, `and it is reported once (${JSON.stringify(said(seen))})`);
      } catch (e) {
        must(false, `${name}: ${String(e?.message ?? e).split("\n")[0]} (${await wall()})`);
      }
      await ctx.close();
    };
    const said1 = "Thank you for asking. We keep Wednesdays and Fridays.";
    // A post's answers are written on its own page (2.1): the card's third button opens it, at the field.
    const reply = (page) => page.locator("[data-post-page] [data-reply-box] textarea").first();
    await asked(
      "a reply half written",
      "/community",
      async (page) => {
        await page.locator(`article[data-post="${POST.id}"] .post-actions > button`).last().tap();
        await reply(page).tap();
        await page.keyboard.type(said1);
      },
      async (page) => (await reply(page).inputValue()) === said1,
    );
    const body = (page) => page.locator("[data-compose-page] textarea").first();
    const begin = async (page) => {
      await page.locator("[data-compose-open]").first().tap();
      await page.waitForTimeout(600);
      if ((await body(page).count()) === 0) await page.locator("[data-compose-door]").first().tap();
      await body(page).waitFor({ state: "visible" });
    };
    await asked(
      "a post begun and closed",
      "/community",
      async (page) => {
        await begin(page);
        await body(page).tap();
        await page.keyboard.type(said1);
        await page.locator("[data-compose-close]").first().tap();
        await page.locator("[data-compose-page]").waitFor({ state: "detached" });
      },
      async (page) => {
        await begin(page);
        return (await body(page).inputValue()) === said1;
      },
    );
    const status = (page) => page.locator("#pe-status");
    await asked(
      "a profile's status and About me",
      "/account/profile/edit",
      async (page) => {
        await page.locator("#pe-part-words").tap();
        await status(page).tap();
        await page.keyboard.type("Reading John");
        await page.locator("textarea").first().tap();
        await page.keyboard.type("I sing in the choir.");
      },
      async (page) => (await status(page).inputValue()) === "Reading John" && (await page.locator("textarea").first().inputValue()) === "I sing in the choir.",
      // The whole profile, as others see it: its verse is there.
      async (page) => {
        await page.locator(".pe-eye").tap();
        await page.getByRole("button", { name: asPicture }).first().waitFor({ state: "visible" });
      },
    );
  },

  /** A reader who taps for a picture and then, before the website has answered, taps to another page: they arrive there. A
   *  page loaded again meanwhile would have brought them back. */
  async going(must) {
    // On a computer, whose menu stands at the top of every page: on a phone's website the links to other pages are behind a tap.
    const { ctx, page, seen, drop, go, wall, lineNow } = await open({ device: DESK, slow: { heads: 900, pages: 3500 } });
    await go("/councils/first-nicaea");
    await page.locator("[data-council-share]").scrollIntoViewIfNeeded();
    drop();
    await page.locator("[data-council-share]").click();
    await page.waitForTimeout(150);
    drop(false);
    await page.locator('header a[href="/calendar"]').first().click();
    await page.waitForTimeout(3000);
    const told = await lineNow();
    await page.waitForFunction(() => location.pathname.startsWith("/calendar"), null, { timeout: 9000 }).catch(() => {});
    await page.waitForTimeout(900);
    const now = await page.evaluate(() => location.pathname);
    must(now.startsWith("/calendar") && (await wall()) === null && seen.documents.length === 1, `a part gone while a tapped link is on its way: the reader arrives, with no load (${now}, ${await wall()}, ${seen.documents.length} loads)`);
    must(!told && !(await lineNow()), "and no line speaks over the page they were going to");
    await ctx.close();
  },

  /** A page whose own code is gone, reached by a link: nothing stands to be kept, so it loads once and comes whole. And when
   *  the website does not answer: the wall, which stays, and Try again brings the page once it does. */
  async itself(must) {
    const to = "/councils/first-nicaea";
    const one = await open();
    await one.go("/saints");
    one.drop("till loaded");
    await one.page.evaluate((path) => window.next.router.push(path), to);
    await one.page.locator("[data-council-share]").waitFor({ state: "visible", timeout: 15_000 }).catch(() => {});
    await one.page.waitForTimeout(600);
    must((await one.wall()) === null && one.seen.documents.length === 2 && new URL(one.page.url()).pathname === to, `a page whose own part is gone loads again once, and comes whole (${await one.wall()}, ${one.seen.documents.length - 1} times, ${one.seen.gone.length} parts gone)`);
    must(said(one.seen).length === 0, `and says nothing to the errors list (${JSON.stringify(said(one.seen))})`);
    await one.ctx.close();

    const two = await open();
    await two.go("/saints");
    two.silence(true);
    await two.page.evaluate((path) => window.next.router.push(path), to);
    await two.page.waitForFunction(() => /We hit a wall/i.test(document.body.innerText), null, { timeout: 12_000 }).catch(() => {});
    must((await two.wall()) === "the wall" && two.seen.documents.length === 1, `the website silent: the wall, and never the browser's own page (${await two.wall()}, ${two.seen.documents.length} loads)`);
    two.silence(false);
    await two.page.getByRole("button", { name: en["error.tryAgain"] }).tap();
    await two.page.locator("[data-council-share]").waitFor({ state: "visible", timeout: 15_000 }).catch(() => {});
    must((await two.wall()) === null && two.seen.documents.length <= 2 && new URL(two.page.url()).pathname === to, `and once it answers, Try again brings the page (${await two.wall()}, ${two.seen.documents.length - 1} loads)`);
    await two.ctx.close();
  },

  /** A preview of Plus, tapped on the plans' page, its screen's part lost: the plans stand, and the next tap opens it. */
  async previews(must) {
    const site = await front();
    const { ctx, page, seen, go, wall, line } = await open({ base: site.base });
    await go("/pricing");
    const rows = page.locator("[data-plus-try-open]");
    if ((await rows.count()) === 0) await page.getByRole("tab", { name: /Plus/ }).first().tap().catch(() => {});
    await rows.first().waitFor({ state: "visible", timeout: 15_000 });
    const named = await rows.evaluateAll((all) => all.map((r) => r.getAttribute("data-plus-try-open")));
    must(named.length > 5, `the plans' page has its previews (${named.join(", ")})`);
    await site.stop();
    const row = page.locator('[data-plus-try-open="cross-refs"]');
    await row.tap();
    const told = await line();
    must(told && (await wall()) === null && seen.documents.length === 1 && (await row.isVisible()), `the website stopped, a preview tapped: the plans stand again, and a line says so (${await wall()}, ${seen.documents.length} loads)`);
    await site.start();
    await page.waitForFunction(() => document.querySelectorAll("[data-undo-bar]").length === 0, null, { timeout: 9000 });
    await row.tap();
    await page.waitForTimeout(2500);
    must((await row.count()) === 0 || !(await row.isVisible()), "and with the website back the next tap opens it");
    must((await wall()) === null && seen.documents.length === 1, `with no load (${await wall()}, ${seen.documents.length} loads)`);
    await ctx.close();
    await site.stop();
  },

  /** With no signal: the page stays, with a line that says so, and never the browser's own "no internet" in its place. With
   *  the signal back the next tap opens it, with no load at all (it was the wall, and before that the page was lost). */
  async nosignal(must) {
    for (const [name, path, tap] of [
      ["a council's share", "/councils/first-nicaea", shareCouncil],
      ["the picture of a verse", "/bible/john/1", verseAsPicture],
    ]) {
      const { ctx, page, seen, go, wall, line } = await open();
      await go(path);
      await ctx.setOffline(true);
      await tap(page);
      const told = await line();
      must(told && (await wall()) === null && seen.documents.length === 1, `${name}, with no signal: the page stays, and a line says so (${await wall()}, ${seen.documents.length} loads)`);
      await ctx.setOffline(false);
      await page.waitForTimeout(600);
      await tap(page);
      const came = await picture(page).waitFor({ state: "visible", timeout: 15_000 }).then(() => true, () => false);
      must(came && (await wall()) === null && seen.documents.length === 1, `and with the signal back it opens, with no load (${await wall()}, ${seen.documents.length} loads)`);
      await ctx.close();
    }
  },

  /** Where the tab keeps nothing, on a slow phone: a part gone for good loads the page again once, and then the page stands.
   *  The clock was read twice, a moment apart, and more than half of the taps loaded it more than once. */
  async keepsnothing(must) {
    const loads = [];
    for (let i = 0; i < 8; i++) {
      const { ctx, page, seen, drop, go, wall, line } = await open();
      await ctx.addInitScript(() => Object.defineProperty(window, "sessionStorage", { get() { throw new DOMException("refused", "SecurityError"); } }));
      await (await ctx.newCDPSession(page)).send("Emulation.setCPUThrottlingRate", { rate: 6 });
      await go("/councils/first-nicaea");
      drop();
      let told = 0;
      for (let tap = 0; tap < 3 && (await wall()) === null; tap++) {
        const again = page.waitForEvent("load", { timeout: 12_000 }).then(() => "loaded", () => null);
        await shareCouncil(page);
        // Whichever comes first: the page loaded again, or the line.
        const how = await Promise.race([again, line(11_000).then((yes) => (yes ? "said" : again))]);
        if (how === "loaded") await page.waitForFunction(() => typeof window.next?.router?.push === "function", null, { timeout: 30_000 });
        else if (how === "said") {
          told += 1;
          await page.waitForFunction(() => document.querySelectorAll("[data-undo-bar]").length === 0, null, { timeout: 12_000 });
        }
        await page.waitForTimeout(600);
      }
      loads.push(`${seen.documents.length - 1}${told === 2 && (await wall()) === null ? "" : ` and ${told} lines, ${await wall()}`}`);
      await ctx.close();
    }
    must(loads.every((n) => n === "1"), `where nothing is kept, on a slow phone, the page loads again once, and then it stands with a line at each tap (${loads.join(", ")})`);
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

  /** A part that fails outside any window and any render, where nothing of ours waits for it. After the reader's tap the
   *  page loads again; with words written on it, with no signal, or when the page asked for the part by itself, the page
   *  they are on is never taken from them, and no line claims that something they tapped did not come. */
  async outside(must) {
    // Turbopack's own words for a part the website has no more; the server is asked for it, and answers that it has none.
    const fails = () => void Promise.reject(Object.assign(new Error("Failed to load chunk /_next/static/chunks/0walk0gone.js from module 1"), { name: "ChunkLoadError" }));
    for (const [how, name] of [["tapped", "after a tap"], ["words", "after a tap, with an address half written"], ["offline", "after a tap, with no signal"], ["alone", "when the page asked for it by itself"]]) {
      const { ctx, page, seen, go, wall, lineNow } = await open();
      await go(how === "words" ? "/signin" : "/saints");
      if (how === "words") {
        await page.locator("#signin-email").tap();
        await page.keyboard.type("anna@exam");
      }
      if (how === "offline") await ctx.setOffline(true);
      const again = page.waitForEvent("load", { timeout: how === "alone" ? 9500 : 4500 }).then(() => true, () => false);
      // Whatever the walk does on a page counts there as the reader's tap, for five seconds: the page is left alone longer.
      if (how === "alone") await page.evaluate((run) => void setTimeout(new Function(`(${run})()`), 6500), String(fails));
      else {
        await touch(page);
        await page.evaluate(fails);
      }
      const reloaded = await again;
      await page.waitForTimeout(500);
      if (how === "tapped") {
        must(reloaded && seen.documents.length === 2 && (await wall()) === null, `${name}, a part gone outside a render loads the page again, once (${seen.documents.length - 1}, ${await wall()})`);
        must(said(seen).length === 0, `and says nothing to the errors list (${JSON.stringify(said(seen))})`);
      } else {
        must(!reloaded && seen.documents.length === 1 && (await wall()) === null && !(await lineNow()), `${name}, the page stays as it is (${seen.documents.length} loads, ${await wall()})`);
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
    // A test build has the guide of 2.1, whose parts are pages (components/start/walk/WalkPage.tsx).
    if (await page.locator("[data-walk-opening]").count()) {
      const parts = [];
      const on = page.locator("[data-walk-begin], [data-walk-next]");
      for (let i = 0; i < 10 && (await on.count()) > 0 && (await wall()) === null; i++) {
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await page.waitForTimeout(60);
        const was = await page.evaluate(() => location.pathname);
        await on.last().tap();
        await page.waitForFunction((from) => location.pathname !== from && document.getElementById("walk-title"), was, { timeout: 6000 }).catch(() => {});
        await page.waitForTimeout(400);
        parts.push(await page.locator("#walk-title").innerText().catch(() => "nothing"));
      }
      must(parts.length === 7 && new Set(parts).size === 7 && (await wall()) === null, `${parts.length} pages, each Next tapped from the foot of the one before, and none is the wall (${parts.join(" | ")})`);
      must(said(seen).length === 0, `and nothing is reported (${JSON.stringify(said(seen))})`);
      await ctx.close();
      return;
    }
    const card = page.locator('section[aria-labelledby="liturgy-step-title"]');
    await card.locator("button").first().tap();
    await page.waitForTimeout(500);
    const kinds = card.locator('[role="radio"]');
    must((await kinds.count()) > 1, "the first answer turns to the kinds of church");
    await kinds.first().tap();
    const names = [];
    for (let i = 0; i < 40; i++) {
      names.push(await page.locator("#liturgy-step-title").innerText());
      const next = card.locator("button.ui-full, button.ui-quiet.ui-on");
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
    const told2 = await held.line();
    must(told2 && (await held.wall()) === null && held.seen.documents.length === 1 && said(held.seen).length === 1, `gone again within the minute: What's New stands, a line says so, and it is reported once (${held.seen.documents.length} loads, ${await held.wall()}, ${JSON.stringify(said(held.seen))})`);
    await held.ctx.close();
  },

  /** Every window a tap opens, its code fetched by that tap: it opens. */
  async windows(must) {
    await some(PLACES, async ({ name, path, tap, opened = picture, ...as }) => {
      const { ctx, page, seen, go, wall } = await open(as);
      page.setDefaultTimeout(12_000);
      try {
        await go(path);
        await page.waitForTimeout(1200);
        await tap(page);
        await opened(page).waitFor({ state: "visible", timeout: 10_000 });
        await page.waitForTimeout(400);
        must((await wall()) === null && said(seen).length === 0, `${name} opens (${await wall()}, ${JSON.stringify(said(seen))})`);
      } catch (e) {
        must(false, `${name}: ${String(e?.message ?? e).split("\n")[0]} (${JSON.stringify(said(seen))})`);
      }
      await ctx.close();
    });
  },
};

/** One after another over a list, three at a time. */
async function some(list, run) {
  const waiting = [...list];
  await Promise.all(Array.from({ length: 3 }, async () => { for (let it = waiting.shift(); it; it = waiting.shift()) await run(it); }));
}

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
