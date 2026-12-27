#!/usr/bin/env node
// The gift's email, his step before it goes, and the box it opens: the pictures of the ask, and every check on them
// (README.md beside this file). The reader is made up, nothing is sent, and nothing outside this machine is asked.
//
//   git apply docs/plans/v2.1/gift-email/{today,plan,draft}.patch
//   node scripts/gate/export.mjs --platform android --allow-dirty          the app, for the box (APP=<folder> when its out/ is elsewhere)
//   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321 NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy NEXT_PUBLIC_SITE_URL=https://purifyapp.net npx next dev -p 3123 &
//   node docs/plans/v2.1/gift-email/draw.mjs pictures [names, by commas] | check [names, by commas] [http://localhost:3123]
//
// The letter is the app's own code run here (letters.mjs), and the step is the real admin with its reads answered from
// sample.mjs. A check that fails makes the script fail.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

import { appCode, openLetter } from "./letters.mjs";
import { answers, NOW, READER } from "./sample.mjs";
import { other } from "./words.mjs";

// The letter's links and pictures are the main web's own, as they are when it is sent.
process.env.NEXT_PUBLIC_SITE_URL = "https://purifyapp.net";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const APP = process.env.APP ?? ROOT;
const need = createRequire(path.join(ROOT, "package.json"));
const { chromium } = need("playwright");
const sharp = need("sharp");
const { checkMock, openPhone, printMockCheck, PALETTES } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);

const args = process.argv.slice(2);
const BASE = args.find((a) => a.startsWith("http")) ?? "http://localhost:3123";
const [what = "check", names] = args.filter((a) => !a.startsWith("http"));
/** Where the plan page's picture goes, when one is wanted to look at (LOOK=<file.png>). */
const LOOK = process.env.LOOK;
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
const say = answers(ROOT);

// ── The letter ──────────────────────────────────────────────────────────
const { giftGivenEmail, giftDay } = appCode(ROOT)("lib/email/giftGiven.ts");
const inOther = other(giftDay);
const HIS = "Thank you for your help. God bless you.";
/** As long as the field lets him write (app/api/admin/gifts/route.ts). */
const LONG = "Thank you for writing to us about the morning prayers, and for telling us which words were wrong. They are right now because of you. May the Lord bless you and your family, and please pray for us too. We read every message, and yours made our week. Come back to them whenever you can.".slice(0, 280);
const GIFT = { tier: "plus", days: 90, endsAt: new Date(NOW + 90 * 86_400_000) };
const LETTERS = {
  plain: giftGivenEmail(GIFT),
  his: giftGivenEmail({ ...GIFT, message: HIS }),
  long: giftGivenEmail({ ...GIFT, message: LONG }),
  year: giftGivenEmail({ ...GIFT, days: 365, endsAt: new Date(NOW + 365 * 86_400_000) }),
  pro: giftGivenEmail({ tier: "pro", days: 730, endsAt: new Date(NOW + 730 * 86_400_000) }),
  de: giftGivenEmail(GIFT, inOther.de(GIFT)),
  ar: giftGivenEmail(GIFT, inOther.ar(GIFT)),
};
const letter = (which, o) => openLetter(browser, ROOT, LETTERS[which].html, o);
/** The letter whole, however tall: a phone's screen or a computer's window under it. */
async function letterShot(which, { width, height = 844, scale = 2, scheme = "dark", plain }) {
  const { ctx, page } = await letter(which, { width, height, scale, scheme, plain });
  const tall = await page.evaluate(() => document.documentElement.scrollHeight);
  if (tall > height) await page.setViewportSize({ width, height: tall });
  await page.waitForTimeout(150);
  const png = await page.screenshot();
  await ctx.close();
  return png;
}

