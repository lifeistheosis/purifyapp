// The notifications revamp, drawn for his yes (his word, 2026-12-18; the plan is ./README.md).
//
// Drawn from the app's own exports, nothing by hand: the bell as it is (build 113's code) and the bell built from
// ./held.patch, each opened as the apps open it (scripts/lib/shell-server.mjs) at 390 by 844, signed in as a
// stand-in reader whose notices, videos and shop are sample answers from the website. Stills: the bell before and
// after, a row part way through its swipe, the row gone with Undo, and Settings' Notifications. checkMock runs on
// each part drawn.
//
//   node docs/plans/v2.1/notifications-revamp/draw.mjs <folder> <export before> <export after>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

import { checkMock, printMockCheck } from "../../../../scripts/mock-check.mjs";
import { NATIVE_UA, go, serveLikeTheShell } from "../../../../scripts/lib/shell-server.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

const OUT = path.resolve(process.argv[2] ?? "notifications-stills");
const BEFORE = path.resolve(process.argv[3] ?? "out");
const AFTER = path.resolve(process.argv[4] ?? "out");
fs.mkdirSync(OUT, { recursive: true });

const READER = "00000000-0000-4000-8000-000000000000";
const now = Date.now();
const ago = (minutes) => new Date(now - minutes * 60_000).toISOString();
const notice = (id, kind, actor_name, minutes, extra = {}) => ({
  id, kind, actor_name, actor_handle: actor_name.toLowerCase(), post_id: "p1", reply_id: null, excerpt: null,
  read_at: minutes > 600 ? ago(minutes - 5) : null, created_at: ago(minutes), ...extra,
});
const NOTICES = [
  notice("n1", "like", "Maria", 20),
  notice("n2", "reply", "Elias", 45, { excerpt: "Thank you, this helped me pray this morning." }),
  notice("n3", "like", "John", 70),
  notice("n4", "like", "Anna", 95),
  notice("n5", "share", "Sophia", 60 * 20),
  notice("n6", "prayed", "Anna", 60 * 22, { post_id: null }),
  notice("n7", "follow", "Paul", 60 * 70, { post_id: null }),
];
const VIDEOS = [
  { id: "sample-1", title: "What the Creed says, line by line", published: ago(60 * 3), picture: "/art/councils.v2.webp" },
  { id: "sample-0", title: "How the Psalter is prayed", published: ago(60 * 24 * 9), picture: "/art/chants.v2.webp" },
];
const PIECES = [{ slug: "sample-rope", name: "Wool prayer rope, 100 knots", published: ago(60 * 26) }];
const PROFILE = { id: READER, handle: "reader", displayName: "Reader", settings: { pushCommunity: true, pushShop: false, pushUpdates: false } };

const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;

async function open(exportDir) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    colorScheme: "dark",
    isMobile: true,
    hasTouch: true,
    userAgent: NATIVE_UA,
    reducedMotion: "reduce",
    timezoneId: "UTC",
  });
  const session = JSON.stringify({ access_token: "walk", token_type: "bearer", user: { id: READER, email: "reader@example.com", created_at: "2026-01-01T00:00:00Z", identities: [], user_metadata: {} } });
  const kept = JSON.stringify({ user: READER, reminders: { kind: "subscribed", times: { morning: "07:00", evening: "21:00" } }, community: true });
  await ctx.addInitScript(
    ([s, k]) => {
      try {
        localStorage.setItem("purify:onboarded", "99");
        localStorage.setItem("purify:whatsNewSeen", "2.0");
        localStorage.setItem("sb-walk-auth-token", s);
        localStorage.setItem("purify:notificationsKept", k);
      } catch {}
    },
    [session, kept],
  );
  await serveLikeTheShell(ctx, exportDir, {});
  const json = (body) => ({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify(body) });
  await ctx.route("https://purifyapp.net/**", (route) => {
    const req = route.request();
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    const url = new URL(req.url());
    if (url.pathname === "/api/community/notifications" && req.method() === "GET") return route.fulfill(json({ notifications: NOTICES, unread: 4 }));
    if (url.pathname === "/api/notifications/videos") return route.fulfill(json({ videos: VIDEOS }));
    if (url.pathname === "/api/shop/new") return route.fulfill(json({ pieces: PIECES }));
    if (url.pathname === "/api/profile/me") return route.fulfill(json({ profile: PROFILE }));
    return route.fulfill(json([]));
  });
  for (const at of ["https://purifyapp.onrender.com/**", "https://*.supabase.co/**"]) {
    await ctx.route(at, (route) => (route.request().method() === "OPTIONS" ? route.fulfill({ status: 204, headers: cors }) : route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: "[]" })));
  }
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("pageerror", e.message.slice(0, 160)));
  return { ctx, page };
}

