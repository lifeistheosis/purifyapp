// Settings, Notifications (N55), used in a browser as a reader uses it: on the built website, with a made-up reader.
// The browser's push service, the routes that save, and the reader's own rows are stood in for, and everything they are
// told is written down. Nothing reaches a network.
//
// A browser is brought for an alert alone only in a test build, until the privacy page says so (lib/push/alerts.ts,
// forAlertsAlone). The built website is walked as it is; with ALONE=1 the walk expects a server that has the flag.
// How to run it: README.md, beside this file.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { generateKeyPairSync } from "node:crypto";
import { createRequire } from "node:module";

const REPO = path.resolve(import.meta.dirname, "../../../../..");
const require = createRequire(`${REPO}/package.json`);
const { chromium } = require("playwright");
const { checkMock, printMockCheck } = await import(`${REPO}/scripts/mock-check.mjs`);

const BASE = process.env.BASE ?? "http://localhost:3100";
const STILLS = process.env.OUT ?? path.join(os.tmpdir(), "walk-switches");
const ALONE = process.env.ALONE === "1";
const EMAIL = { productUpdates: true, monthlyNote: false, communityDigest: false, shopOffers: false, releaseNews: true };
fs.mkdirSync(STILLS, { recursive: true });

const HOUR = 1830000000;
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const USER = { id: "00000000-0000-4000-8000-000000000001", aud: "authenticated", role: "authenticated", email: "reader@example.com", app_metadata: { provider: "email" }, user_metadata: { name: "Reader" }, created_at: "2026-01-01T00:00:00Z" };
const SESSION = JSON.stringify({ access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: USER.id, exp: HOUR, role: "authenticated", email: USER.email })}.walk`, refresh_token: "walk", token_type: "bearer", expires_in: 31536000, expires_at: HOUR, user: USER });
async function projectOf() {
  const html = await (await fetch(`${BASE}/signin`)).text();
  for (const src of new Set([...html.matchAll(/\/_next\/static\/[^"' ]+\.js/g)].map((m) => m[0]))) {
    const ref = (await (await fetch(BASE + src)).text()).match(/https:\/\/([a-z0-9]{15,})\.supabase\.co/);
    if (ref) return ref[1];
  }
  throw new Error("no project in the website's scripts");
}
const REF = await projectOf();

// The gate's build has no notification key in it, as the live website's has: the page is given a made-up one.
const pair = generateKeyPairSync("ec", { namedCurve: "prime256v1" }).publicKey.export({ format: "jwk" });
const VAPID = Buffer.concat([Buffer.from([4]), Buffer.from(pair.x, "base64url"), Buffer.from(pair.y, "base64url")]).toString("base64url");

let bad = 0;
const say = (ok, what) => {
  if (!ok) bad += 1;
  console.log(`${ok ? "ok  " : "FAIL"} ${what}`);
};

/** A browser that can be told of things: its push service answers, and its question is answered as `says`. */
function standInBrowser({ says }) {
  const KEY = "walk:sub";
  let permission = localStorage.getItem("walk:permission") ?? "default";
  class FakeNotification {}
  Object.defineProperty(FakeNotification, "permission", { get: () => permission });
  FakeNotification.requestPermission = async () => {
    permission = says;
    localStorage.setItem("walk:permission", says);
    localStorage.setItem("walk:asked", String(Number(localStorage.getItem("walk:asked") ?? 0) + 1));
    return says;
  };
  window.Notification = FakeNotification;
  let keyBytes = null;
  const make = () => ({
    endpoint: "https://push.example.com/made-up-browser",
    options: { get applicationServerKey() { return keyBytes; } },
    getKey: () => new Uint8Array([1, 2, 3, 4]).buffer,
    unsubscribe: async () => (localStorage.removeItem(KEY), true),
  });
  const pushManager = {
    getSubscription: async () => (localStorage.getItem(KEY) ? make() : null),
    subscribe: async (o) => {
      keyBytes = o.applicationServerKey;
      localStorage.setItem(KEY, "1");
      return make();
    },
  };
  window.PushManager = function PushManager() {};
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: { ready: Promise.resolve({ pushManager }), register: async () => ({ pushManager }), addEventListener() {}, removeEventListener() {}, controller: null, getRegistrations: async () => [] },
  });
}

/** A house with one reader: what the server holds, and every write it was asked for. */
function house(settings = {}) {
  return {
    row: null,
    email: { ...EMAIL },
    settings: { pushCommunity: false, pushShop: false, pushUpdates: false, calendar: "new", ...settings },
    writes: [],
  };
}

async function open(browser, { log = false, width, height, says = "granted", at = house(), locale = "en", mobile = width < 800, scale = 2 }) {
  const ctx = await browser.newContext({ viewport: { width, height }, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: scale, colorScheme: "dark", serviceWorkers: "block", timezoneId: "Europe/Athens" });
  await ctx.addInitScript(() => {
    localStorage.setItem("purify:onboarded", "99");
    localStorage.setItem("purify:whatsNewSeen", "99");
  });
  await ctx.addInitScript((key) => {
    window.process = { env: { NEXT_PUBLIC_VAPID_KEY: key } };
  }, VAPID);
  await ctx.addInitScript(standInBrowser, { says });
  const cookies = [{ name: `sb-${REF}-auth-token`, value: encodeURIComponent(SESSION), url: BASE }];
  if (locale !== "en") cookies.push({ name: "purify_locale", value: locale, url: BASE });
  await ctx.addCookies(cookies);
  const plain = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, nameColor: null, decoration: null, effect: null };
  const profile = () => ({
    handle: "reader", name: "Reader", avatar: null, verified: false, tier: null, joinedAt: "2026-01-01T00:00:00Z", bio: null, status: null,
    patronSaint: null, favoriteVerse: null, cosmetics: plain, badges: [], posts: [], parish: null, private: false, postsHidden: false, nameDay: null,
    nowReading: null, clergy: null, links: [], saved: plain, subscribed: false, handleChangedAt: null, nextNameDay: null, allBadges: [], hiddenBadges: [],
    socialLinks: [], clergyRequest: null,
    settings: { parish: null, private: false, hidePosts: false, hideJoined: false, showNowReading: false, ...at.settings },
  });
  await ctx.route("**/*", async (route) => {
    const req = route.request();
    const u = new URL(req.url());
    if (u.origin === BASE && u.pathname === "/api/profile/me") {
      if (req.method() === "PUT") {
        const patch = JSON.parse(req.postData());
        at.writes.push(["profile", patch]);
        Object.assign(at.settings, patch);
      }
      return route.fulfill({ json: { profile: profile() } });
    }
    if (u.origin === BASE && u.pathname === "/api/email/preferences") {
      if (req.method() === "PUT") {
        at.email = JSON.parse(req.postData());
        at.writes.push(["email", at.email]);
      }
      return route.fulfill({ json: at.email });
    }
    if (u.origin === BASE && u.pathname === "/api/push/subscribe") {
      if (req.method() === "DELETE") {
        at.writes.push(["device", "let go"]);
        at.row = null;
        return route.fulfill({ json: { ok: true } });
      }
      const b = JSON.parse(req.postData());
      const was = at.row ?? { morning_time: "07:00", evening_time: "21:00" };
      at.row = {
        endpoint: b.endpoint,
        timezone: b.timezone,
        morning_time: b.morningTime === undefined ? was.morning_time : b.morningTime,
        evening_time: b.eveningTime === undefined ? was.evening_time : b.eveningTime,
      };
      at.writes.push(["device", { morning: b.morningTime, evening: b.eveningTime }]);
      return route.fulfill({ json: { ok: true } });
    }
    if (u.origin === BASE) return route.continue();
    if (u.pathname.endsWith("/auth/v1/user")) return route.fulfill({ json: USER });
    if (u.hostname.endsWith("supabase.co")) {
      if (u.pathname.endsWith("/push_subscriptions")) return route.fulfill({ json: at.row ? [at.row] : [] });
      return route.fulfill({ json: [] });
    }
    return route.abort();
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  if (log) page.on("console", (m) => m.type() === "error" && console.log("     console:", m.text().slice(0, 900)));
  await page.goto(`${BASE}/account/notifications`, { waitUntil: "load" });
  const sw = (name) => page.getByRole("switch", { name, exact: true });
  await sw(MORNING).waitFor({ timeout: 20000 }).catch(async () => {
    console.log("     no switch here:", page.url(), (await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 400));
    await page.screenshot({ path: path.join(STILLS, `${width}-0-no-switch.png`) });
  });
  return { ctx, page, at, sw, errors };
}

const MORNING = "Morning prayer";
const EVENING = "Evening prayer";
const on = async (l) => (await l.getAttribute("aria-checked")) === "true";
/** Waits until the switch says what it should, and can be pressed. */
async function becomes(l, want, ms = 6000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if ((await l.count()) && (await l.getAttribute("aria-checked")) === String(want) && (await l.getAttribute("aria-disabled")) !== "true") return true;
    await new Promise((r) => setTimeout(r, 60));
  }
  return false;
}
const settle = (page) => page.waitForTimeout(450);

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium" });

for (const [width, height] of (process.env.WIDTHS ? JSON.parse(process.env.WIDTHS) : [[390, 844], [360, 740], [1280, 900]])) {
  console.log(`\n== ${width} wide`);
  const { ctx, page, at, sw, errors } = await open(browser, { width, height });
  const [community, shop, updates] = ["Community", "Shop", "Updates"].map(sw);
  const field = page.locator('input[type="time"]');
  say((await becomes(sw(MORNING), false)) && (await becomes(sw(EVENING), false)) && (await becomes(community, false)) && (await becomes(shop, false)) && (await becomes(updates, false)), "a new reader: all five are off");
  say((await field.count()) === 0, "and a prayer that is off has its time to read, not to change");
  await page.screenshot({ path: path.join(STILLS, `${width}-1-all-off.png`), fullPage: true });

  await sw(EVENING).click();
  say((await becomes(sw(EVENING), true)) && !(await on(sw(MORNING))), "the evening alone: it comes on, the morning stays off");
  say(at.row?.evening_time === "21:00" && at.row?.morning_time === null, `the server holds the evening at 21:00 and no morning (${JSON.stringify(at.row && { m: at.row.morning_time, e: at.row.evening_time })})`);
  say(!(await on(community)) && !(await on(shop)) && !(await on(updates)), "the other three stay off");
  await settle(page);
  await page.screenshot({ path: path.join(STILLS, `${width}-2-evening.png`), fullPage: true });

  // In each tile: the switch over the name, the name over the time, each in its own place, each large enough to press.
  const tiles = await page.evaluate(() => [...document.querySelectorAll(".hour-tile")].map((t) => {
    const r = (q) => t.querySelector(q)?.getBoundingClientRect();
    const [box, s, n, h] = [t.getBoundingClientRect(), r('[role="switch"]'), r(".hour-name"), r(".hour-time")];
    const inside = [s, n, h].every((x) => x.left >= box.left && x.right <= box.right && x.top >= box.top && x.bottom <= box.bottom);
    return { inside, apart: n.top - s.bottom, under: h.top - n.bottom, time: h.height, press: [s.width, s.height] };
  }));
  say(tiles.length === 2 && tiles.every((t) => t.inside && t.apart >= 0 && t.under >= 0 && t.time >= 44 && Math.min(...t.press) >= 44), `each tile holds its switch, its name and its time, none on another (${JSON.stringify(tiles)})`);
  say((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "the page does not run over its width");

  // A finger's choice is saved by itself once it rests; a mouse's when it leaves the field.
  await field.fill("20:34");
  if (width >= 800) await field.blur();
  else await page.waitForTimeout(800);
  await settle(page);
  say(at.row?.evening_time === "20:30" && at.row?.morning_time === null, `a new time is kept at its ten minutes, the morning untouched (${at.row?.evening_time}, ${at.row?.morning_time})`);
  say((await field.inputValue()) === "20:30", "and shown so");

  await shop.click();
  say((await becomes(shop, true)) && at.settings.pushShop === true, "the shop: it comes on, and is saved");
  await sw(EVENING).click();
  say((await becomes(sw(EVENING), false)) && (ALONE ? at.row !== null && at.row.evening_time === null : at.row === null), ALONE ? "the evening off: the browser stays, for the shop" : "the evening off, the last prayer: the browser is let go");
  await settle(page);
  say((await on(shop)) === ALONE, ALONE ? "and the shop still says on" : "and the shop says off, since nothing would come");
  if (ALONE) {
    await shop.click();
    say((await becomes(shop, false)) && at.row === null && at.writes.some((w) => w[1] === "let go"), "the shop off, the last one: the browser is let go");
    await community.click();
    say((await becomes(community, true)) && at.row !== null && at.row.morning_time === null && at.row.evening_time === null, "Community alone: the browser comes with it, with no prayer times");
    say(!(await on(sw(MORNING))) && !(await on(sw(EVENING))), "and no prayer comes on by itself");
  } else {
    await community.click();
    await page.getByText("Turn on a prayer reminder first.").waitFor({ timeout: 6000 }).catch(() => {});
    say(!(await on(community)) && at.row === null && at.settings.pushCommunity === false && (await page.getByText("Turn on a prayer reminder first.").count()) === 1, "Community alone: it stays off, nothing is saved, and its row says how it comes");
  }
  await sw(MORNING).click();
  say((await becomes(sw(MORNING), true)) && at.row?.morning_time === "07:00" && at.row?.evening_time === null, "then the morning: at 7:00, and not the evening");
  if (!ALONE) {
    await community.click();
    say((await becomes(community, true)) && at.settings.pushCommunity === true, "and now Community beside it");
  }
  await settle(page);
  await page.screenshot({ path: path.join(STILLS, `${width}-3-community-and-morning.png`), fullPage: true });

  await page.reload({ waitUntil: "load" });
  say((await becomes(sw(MORNING), true)) && (await becomes(sw(EVENING), false)) && (await becomes(community, true)), "opened again: the same as it was left");
  await sw(EVENING).click();
  await becomes(sw(EVENING), true);
  say(at.row?.evening_time === "20:30", `the evening comes back at the time it had (${at.row?.evening_time})`);

  const sunday = sw("The Sunday note");
  await sunday.click();
  say((await becomes(sunday, false)) && at.email.productUpdates === false && at.email.releaseNews === true, "an email list goes off alone, and is saved");

  // By the keyboard alone: every switch is reached, and the space bar presses it.
  await updates.focus();
  await page.keyboard.press("Space");
  say((await becomes(updates, true)) && at.settings.pushUpdates === true, "the space bar presses a row");
  say(errors.length === 0, `nothing broke in the page${errors.length ? `: ${errors.join("; ")}` : ""}`);

  if (width !== 360) printMockCheck(await checkMock(page, "main", { pixels: true }), `${width} the page`);
  await ctx.close();
}

{
  console.log("\n== a browser that says no");
  const { ctx, page, at, sw } = await open(browser, { width: 390, height: 844, says: "denied" });
  await becomes(sw(MORNING), false);
  await sw(MORNING).click();
  const card = page.getByText("Notifications are off in this browser");
  await card.first().waitFor({ timeout: 6000 }).catch(() => {});
  say((await card.count()) === 1 && (await becomes(sw(MORNING), false)) && at.row === null, "the morning stays off, nothing is saved, and the card over the two says why, once");
  await page.screenshot({ path: path.join(STILLS, "390-4-blocked.png"), fullPage: true });
  await sw("Updates").click();
  await settle(page);
  say(!(await on(sw("Updates"))) && at.settings.pushUpdates === false, `Updates stays off too: ${(await page.locator("#alerts .text-red").innerText()).trim()}`);
  await ctx.close();
}

{
  console.log("\n== a server that does not take it");
  const { ctx, page, at, sw } = await open(browser, { width: 390, height: 844 });
  await ctx.route("**/api/push/subscribe", (r) => r.fulfill({ status: 500, json: {} }));
  await becomes(sw(MORNING), false);
  await sw(MORNING).click();
  await page.getByRole("status").filter({ hasText: "Please try again" }).waitFor({ timeout: 6000 }).catch(() => {});
  say((await becomes(sw(MORNING), false)) && at.row === null && (await page.getByText("Reminders could not be turned on just now.").count()) === 1, "it goes back to off, and the line under the two says so");
  await page.screenshot({ path: path.join(STILLS, "390-5-not-taken.png"), fullPage: true });
  await ctx.close();
}

{
  console.log("\n== an account from before, with Community on and no device");
  const { ctx, at, sw } = await open(browser, { width: 390, height: 844, at: house({ pushCommunity: true }) });
  say(await becomes(sw("Community"), false), "Community says off: nothing would arrive");
  await sw(ALONE ? "Shop" : MORNING).click();
  say((await becomes(sw(ALONE ? "Shop" : MORNING), true)) && (await becomes(sw("Community"), true)), "the browser comes, and Community, asked for long ago, shows that it now arrives too");
  say(at.settings.pushCommunity === true && at.writes.filter((w) => w[0] === "profile").length === (ALONE ? 1 : 0), "nothing was written but what was tapped");
  await ctx.close();
}

{
  console.log("\n== in Arabic");
  const { ctx, page } = await open(browser, { width: 390, height: 844, locale: "ar", at: house() });
  await page.getByRole("switch").nth(1).click();
  await page.locator('input[type="time"]').waitFor({ timeout: 6000 });
  await settle(page);
  const seen = await page.evaluate(() => {
    const box = (q) => document.querySelector(q).getBoundingClientRect();
    const [m, e] = ['[data-prayer="morning"]', '[data-prayer="evening"]'].map(box);
    const turned = (which) => new DOMMatrix(getComputedStyle(document.querySelector(`[data-prayer="${which}"] .printed`)).transform).a;
    return { order: m.left > e.left, switch: box('[data-prayer="evening"] [role="switch"]').left - e.left < 20, monk: turned("morning"), church: turned("evening"), over: document.documentElement.scrollWidth - innerWidth };
  });
  say(seen.order && seen.switch && seen.over <= 0, `the page is laid from the right, and nothing runs over (${JSON.stringify(seen)})`);
  say(seen.monk === -1 && seen.church === 1, "the monk is turned to face the page, and the church, whose cross slants one way, is not");
  await page.screenshot({ path: path.join(STILLS, "390-6-arabic.png"), fullPage: true });
  await ctx.close();
}

await browser.close();
console.log(bad ? `\n${bad} FAILED` : "\nall as they should be");
process.exit(bad ? 1 : 0);