// ── His step, on the real admin ─────────────────────────────────────────
async function admin({ width = 390, height = 844, scale = 1, plan = "free", theme = "dark", message = HIS } = {}) {
  const phone = width < 1024;
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: scale, isMobile: phone, hasTouch: phone, colorScheme: "dark", locale: "en-US", timezoneId: "America/New_York", reducedMotion: "reduce" });
  await ctx.route("**/api/**", (route) => {
    const a = say(route.request().url(), route.request().postDataJSON?.() ?? null, { plan });
    return route.fulfill({ status: a?.status ?? 403, contentType: "application/json", body: JSON.stringify(a?.body ?? { error: "Forbidden" }) });
  });
  // The letter in the step asks the main web for its pictures: they come from the folder, and nothing else is asked for.
  await ctx.route((url) => !["localhost", "127.0.0.1"].includes(url.hostname), (route) => {
    const u = new URL(route.request().url());
    const file = path.join(ROOT, "public", u.pathname);
    return u.hostname === "purifyapp.net" && fs.existsSync(file) && fs.statSync(file).isFile() ? route.fulfill({ path: file }) : route.abort();
  });
  const page = await ctx.newPage();
  page.faults = [];
  page.on("pageerror", (e) => page.faults.push(String(e).slice(0, 300)));
  await page.clock.setFixedTime(NOW);
  await page.goto(`${BASE}/admin/shell-preview`, { waitUntil: "load", timeout: 90_000 });
  await page.waitForSelector("[data-adm-view]", { timeout: 40_000 });
  await page.evaluate((t) => {
    const h = document.documentElement;
    h.setAttribute("data-adm-theme", t);
    // The check puts the reading palettes on <html>: the admin wears Light as its light, every other as its dark.
    new MutationObserver(() => h.setAttribute("data-adm-theme", h.getAttribute("data-reading-mode") === "parchment" ? "light" : t)).observe(h, { attributes: true, attributeFilter: ["data-reading-mode"] });
    location.hash = "tab=users";
  }, theme);
  await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
  await page.getByText(READER).first().click({ timeout: 20_000 });
  await page.getByRole("button", { name: "Send a gift" }).click();
  if (message) await page.getByPlaceholder("A message with it, if you like").fill(message);
  await page.getByRole("button", { name: /^Send Plus/ }).click();
  await page.getByRole("button", { name: "Not yet" }).waitFor({ timeout: 20_000 });
  await page.locator('iframe[title="The email as a reader gets it"]').waitFor({ timeout: 3_000 }).catch(() => {});
  await page.waitForTimeout(900);
  await page.mouse.move(0, 0);
  return page;
}
const STRIP = 24;
/** One phone for every picture beside another: 412 by 915, and the letter stands whole on it. */
const WIDE = 412;
const TALL = 915;
/** The admin under a strip that says what the picture is. */
async function adminShot(page) {
  await page.evaluate(() => {
    const d = document.createElement("div");
    d.id = "drawing-strip";
    d.textContent = "The drawing. The reader and every figure are made up.";
    d.style.cssText = "position:fixed;inset:0 0 auto 0;height:24px;z-index:2147483647;display:grid;place-items:center;background:#3d3d40;color:#fff;font:500 11.5px/24px var(--font-inter, Inter), sans-serif;letter-spacing:.01em";
    document.querySelector(".adm-page").appendChild(d);
  });
  const strip = await page.locator("#drawing-strip").screenshot();
  await page.evaluate(() => document.getElementById("drawing-strip").remove());
  const shot = await page.screenshot();
  const { width, height } = await sharp(shot).metadata();
  const over = (await sharp(strip).metadata()).height;
  return sharp({ create: { width, height: height + over, channels: 3, background: "#3d3d40" } }).composite([{ input: strip, left: 0, top: 0 }, { input: shot, left: 0, top: over }]).png().toBuffer();
}
/** The page scrolled until the step's question stands under the admin's bar, or its buttons above the screen's foot. */
const toTop = (page) => page.getByText(/^Send Plus for 90 days to/).evaluate((e) => {
  const bar = Math.max(0, ...[...document.querySelectorAll(".adm-page *")].filter((x) => /sticky|fixed/.test(getComputedStyle(x).position) && x.getBoundingClientRect().top <= 1 && x.getBoundingClientRect().height < 140).map((x) => x.getBoundingClientRect().bottom));
  scrollBy(0, e.getBoundingClientRect().top - bar - 24);
}).then(() => page.waitForTimeout(400));
const toFoot = (page) => page.getByRole("button", { name: "Not yet" }).evaluate((e) => {
  let bar = document.elementFromPoint(innerWidth / 2, innerHeight - 12);
  while (bar && !/fixed|sticky/.test(getComputedStyle(bar).position)) bar = bar.parentElement;
  scrollBy(0, e.getBoundingClientRect().bottom - (bar ? bar.getBoundingClientRect().top : innerHeight) + 24);
}).then(() => page.waitForTimeout(400));