const settle = async (page) => {
  await page.waitForFunction(() => document.documentElement.dataset.launch === "ready", null, { timeout: 20000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
};

async function openBell(page) {
  await go(page, "/", { timeout: 60000 });
  await settle(page);
  await page.locator('button[aria-label^="Notifications"]').filter({ visible: true }).first().click();
  await page.locator('[role="dialog"]').filter({ visible: true }).first().waitFor({ timeout: 15000 });
  await page.waitForTimeout(1800);
}

/** A finger from the row's middle toward its start, held at `dx`, or let go. */
async function swipe(page, cdp, row, dx, release) {
  const box = await row.boundingBox();
  const y = Math.round(box.y + box.height / 2);
  const x0 = Math.round(box.x + box.width * 0.6);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x0, y }] });
  for (let i = 1; i <= 8; i++) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x0 - (dx * i) / 8, y }] });
    await page.waitForTimeout(16);
  }
  if (release) await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
}

try {
  // Before: the bell as build 113 has it.
  {
    const { ctx, page } = await open(BEFORE);
    await openBell(page);
    await page.screenshot({ path: path.join(OUT, "bell-before.png") });
    await ctx.close();
  }
  // After: the new bell, a row part way through its swipe, the row gone with Undo, and Settings.
  {
    const { ctx, page } = await open(AFTER);
    const cdp = await ctx.newCDPSession(page);
    await openBell(page);
    await page.screenshot({ path: path.join(OUT, "bell-after.png") });
    if (!printMockCheck(await checkMock(page, '[role="dialog"]', { pixels: true }), "390: the new bell")) ok = false;
    // The sheet drawn up to its full height by its grabber; then a swipe; then its foot: the history, where 2.0 now stands.
    const grab = await page.locator("[data-sheet-panel] .cursor-grab").filter({ visible: true }).first().boundingBox();
    const gx = Math.round(grab.x + grab.width / 2);
    const gy = Math.round(grab.y + 10);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: gx, y: gy }] });
    for (let i = 1; i <= 10; i++) {
      await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: gx, y: gy - ((gy - 30) * i) / 10 }] });
      await page.waitForTimeout(16);
    }
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(OUT, "bell-full.png") });
    const row = page.locator('[data-bell-day="today"] li').nth(1);
    await swipe(page, cdp, row, 130, false);
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(OUT, "bell-swipe.png") });
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await page.waitForTimeout(800);
    await swipe(page, cdp, row, 260, true);
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(OUT, "bell-removed.png") });
    await page.waitForTimeout(5500);
    await page.evaluate(() => {
      const box = [...document.querySelectorAll('[role="dialog"] *')].find((el) => el.scrollHeight > el.clientHeight + 4 && getComputedStyle(el).overflowY !== "visible");
      if (box) box.scrollTop = box.scrollHeight;
    });
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(OUT, "bell-history.png") });
    await page.keyboard.press("Escape");
    await go(page, "/account/notifications/", { timeout: 60000 });
    await settle(page);
    await page.locator("#alerts").waitFor({ timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(OUT, "settings-after.png") });
    if (!printMockCheck(await checkMock(page, "#alerts", { pixels: true }), "390: Settings, Notifications, the alerts")) ok = false;
    await ctx.close();
  }
} finally {
  await browser.close();
}
console.log(ok ? "every check passed" : "a check failed");
process.exit(ok ? 0 : 1);
