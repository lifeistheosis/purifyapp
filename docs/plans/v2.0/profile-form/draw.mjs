// The Community profile's form without floating boxes: drawn for his yes (2.0). Build 103 note 4,
// the owner, 2026-12-05, on Verified clergy: "update this uk design it shouldn't have floating
// unoptimized boxes or buttons"; with notes 1 and 2's places (the Favorite verse's book list, the
// link's platform chooser), which the same screen holds.
//
// Drawn from the app's own export, nothing by hand. The export is built from the draft in
// draft.patch (the app's own pieces: the house's sheet, its one search field, the patron chooser's
// rows, the Bible's grouped list), opened as the apps open it (scripts/lib/shell-server.mjs) by a
// stand-in signed-in reader with a stand-in profile, at 390 by 844. Four screens: the form at
// Verified clergy with the save bar docked, the clergy form's sheet, the book's sheet, the
// platform's sheet. checkMock is run on each changed part (contrast on every palette, 44px
// targets, stripes, sparkle, rays, em dashes, mirroring, cut words).
//
//   node docs/plans/v2.0/profile-form/draw.mjs <folder> <export built from draft.patch>
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { BY_EYE, checkMock, printMockCheck } from "../../../../scripts/mock-check.mjs";
import { NATIVE_UA, ORIGIN, go, serveLikeTheShell } from "../../../../scripts/lib/shell-server.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const OUT = path.resolve(process.argv[2] ?? "profile-form-stills");
const EXPORT = path.resolve(process.argv[3] ?? "out");
fs.mkdirSync(OUT, { recursive: true });

// The app's own sans, from the export's stylesheets, for the drawing's few lines of words.
const css = fs
  .readdirSync(path.join(EXPORT, "_next/static/chunks"))
  .filter((f) => f.endsWith(".css"))
  .map((f) => fs.readFileSync(path.join(EXPORT, "_next/static/chunks", f), "utf8"))
  .join("\n");
const faces = (css.match(/@font-face\{font-family:DM Sans;[^}]*\}/g) ?? []).map((f) => f.replaceAll("url(../media/", "url(/_next/static/media/")).join("\n");
if (!faces) throw new Error("the export's stylesheets hold no DM Sans");

// A stand-in signed-in reader: the export's one Supabase project, a session that does not expire.
function standInReader() {
  const dir = path.join(EXPORT, "_next", "static", "chunks");
  const found = new Set();
  for (const f of fs.readdirSync(dir)) if (f.endsWith(".js")) for (const m of fs.readFileSync(path.join(dir, f), "utf8").matchAll(/https:\/\/([a-z0-9-]+)\.supabase\.co/g)) found.add(m[0]);
  if (found.size !== 1) throw new Error(`one Supabase project expected, found ${found.size}`);
  const server = [...found][0];
  const user = { id: "00000000-0000-4000-8000-000000000000", email: "reader@example.com", aud: "authenticated", role: "authenticated", app_metadata: {}, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" };
  const session = { access_token: "walk", refresh_token: "walk", token_type: "bearer", expires_in: 3600, expires_at: Math.floor(Date.now() / 1000) + 86_400 * 365, user };
  return { server, user, jar: JSON.stringify([{ name: `sb-${new URL(server).hostname.split(".")[0]}-auth-token`, value: JSON.stringify(session) }]) };
}
const cosmetics = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null };
// Plain sample words: a reader with a verse, one link, no clergy request yet.
const PROFILE = {
  handle: "reader", name: "A reader", avatar: null, verified: false, tier: null, joinedAt: "2026-01-01T00:00:00Z",
  bio: null, status: null, patronSaint: null, favoriteVerse: { ref: "john/3/16", label: "John 3:16", href: "/bible/john/3/" }, cosmetics, badges: [], posts: [], parish: null,
  private: false, postsHidden: false, nameDay: null, nowReading: null, clergy: null, links: [],
  saved: cosmetics, subscribed: false, handleChangedAt: null,
  settings: { parish: null, private: false, hidePosts: false, hideJoined: false, showNowReading: false, calendar: "new", pushCommunity: false, showStreak: false },
  nextNameDay: null, allBadges: [], hiddenBadges: [], socialLinks: [{ k: "instagram", v: "reader" }],
  clergyRequest: { status: "none", rank: null, jurisdiction: null, parish: null, note: null },
};
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const json = (route, body) => route.fulfill({ status: 200, headers: cors, contentType: "application/json", body: JSON.stringify(body) });

const STILLS = [
  { file: "form.png", title: "The form", line: "Verified clergy is one row; the save bar sits on the tab bar" },
  { file: "clergy.png", title: "Ask for the seal", line: "The form in the app's sheet: rank as rows, one group of fields, Send at its foot" },
  { file: "book.png", title: "Favorite verse: Book", line: "The patron saint's chooser, for the books, in the Church's order" },
  { file: "platform.png", title: "A link's platform", line: "The same sheet, each with its mark, in place of Android's grey list" },
];