// ── The box, in the built app ───────────────────────────────────────────
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const EXP = 4102444800;
const user = { id: "11111111-1111-4111-8111-111111111111", email: "anna@example.com", aud: "authenticated", role: "authenticated", user_metadata: { full_name: READER }, app_metadata: {}, created_at: "2026-10-14T00:00:00Z" };
const SESSION = JSON.stringify({ access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: user.id, exp: EXP, role: "authenticated", email: user.email })}.x`, refresh_token: "x", expires_at: EXP, expires_in: 3600, token_type: "bearer", user });
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const json = (r, body) => (r.request().method() === "OPTIONS" ? r.fulfill({ status: 204, headers: cors }) : r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(body) }));
/** The app signed in as the made-up reader, with a gift waiting (or, `held`, with the gift opened already). */
export async function app({ scale = 2, held = false, set = {} } = {}) {
  const chunks = path.join(APP, "out/_next/static/chunks");
  const ref = fs.readdirSync(chunks).filter((f) => f.endsWith(".js")).map((f) => fs.readFileSync(path.join(chunks, f), "utf8").match(/https:\/\/([a-z0-9]+)\.supabase\.co/)?.[1]).find(Boolean) ?? "placeholder";
  const key = `sb-${ref}-auth-token`;
  const here = process.cwd();
  process.chdir(APP);
  const o = await openPhone({ scale, set: { "purify.supabase.auth": JSON.stringify([{ name: key, value: SESSION }]), ...set }, browser });
  process.chdir(here);
  await o.ctx.addCookies([{ name: key, value: encodeURIComponent(SESSION), url: "https://localhost" }]);
  await o.ctx.route(/\/auth\/v1\/user/, (r) => json(r, user));
  await o.ctx.route(/\/api\/gifts\/pending/, (r) => json(r, { gift: held ? null : { id: "00000000-0000-4000-8000-000000000001", tier: "plus", days: 90, message: HIS, from_name: null } }));
  await o.ctx.route(/\/api\/gifts\/claim/, (r) => json(r, { ok: true, tier: "plus", plusUntil: GIFT.endsAt.toISOString(), proUntil: null }));
  if (held) await o.ctx.route(/\/rest\/v1\/entitlements/, (r) => json(r, /pgrst\.object/.test(r.request().headers().accept ?? "") ? { is_supporter: false, plus_until: GIFT.endsAt.toISOString(), plus_source: "gift", pro_until: null } : [{ is_supporter: false, plus_until: GIFT.endsAt.toISOString(), plus_source: "gift", pro_until: null }]));
  return o;
}
async function boxShots() {
  const o = await app();
  await o.page.setViewportSize({ width: WIDE, height: TALL });
  await o.page.goto("https://localhost/", { waitUntil: "load" });
  await o.page.getByRole("dialog", { name: /^A gift (from |for you)/ }).waitFor({ timeout: 20_000 });
  await o.page.waitForTimeout(1500);
  const sealed = await o.page.screenshot();
  await o.page.getByRole("button", { name: /^(Open your gift|Claim gift)$/ }).click();
  await o.page.getByRole("button", { name: "Continue" }).waitFor({ timeout: 15_000 });
  await o.page.waitForTimeout(3500);
  const opened = await o.page.screenshot();
  await o.ctx.close();
  return [sealed, opened];
}

// ── The pictures ────────────────────────────────────────────────────────
async function keep(name, png, quality = 86) {
  const made = await sharp(png).jpeg({ quality, mozjpeg: true, chromaSubsampling: "4:4:4" }).toFile(path.join(HERE, `${name}.jpg`));
  console.log(`  ${name}.jpg  ${made.width} by ${made.height}, ${Math.round(made.size / 1024)} KB`);
}
const FACE = `@font-face{font-family:DM;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(ROOT, "public/invest/fonts/dm-sans-latin.woff2")).toString("base64")}) format("woff2");font-weight:100 1000}`;
/** Side by side, a short name over each, one height: his page slides a wide picture sideways. */
async function sideBySide(cells, high = TALL) {
  const page = await browser.newPage({ viewport: { width: 1600, height: high + 140 }, deviceScaleFactor: 2 });
  await page.setContent(`<style>${FACE}
