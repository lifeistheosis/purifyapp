// Pray Together's pictures, and its check, from a running website (`npx next dev -p 3149` in a copy).
//
//   node draw.mjs <copy> <port> before|after     the four pictures of that side
//   node draw.mjs <copy> <port> check            checkMock on the same four, on the seven palettes
//
// <copy> is a git worktree with its own node_modules: without held.patch for "before", with it for the rest.
// Everyone in the pictures is made up, and so is every number. Nothing leaves this machine: the campaign
// addresses are answered here, in the browser.
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const [copy, port, what] = process.argv.slice(2);
const require = createRequire(path.join(copy, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");

// Monday, January 25, 2027, six minutes past nine in New York.
const NOW = "2027-01-25T21:06:00-05:00";
const id = (n) => `aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa${n}`;
const one = (n, over) => ({
  id: id(n), for_whom: "living", starts_on: "2027-01-25", ends_at: `${over.ends_on}T23:59:00Z`, prayer_rule: null, prayer_id: null, status: "active",
  creator_handle: over.creator_name.toLowerCase(), created_at: "2027-01-25T14:00:00Z", place_country: null, place_name: null, mine: false, banner: null, ...over,
});
const ASKED = [
  one(2, { title: "For Maria before her operation", intention: "healing", subject_name: "Maria", details: "She goes into hospital on Thursday. Please remember her this week.", days: 7, ends_on: "2027-01-31", prayer_rule: "morning", prayer_id: "trisagion", creator_name: "John", prayed: 86, just_prayed: true }),
  one(3, { title: "For Peter's exams", intention: "study", subject_name: "Peter", details: "His finals begin on Monday.", days: 12, ends_on: "2027-02-05", creator_name: "Helen", prayed: 14 }),
  one(4, { title: "Thanksgiving for Sophia", intention: "thanksgiving", subject_name: "Sophia", details: "She came home safely.", days: 7, ends_on: "2027-01-31", prayer_rule: "psalter", prayer_id: "psalm-102", creator_name: "Mark", prayed: 0 }),
  one(1, { title: "Forty days for Nicholas", intention: "departed", for_whom: "departed", subject_name: "Nicholas", details: "Our father fell asleep in the Lord on Friday.", days: 40, starts_on: "2027-01-22", ends_on: "2027-03-02", creator_name: "Anna", prayed: 41 }),
];
const ANSWERS = {
  "/api/campaigns/open": { open: true, parts: { many: false, pictures: false } },
  "/api/campaigns/nine": { tonight: 312, last_night: 1204 },
  "/api/campaigns/circles": { circles: [], campaigns: [] },
  "/api/campaigns/mine": { signedIn: true, started: [], carried: [] },
  "/api/campaigns/state": { states: {} },
  "/api/campaigns": { campaigns: ASKED },
};
const BOARD = "/campaigns";
const MARIA = `/campaigns/detail?id=${id(2)}`;
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const COMPUTER = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--hide-scrollbars"] });

async function open(address, over) {
  const ctx = await browser.newContext({ colorScheme: "dark", timezoneId: "America/New_York", locale: "en-US", ...over });
  await ctx.addInitScript(() => {
    localStorage.setItem("purify:onboarded", "99");
    localStorage.setItem("purify:whatsNewSeen", "99");
    localStorage.setItem("purify:tour", JSON.stringify({ "2.0": "finished" }));
  });
  await ctx.route(/\/api\/campaigns(\/|\?|$)/, (route) => {
    const at = new URL(route.request().url()).pathname.replace(/\/$/, "");
    const campaign = ASKED.find((c) => at === `/api/campaigns/${c.id}`);
    const body = ANSWERS[at] ?? (campaign ? { campaign } : at.endsWith("/thread") ? { updates: [], comments: [], commentsOpen: true, signedIn: false, canUpdate: false, canComment: false } : null);
    return route.fulfill({ status: body ? 200 : 404, contentType: "application/json", body: JSON.stringify(body ?? { error: "Not found." }) });
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.log("  page error:", String(e).slice(0, 200)));
  await page.clock.setFixedTime(new Date(NOW));
  await page.goto(`http://localhost:${port}${address}`, { waitUntil: "load", timeout: 60_000 });
  await page.addStyleTag({ content: "nextjs-portal{display:none!important} html{scrollbar-gutter:auto!important}" });
  await page.locator("[data-campaign-board], [data-campaign-page]").first().waitFor({ timeout: 20_000 });
  await page.waitForTimeout(1500);
  if (process.env.MODE) await page.evaluate((m) => document.documentElement.setAttribute("data-reading-mode", m), process.env.MODE);
  await page.evaluate(() => Promise.all([...document.images].filter((i) => i.getBoundingClientRect().width > 0 && i.getBoundingClientRect().top < innerHeight).map((i) => i.decode().catch(() => {}))));
  await page.waitForTimeout(700);
  return { ctx, page };
}

const VIEWS = [
  ["board-phone", BOARD, "[data-campaign-board]", PHONE],
  ["page-phone", MARIA, "[data-campaign-page]", PHONE],
  ["board-computer", BOARD, "[data-campaign-board]", COMPUTER],
  ["page-computer", MARIA, "[data-campaign-page]", COMPUTER],
];

if (what === "check") {
  const { checkMock, printMockCheck } = await import(path.join(copy, "scripts/mock-check.mjs"));
  const done = await Promise.all(
    VIEWS.map(async ([name, address, selector, view]) => {
      const { ctx, page } = await open(address, { ...view, deviceScaleFactor: 1 });
      const result = await checkMock(page, selector, { pixels: true });
      await ctx.close();
      return [name, result];
    }),
  );
  for (const [name, result] of done) {
    const ok = printMockCheck(result, name);
    console.log(`== ${name}: ${ok ? "PASS" : "FAIL"}`);
    if (!ok) process.exitCode = 1;
  }
} else {
  const out = process.env.OUT ?? here;
  await Promise.all(
    VIEWS.map(async ([name, address, , view]) => {
      const { ctx, page } = await open(address, view);
      await sharp(await page.screenshot()).jpeg({ quality: 93, chromaSubsampling: "4:4:4" }).toFile(path.join(out, `${what}-${name}.jpg`));
      await ctx.close();
      console.log(`${what}-${name}`);
    }),
  );
}
await browser.close();