const reader = standInReader();
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;
try {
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
  await ctx.addInitScript(({ jar }) => {
    try {
      localStorage.setItem("purify:onboarded", "99");
      localStorage.setItem("purify:whatsNewSeen", "99");
      localStorage.setItem("purify.supabase.auth", jar);
    } catch {}
  }, { jar: reader.jar });
  await serveLikeTheShell(ctx, EXPORT, {});
  for (const at of ["https://purifyapp.net/**", "https://purifyapp.onrender.com/**"]) {
    await ctx.route(at, (route) => {
      const req = route.request();
      const url = new URL(req.url());
      if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
      if (url.pathname === "/api/profile/me") return json(route, { profile: PROFILE });
      if (url.pathname === "/api/saints/patrons") return json(route, { patrons: [] });
      return json(route, {});
    });
  }
  await ctx.route(`${reader.server}/**`, (route) => {
    const req = route.request();
    if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors });
    if (new URL(req.url()).pathname === "/auth/v1/user") return json(route, reader.user);
    return json(route, []);
  });
  // Registered after the shell's, so it answers first: the drawing's own page and its stills.
  await ctx.route(`${ORIGIN}/__drawing/**`, (route) => {
    const name = path.basename(new URL(route.request().url()).pathname);
    if (name === "page.html") return route.fulfill({ contentType: "text/html", body: drawingPage() });
    return route.fulfill({ path: path.join(OUT, name), contentType: "image/png" });
  });

  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("pageerror", e.message.slice(0, 160)));
  await go(page, "/", { timeout: 60000 });
  await page.waitForTimeout(1200);
  await go(page, "/account/profile/edit/", { timeout: 60000 });
  await page.locator("#pe-status").waitFor({ timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  const check = async (selector, label) => {
    const result = await checkMock(page, selector, { pixels: true });
    if (!printMockCheck(result, label)) ok = false;
  };

  // 1. Something to save (a status), then the form at Verified clergy, the save bar on the tab bar.
  await page.locator("#pe-status").fill("Reading the Psalms");
  await page.locator("#pe-status").blur();
  await page.evaluate(() => {
    const clergy = document.querySelector('section[aria-labelledby="pe-clergy"]');
    const box = clergy.getBoundingClientRect();
    scrollTo(0, scrollY + box.bottom - innerHeight + 150);
  });
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(OUT, "form.png") });
  await check('section[aria-labelledby="pe-clergy"]', "390: Verified clergy, one row");
  await check('[role="region"][data-foot-bar]', "390: the save bar on the tab bar");

  // 2. The clergy form in the sheet, filled with plain sample words so Send stands ready.
  await page.locator('section[aria-labelledby="pe-clergy"] button[aria-haspopup="dialog"]').click();
  const dialog = page.locator('[role="dialog"]').last();
  await dialog.waitFor({ timeout: 10000 });
  await dialog.locator("input").nth(0).fill("Antiochian Archdiocese");
  await dialog.locator("input").nth(1).fill("St George");
  await dialog.locator("textarea").fill("My parish website lists me under Clergy.");
  await page.evaluate(() => document.activeElement?.blur());
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, "clergy.png") });
  await check('[role="dialog"]', "390: the clergy form's sheet");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);

  // 3. The book's sheet, John lit in the middle of it.
  await page.locator('button[data-book-choose]').scrollIntoViewIfNeeded();
  await page.locator('button[data-book-choose]').click();
  await page.locator('[role="dialog"] [data-book-list]').waitFor({ timeout: 10000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, "book.png") });
  await check('[role="dialog"]', "390: the book's sheet");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);

  // 4. The platform's sheet.
  await page.locator('button[data-platform-choose]').first().scrollIntoViewIfNeeded();
  await page.locator('button[data-platform-choose]').first().click();
  await page.locator('[role="dialog"] [data-platform-list]').waitFor({ timeout: 10000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, "platform.png") });
  await check('[role="dialog"]', "390: the platform's sheet");

  console.log("\nBy eye:");
  for (const line of BY_EYE) console.log(`  - ${line}`);

  // The drawing: the four stills two by two, in the app's sans on a plain dark ground.
  const sheet = await ctx.newPage();
  await sheet.setViewportSize({ width: 852, height: 900 });
  await sheet.goto(`${ORIGIN}/__drawing/page.html`, { waitUntil: "load" });
  await sheet.evaluate(() => document.fonts.ready);
  await sheet.screenshot({ path: path.join(OUT, "drawing.jpg"), fullPage: true, type: "jpeg", quality: 84 });
} finally {
  await browser.close();
}
console.log(JSON.stringify({ ok, out: OUT }));

function drawingPage() {
  const cell = (s) => `<div><h2>${s.title}</h2><p class="line">${s.line}</p><img src="${s.file}" alt=""></div>`;
  return `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Profile form, no floating boxes</title>
<style>
${faces}
:root { color-scheme: dark; }
body { margin: 0; background: #101113; color: #ecebe8; font-family: "DM Sans", system-ui, sans-serif; }
.wrap { padding: 26px 24px 30px; width: max-content; }
h1 { margin: 0; font-size: 22px; font-weight: 600; letter-spacing: -0.01em; }
.lede { margin: 6px 0 22px; font-size: 14px; color: #b9b7b2; }
.grid { display: grid; grid-template-columns: 390px 390px; gap: 28px 24px; }
h2 { margin: 0; font-size: 15px; font-weight: 600; }
.line { margin: 4px 0 10px; font-size: 13px; line-height: 1.4; color: #b9b7b2; max-width: 390px; }
img { display: block; width: 390px; border-radius: 26px; box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.12); }
</style>
<div class="wrap">
  <h1>Your Community profile: no floating boxes</h1>
  <p class="lede">The app's own screens, 390 wide. Notes 1, 2 and 4 of build 103, one design.</p>
  <div class="grid">${STILLS.map(cell).join("")}</div>
</div>`;
}