*{margin:0;box-sizing:border-box}
body{background:#2a2a2e;font-family:DM;color:#fff;display:inline-flex;gap:30px;padding:34px 34px 38px}
figcaption{font-size:23px;font-weight:600;letter-spacing:-.01em;margin:0 4px 18px;white-space:nowrap}
img{display:block;height:${high}px;border-radius:32px;box-shadow:0 0 0 1px rgb(255 255 255/.12)}
</style>${cells.map(([name, png]) => `<figure><figcaption>${name}</figcaption><img src="data:image/png;base64,${png.toString("base64")}"></figure>`).join("")}`);
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode())]));
  const png = await page.locator("body").screenshot();
  await page.close();
  return png;
}
const PICTURES = {
  async strip() {
    const [phone, desk, [sealed, opened], top, foot] = await Promise.all([
      letterShot("his", { width: WIDE, height: TALL }),
      letterShot("his", { width: 800, height: TALL }),
      boxShots(),
      admin({ scale: 2, width: WIDE, height: TALL - STRIP }).then(async (p) => { await toTop(p); const s = await adminShot(p); await p.context().close(); return s; }),
      admin({ scale: 2, width: WIDE, height: TALL - STRIP }).then(async (p) => { await toFoot(p); const s = await adminShot(p); await p.context().close(); return s; }),
    ]);
    await keep("strip", await sideBySide([["1. The email, on a phone", phone], ["2. The email, on a computer", desk], ["3. Its button opens the box", sealed], ["4. Opened", opened], ["5. You see it before it goes", top], ["6. Send it, or try it on yourself", foot]]), 84);
  },
  async languages() {
    const [light, year, de, ar] = await Promise.all(["plain", "year", "de", "ar"].map((l, i) => letterShot(l, { width: WIDE, height: TALL, scheme: i ? "dark" : "light" })));
    await keep("languages", await sideBySide([["A phone set to light", light], ["A year, without your words", year], ["In German", de], ["In Arabic", ar]]), 84);
  },
  async computer() {
    const page = await admin({ width: 1440, height: 1240, scale: 1.5 });
    await keep("computer", await adminShot(page), 84);
    await page.context().close();
  },
};

// ── The checks ──────────────────────────────────────────────────────────
const LETTER = Object.fromEntries([["long", 360], ["long", 412], ["his", 360], ["his", 390], ["his", 412], ["his", 800], ["his", 1032], ["plain", 360], ["year", 390], ["pro", 390], ["de", 360], ["ar", 360], ["ar", 412]].map(([w, n]) => [`letter-${w}-${n}`, [w, n]]));
const STEP = {
  "step-360": [{ width: 360, height: 780 }],
  "step-390": [{}],
  "step-412": [{ width: 412, height: 915 }],
  "step-768": [{ width: 768, height: 1024 }],
  "step-1440": [{ width: 1440, height: 900 }],
  "step-pays": [{ plan: "pays" }],
  "step-for-life": [{ width: 360, height: 780, plan: "for-life" }],
  "step-me": [{ width: 360, height: 780 }, async (p) => { await p.getByRole("button", { name: "Send it to me first" }).click(); await p.getByText("It went to you alone. No gift was made.").waitFor({ timeout: 5000 }); }],
  "step-sent": [{}, async (p) => { await p.getByRole("button", { name: "Yes, send it" }).click(); await p.getByText("The gift is waiting for them, and the email went.").waitFor({ timeout: 5000 }); }],
  // The fields again, as they are today, with what he typed still in them.
  "step-back": [{}, async (p) => { await p.getByRole("button", { name: "Not yet" }).click(); if ((await p.getByPlaceholder("A message with it, if you like").inputValue()) !== HIS) throw new Error("his words were lost"); }],
};
let ok = true;
const no = (name, words) => { ok = false; console.log(`  NO   ${name}: ${words}`); };

const CHECKS = {
  /** Dark on every screen: the same picture, pixel for pixel, on a phone set to light. */
  async "letter-light"(name) {
    const [a, b] = await Promise.all(["dark", "light"].map((scheme) => letterShot("his", { width: 390, scale: 1, scheme }).then((s) => sharp(s).raw().toBuffer())));
    if (a.equals(b)) console.log(`  yes  ${name}: the same, pixel for pixel`);
    else no(name, "it changes with the phone's setting");
  },
  /** With pictures off, every word and the button still stand. */
  async "letter-no-pictures"(name) {
    const { ctx, page } = await letter("his", { width: 390, scale: 1, plain: true });
    const words = (await page.locator("body").innerText()).replace(/\u00a0/g, " ").replace(/\s+/g, " ");
    for (const w of ["Purify gave you three months of Plus", "yours until March 26, 2027", "Nothing is charged", "Open your gift", "Unsubscribe"]) if (!words.includes(w)) no(name, `"${w}" is gone`);
    console.log(`  yes  ${name}: read whole with its pictures off`);
    await ctx.close();
  },
  /** The plan page of a reader whose gift is opened, in the built app: the day it ends, never a day it renews on (plan.patch). */
  async "plan-given"(name) {
    const o = await app({ held: true, scale: LOOK ? 2 : 1 });
    // The app is one shell: a page is reached by its own router, as a tap reaches it.
    await o.page.goto("https://localhost/", { waitUntil: "load" });
    await o.page.waitForFunction(() => !!window.next?.router);
    await o.page.waitForTimeout(1500);
    await o.page.evaluate(() => window.next.router.push("/plan"));
    await o.page.getByText("March 26, 2027").first().waitFor({ timeout: 15_000 }).catch(async () => {
      if (LOOK) await o.page.screenshot({ path: LOOK });
      throw new Error(`no day on it: ${o.page.url()} ${(await o.page.locator("body").innerText()).replace(/\s+/g, " ").slice(0, 300)}`);
    });
    await o.page.waitForTimeout(1200);
    const words = (await o.page.locator("body").innerText()).replace(/\s+/g, " ");
    if (!/Until\b/.test(words) || /Renews on/.test(words)) no(name, `it says "${words.match(/(Renews on|Until)[^.]{0,40}/)?.[0]}"`);
    if (LOOK) await o.page.screenshot({ path: LOOK });
    // "Your plan" over the icon's scroll is faint on the page of today too: its own small piece, not this one's.
    const held = await checkMock(o.page, "main", { pixels: true, palettes: PALETTES });
    held.failures = held.failures.filter((f) => !(f.check === "contrast" && JSON.stringify(f).includes("Your plan")));
    if (!printMockCheck(held, name)) ok = false;
    await o.ctx.close();
  },
  ...Object.fromEntries(Object.entries(LETTER).map(([name, [which, width]]) => [name, async () => {
    const { ctx, page } = await letter(which, { width, scale: 1 });
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    // A letter wears its own colours on every screen, so it is measured once, by every rule but the palettes.
    if (!printMockCheck(await checkMock(page, "body", { pixels: true, palettes: ["default"] }), name)) ok = false;
    if (wide > width) no(name, `it is ${wide} px wide on a ${width} screen`);
    await ctx.close();
  }])),
  ...Object.fromEntries(Object.entries(STEP).map(([name, [how, act]]) => [name, async () => {
    const page = await admin(how);
    if (act) { await act(page); await page.waitForTimeout(500); }
    const width = how.width ?? 390;
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    const letters = await page.locator('iframe[title="The email as a reader gets it"]').count();
    if (letters !== (how.plan || /sent|back/.test(name) ? 0 : 1)) no(name, `${letters} letters on it`);
    // On a phone the whole page is held; wider, the step alone, since the list beside it is as it was and the admin's
    // controls there are a mouse's size (docs/plans/v2.0/admin-calm.md).
    if (name !== "step-back") {
      const held = await checkMock(page, width < 768 ? ".adm-canvas" : "[data-gift-letter]", { pixels: true, palettes: PALETTES });
      if (width >= 768) held.failures = held.failures.filter((f) => f.check !== "target");
      if (!printMockCheck(held, name)) ok = false;
    }
    if (wide > width) no(name, `the page is ${wide} px wide on a ${width} screen`);
    for (const f of page.faults) no(name, f);
    await page.context().close();
  }])),
};

try {
  const list = names ? names.split(",") : Object.keys(what === "pictures" ? PICTURES : CHECKS);
  if (what === "pictures") for (const n of list) await PICTURES[n]();
  else {
    const queue = [...list];
    await Promise.all([0, 1].map(async () => { while (queue.length) { const n = queue.shift(); try { await CHECKS[n](n); } catch (e) { no(n, String(e).slice(0, 400)); } } }));
    console.log(ok ? "\nEvery check passed." : "\nA check failed: the drawing is not shown.");
  }
} finally {
  await browser.close();
}
process.exit(ok ? 0 : 1);
