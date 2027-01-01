// B, used in a browser as a reader uses it: Settings, Notifications, on the built website with a made-up reader.
// The browser's push service, the two routes that save, and the reader's own rows are stood in for, and everything they
// are told is written down. Nothing reaches a network.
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
  await sw("Prayer reminders: Morning").or(page.getByRole("switch").first()).first().waitFor({ timeout: 20000 }).catch(async () => {
    console.log("     no switch here:", page.url(), (await page.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 400));
    await page.screenshot({ path: path.join(STILLS, `${width}-0-no-switch.png`) });
  });
  return { ctx, page, at, sw, errors };
}

const MORNING = "Prayer reminders: Morning";
const EVENING = "Prayer reminders: Evening";
const on = async (l) => (await l.getAttribute("aria-checked")) === "true";
/** Waits until the switch says what it should, or says what it says. */
async function becomes(l, want, ms = 6000) {
  const until = Date.now() + ms;
  while (Date.now() < until) {
    if ((await l.count()) && (await l.getAttribute("aria-checked")) === String(want) && (await l.isEnabled())) return true;
    await new Promise((r) => setTimeout(r, 60));
  }
  return false;
}
const settle = (page) => page.waitForTimeout(350);

const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium" });

for (const [width, height] of (process.env.WIDTHS ? JSON.parse(process.env.WIDTHS) : [[390, 844], [360, 740], [1280, 900]])) {
  console.log(`\n== ${width} wide`);
  const { ctx, page, at, sw, errors } = await open(browser, { width, height });
  const names = await page.getByRole("switch").evaluateAll((l) => l.map((e) => e.getAttribute("aria-label")));
  console.log("     switches:", names.join(" | "));
  const community = sw("Community notifications");
  const shop = sw("Shop");
  const updates = sw("Updates");
  say((await becomes(sw(MORNING), false)) && (await becomes(sw(EVENING), false)) && (await becomes(community, false)) && (await becomes(shop, false)) && (await becomes(updates, false)), "a new reader: all five are off");
  say((await page.locator('input[type="time"]').count()) === 0, "and no time is shown for a prayer that is off");
  await page.screenshot({ path: path.join(STILLS, `${width}-1-all-off.png`), fullPage: true });

  await sw(EVENING).click();
  say((await becomes(sw(EVENING), true)) && !(await on(sw(MORNING))), "the evening alone: it comes on, the morning stays off");
  say(at.row?.evening_time === "21:00" && at.row?.morning_time === null, `the server holds the evening at 21:00 and no morning (${JSON.stringify(at.row && { m: at.row.morning_time, e: at.row.evening_time })})`);
  say(!(await on(community)) && !(await on(shop)) && !(await on(updates)), "the other three stay off");
  await settle(page);
  await page.screenshot({ path: path.join(STILLS, `${width}-2-evening.png`), fullPage: true });

  // The prayer's name, its time under it, and the switch beside both: each has a place of its own.
  const line = await page.evaluate(() => {
    const t = document.querySelector('input[type="time"]')?.getBoundingClientRect();
    const s = [...document.querySelectorAll('[role="switch"]')].find((e) => e.getAttribute("aria-label")?.endsWith("Evening"))?.getBoundingClientRect();
    const words = [...document.querySelectorAll("#reminders *")].flatMap((e) => [...e.childNodes]).find((n) => n.nodeType === 3 && n.textContent.trim() === "Evening");
    if (!t || !s || !words) return null;
    const range = document.createRange();
    range.selectNodeContents(words);
    const n = range.getBoundingClientRect();
    return { under: t.top - n.bottom, aligned: Math.abs(t.left - n.left), gap: s.left - Math.max(t.right, n.right), edge: innerWidth - s.right, time: t.height, held: s.top >= n.top && s.bottom <= t.bottom };
  });
  say(line && line.under >= 0 && line.aligned < 2 && line.gap >= 8 && line.edge >= 8 && line.time >= 44 && line.held, `the time stands under its name, and the switch beside both (${JSON.stringify(line)})`);
  say((await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0, "the page does not run over its width");

  await page.locator('input[type="time"]').fill("20:34");
  await page.locator('input[type="time"]').blur();
  await settle(page);
  say(at.row?.evening_time === "20:30" && at.row?.morning_time === null, `a new time is kept at its ten minutes, the morning untouched (${at.row?.evening_time}, ${at.row?.morning_time})`);

  await shop.click();
  say((await becomes(shop, true)) && at.settings.pushShop === true, "the shop: it comes on, and is saved");
  await sw(EVENING).click();
  say((await becomes(sw(EVENING), false)) && at.row !== null && at.row.evening_time === null, "the evening off: the browser stays, for the shop");
  say(await becomes(shop, true), "and the shop still says on");
  await shop.click();
  say((await becomes(shop, false)) && at.row === null && at.writes.some((w) => w[1] === "let go"), "the shop off, the last one: the browser is let go");

  await community.click();
  say((await becomes(community, true)) && at.row !== null && at.row.morning_time === null && at.row.evening_time === null, "Community alone: the browser comes with it, with no prayer times");
  say(!(await on(sw(MORNING))) && !(await on(sw(EVENING))), "and no prayer comes on by itself");
  await sw(MORNING).click();
  say((await becomes(sw(MORNING), true)) && at.row?.morning_time === "07:00" && at.row?.evening_time === null, "then the morning: at 7:00, and not the evening");
  await settle(page);
  await page.screenshot({ path: path.join(STILLS, `${width}-3-community-and-morning.png`), fullPage: true });

  await page.reload({ waitUntil: "load" });
  say((await becomes(sw(MORNING), true)) && (await becomes(sw(EVENING), false)) && (await becomes(community, true)) && (await becomes(shop, false)), "opened again: the same as it was left");
  say((await page.evaluate(() => localStorage.getItem("walk:asked"))) === "3" || Number(await page.evaluate(() => localStorage.getItem("walk:asked"))) <= 3, `the browser's own question was asked ${await page.evaluate(() => localStorage.getItem("walk:asked"))} times in all`);
  say(errors.length === 0, `nothing broke in the page${errors.length ? `: ${errors.join("; ")}` : ""}`);

  if (width !== 360) {
    for (const s of ["#reminders", "#alerts"]) {
      if (await page.locator(s).count()) printMockCheck(await checkMock(page, s, { pixels: true }), `${width} ${s}`);
      else say(false, `${s} is not on the page`);
    }
  }
  await ctx.close();
}

{
  console.log("\n== a browser that says no");
  const { ctx, page, at, sw } = await open(browser, { width: 390, height: 844, says: "denied" });
  await becomes(sw("Updates"), false);
  await sw("Updates").click();
  const said = page.getByText(/blocked/i);
  await said.first().waitFor({ timeout: 6000 }).catch(() => {});
  say((await said.count()) >= 1 && !(await on(sw("Updates"))) && at.settings.pushUpdates === false, "Updates stays off, nothing is saved, and its row says why");
  console.log("     it says:", (await said.allInnerTexts()).join(" | "));
  await page.screenshot({ path: path.join(STILLS, "390-4-blocked.png"), fullPage: true });
  await ctx.close();
}

{
  console.log("\n== an account from before, with Community on and no device");
  const { ctx, page, at, sw } = await open(browser, { width: 390, height: 844, at: house({ pushCommunity: true }) });
  say(await becomes(sw("Community notifications"), false), "Community says off: nothing would arrive");
  await sw("Shop").click();
  say((await becomes(sw("Shop"), true)) && (await becomes(sw("Community notifications"), true)), "the shop is turned on, and Community, asked for long ago, shows that it now arrives too");
  say(at.settings.pushCommunity === true && at.writes.filter((w) => w[0] === "profile").length === 1, "nothing was written but the shop");
  await ctx.close();
}

{
  console.log("\n== in Arabic");
  const { ctx, page } = await open(browser, { width: 390, height: 844, locale: "ar", at: house() });
  await page.getByRole("switch").nth(1).click();
  await page.locator('input[type="time"]').waitFor({ timeout: 6000 });
  await settle(page);
  const row = await page.evaluate(() => {
    const t = document.querySelector('input[type="time"]').getBoundingClientRect();
    const s = document.querySelectorAll('[role="switch"]')[1].getBoundingClientRect();
    return { mirrored: s.right < t.left, over: document.documentElement.scrollWidth - innerWidth };
  });
  say(row.mirrored && row.over <= 0, `the row mirrors, and nothing runs over (${JSON.stringify(row)})`);
  await page.screenshot({ path: path.join(STILLS, "390-5-arabic.png"), fullPage: true });
  await ctx.close();
}

await browser.close();
console.log(bad ? `\n${bad} FAILED` : "\nall as they should be");
process.exit(bad ? 1 : 0);
