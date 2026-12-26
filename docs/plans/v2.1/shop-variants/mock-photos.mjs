#!/usr/bin/env node
// Photos per style, drawn for his yes (2026-12-17): the product page's gallery showing only the chosen style's
// photos, from the app's own product page on the native export. His word, 2026-12-17, over the editor's Photos with
// a black and a silver bracelet: "allow me to assign certain photo to a certain style (if there are multiple styles
// enabled)"; his yes to the plan and its SQL: "Yes, build it" (docs/plans/v2.1/shop-variants.md, "Photos per style").
//
//   node docs/plans/v2.1/shop-variants/mock-photos.mjs [<export>]
//
// The product is the shop's own two Christ flags drawn as one with a Style choice, as the variants' own drawings
// (mock.mjs here): the Greek flag's three photos given to Greek, the Russian flag's one to Russian. Their photos,
// words, price, rating and the shop's config are the main web's own, read at the shot (public reads, by curl). The
// product's description and dimensions are left out (each was written for one flag), and its reviews are answered
// empty, so no reader's name is in a picture. Every other part of the page is the export's own.
//
// Writes img/8-photos-phone-greek.jpg (a phone, Greek chosen: its three photos, the bar at the foot naming it),
// img/9-photos-phone-russian.jpg (Russian chosen: its one photo, no dots) and img/10-photos-wide.jpg (1280 wide,
// Greek chosen: the choice beside the gallery, whose strip holds the Greek photos alone). Each is held to checkMock
// before it is kept. PROBE=<folder> writes the whole page instead, with where its parts stand, for the chat's eyes.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const OUT = path.resolve(process.argv[2] ?? path.join(ROOT, "out"));
const IMG = path.join(HERE, "img");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const at = (p) => pathToFileURL(path.join(ROOT, p)).href;
const { NATIVE_UA, serveLikeTheShell, go } = await import(at("scripts/lib/shell-server.mjs"));
const { checkMock, printMockCheck } = await import(at("scripts/mock-check.mjs"));

const SITE = "https://purifyapp.net";
const MEDIA = "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/";
const CACHE = fs.mkdtempSync(path.join(os.tmpdir(), "shop-photo-styles-"));
const curl = (url, file) => execFileSync("curl", ["-sS", "-m", "40", "--fail", url, "-o", file]);
const json = (url) => {
  const file = path.join(CACHE, `${Buffer.from(url).toString("hex").slice(-40)}.json`);
  curl(url, file);
  return JSON.parse(fs.readFileSync(file, "utf8"));
};

// ---- the main web's own: the two flags, the shop's config, the catalogue (for the page's set)
const greek = json(`${SITE}/api/shop/catalog/product/greek-christ-flag`);
const russian = json(`${SITE}/api/shop/catalog/product/russian-christ-flag`);
const config = json(`${SITE}/api/shop/catalog/config`);
const catalogue = json(`${SITE}/api/shop/catalog/products?limit=60`);
const reviews = { ...json(`${SITE}/api/shop/catalog/reviews?product=greek-christ-flag`), reviews: [] };

// ---- one product, one choice, each photo given to its style (the catalog's new field, option_value)
const g = greek.product;
const gMedia = g.media.map((m) => ({ ...m, option_value: { Style: "Greek" } }));
const rMedia = russian.product.media.map((m, i) => ({ ...m, sort_order: g.media.length + i, is_primary: false, option_value: { Style: "Russian" } }));
const type = (style, n) => ({
  id: `type-${style.toLowerCase()}`,
  options: { Style: style },
  label: style,
  price_cents: null,
  inventory_status: g.inventory_status,
  quantity_available: null,
  sku: null,
  media_id: null,
  is_default: n === 0,
  position: n,
});
const product = {
  ...g,
  title: "Christ Flag",
  subtitle: null,
  description_md: null,
  dimensions: null,
  media: [...gMedia, ...rMedia],
  options: [{ name: "Style", values: ["Greek", "Russian"] }],
  variants: [type("Greek", 0), type("Russian", 1)],
};
const detail = { ...greek, product };

const CORS = {
  "Access-Control-Allow-Origin": "https://localhost",
  "Access-Control-Allow-Credentials": "true",
  "Access-Control-Allow-Headers": "authorization, content-type, x-purify-client",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const asked = [];

async function mainWeb(route) {
  const req = route.request();
  const url = new URL(req.url());
  if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS, body: "" });
  const send = (body, status = 200) => route.fulfill({ status, headers: { ...CORS, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const p = url.pathname;
  if (p === "/api/shop/catalog/product/greek-christ-flag") return send(detail);
  if (p === "/api/shop/catalog/config") return send(config);
  if (p === "/api/shop/catalog/products") return send(catalogue);
  if (p === "/api/shop/catalog/reviews") return send(reviews);
  if (p === "/api/shop/cart/insights") return send({ demand: { "greek-christ-flag": 0 }, deals: {}, now: Date.now() });
  if (p === "/api/shop/product-view") return route.fulfill({ status: 204, headers: CORS, body: "" });
  asked.push(`${req.method()} ${p}`);
  return send({ error: "not drawn" }, 404);
}

async function photo(route) {
  const url = route.request().url();
  const file = path.join(CACHE, Buffer.from(url).toString("hex").slice(-60));
  if (!fs.existsSync(file)) curl(url, file);
  const ext = path.extname(new URL(url).pathname).toLowerCase();
  const kind = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".avif": "image/avif", ".webp": "image/webp" }[ext] ?? "application/octet-stream";
  return route.fulfill({ path: file, contentType: kind });
}

fs.mkdirSync(IMG, { recursive: true });
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;
try {
  // The wide screen is 960 tall so the app's own bar at the foot (on a tablet) stands clear of the gallery's strip.
  for (const [label, viewport, mobile] of [["phone", { width: 390, height: 844 }, true], ["wide", { width: 1280, height: 960 }, false]]) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 2, colorScheme: "dark", isMobile: mobile, hasTouch: mobile, userAgent: NATIVE_UA, locale: "en-US", timezoneId: "America/New_York", reducedMotion: "reduce" });
    await ctx.addInitScript(() => {
      // A reader past the welcome (as the other drawings set it: docs/plans/v2.1/fifty-13/mock.mjs).
      localStorage.setItem("purify:onboarded", "4");
      localStorage.setItem("purify:level", "practicing");
      localStorage.setItem("purify:background", "orthodox");
      localStorage.setItem("purify:whatsNewSeen", "99");
      window.androidBridge = { postMessage() {} };
      window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
    });
    const shell = {};
    await serveLikeTheShell(ctx, OUT, shell);
    // Registered after the shell's own, so they answer first (Playwright runs routes last-registered first). The
    // store build asks purifyapp.net (NEXT_PUBLIC_SITE_URL); an export built without it asks Render's own address
    // (lib/site.ts): both are answered alike.
    for (const site of [SITE, "https://purifyapp.onrender.com"]) await ctx.route(`${site}/**`, mainWeb);
    await ctx.route(`${MEDIA}**`, photo);
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    // Said only when the page does not come up: the app's other calls (campaigns, packs) are answered 404 here.
    const noise = [];
    page.on("console", (m) => m.type() === "error" && noise.push(`console: ${m.text().slice(0, 160)}`));
    page.on("requestfailed", (r) => noise.push(`failed: ${r.url().slice(0, 120)} (${r.failure()?.errorText})`));
    await go(page, "/shop/icons/detail/?slug=greek-christ-flag");
    const picker = page.locator("[data-variant-picker]:visible").first();
    await picker.waitFor({ state: "visible", timeout: 30000 }).catch(async (e) => {
      // What the page showed instead, for the chat's eyes, and why.
      const where = path.join(os.tmpdir(), `photo-styles-${label}-stuck.png`);
      await page.screenshot({ path: where, fullPage: true, scale: "css" });
      console.log(`  no choice on the page (${label}): ${where}; page errors: ${[...errors, ...noise].join(" | ") || "none"}; asked: ${asked.join(", ") || "none"}; not in the export: ${(shell.missing ?? []).filter((m) => !m.endsWith("__next._tree.txt")).join(", ") || "none"}; at ${page.url()}; shop files: ${(shell.asked ?? []).filter((a) => a.startsWith("/shop")).join(", ")}`);
      throw e;
    });
    await page.waitForTimeout(2500);

    if (process.env.PROBE) {
      // Where the parts stand on the page, for the framing of each shot.
      const at = await page.evaluate(() => {
        const box = (el) => (el ? (({ top, bottom, height }) => ({ top: Math.round(top + scrollY), bottom: Math.round(bottom + scrollY), height: Math.round(height) }))(el.getBoundingClientRect()) : null);
        const pick = [...document.querySelectorAll("[data-variant-picker]")].find((e) => e.offsetParent);
        const fixed = [...document.querySelectorAll("body *")].filter((e) => getComputedStyle(e).position === "fixed" || getComputedStyle(e).position === "sticky").map((e) => ({ tag: e.tagName.toLowerCase(), cls: String(e.className).slice(0, 40), ...box(e) })).filter((b) => b.height > 20);
        return { figure: box(document.querySelector("main figure")), picker: box(pick), bar: box(document.querySelector("[data-foot-bar]")), fixed, inner: innerHeight };
      });
      console.log(`  ${label}: ${JSON.stringify(at)}`);
      await page.screenshot({ path: path.join(process.env.PROBE, `photos-${label}-whole.png`), fullPage: true, scale: "css" });
      await ctx.close();
      continue;
    }
    const still = async (name) => {
      const file = path.join(IMG, `${name}.jpg`);
      await sharp(await page.screenshot({ type: "png" })).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
      console.log(`  still: ${path.relative(ROOT, file)}`);
    };
    // What the drawing changes, measured where it stands: the gallery, and on a phone the bar at the foot that
    // names the style; on a computer the purchase column beside it.
    const held = async (what) => {
      for (const sel of mobile ? ["main figure", "[data-foot-bar]"] : ["main figure", "aside"]) {
        ok = printMockCheck(await checkMock(page, sel), `photos per style: ${what} (${sel})`) && ok;
      }
    };
    // The gallery brought up as a reader scrolls to it: on a phone between the bars at the top and the bar at the
    // foot (which names the style chosen; the choice itself is under the gallery, past the screen); on a wide screen
    // under the bars at the top, the choice beside it.
    const frame = async () => {
      await page.evaluate((phone) => {
        const head = Math.max(0, ...[...document.querySelectorAll("body *")]
          .filter((e) => getComputedStyle(e).position === "sticky" && e.offsetHeight > 20 && e.getBoundingClientRect().top < 120)
          .map((e) => e.getBoundingClientRect().bottom));
        const fig = document.querySelector("main figure").getBoundingClientRect();
        const foot = phone ? document.querySelector("[data-foot-bar]").getBoundingClientRect().top : innerHeight;
        const gap = phone ? Math.max(8, (foot - head - fig.height) / 2) : 16;
        window.scrollTo(0, window.scrollY + fig.top - head - gap);
      }, mobile);
      await page.waitForTimeout(700);
    };
    // Every photo of the gallery on the screen, loaded (the others wait for a swipe, as the app's own do); and the
    // photos the gallery holds, said in the log beside the picture.
    const settle = async (style) => {
      await page.waitForFunction(() => [...document.querySelectorAll("main figure img")].filter((i) => {
        const r = i.getBoundingClientRect();
        return i.offsetParent && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight;
      }).every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 20000 });
      await page.waitForTimeout(900);
      const shown = await page.$$eval("main figure [aria-label] img:not([alt=''])", (imgs) => imgs.map((i) => i.alt));
      console.log(`  ${style} chosen: the gallery holds ${shown.length} (${shown.join(", ")})`);
    };
    const choose = async (style) => {
      await picker.scrollIntoViewIfNeeded();
      const button = picker.getByRole("button", { name: style });
      if (mobile) await button.tap();
      else await button.click();
      await page.waitForTimeout(900);
    };

    if (mobile) {
      await frame();
      await settle("Greek");
      await held("Greek chosen, on a phone");
      await still("8-photos-phone-greek");
      await choose("Russian");
      await frame();
      await settle("Russian");
      await held("Russian chosen, on a phone");
      await still("9-photos-phone-russian");
    } else {
      await frame();
      await settle("Greek");
      await held("Greek chosen, the choice beside the gallery, on a wide screen");
      await still("10-photos-wide");
    }
    if (errors.length) { ok = false; console.log(`  page errors: ${errors.join(" | ")}`); }
    await ctx.close();
  }
} finally {
  await browser.close();
  fs.rmSync(CACHE, { recursive: true, force: true });
}
if (asked.length) console.log(`  asked of the main web and not drawn: ${[...new Set(asked)].join(", ")}`);
console.log(ok ? "Every check passed." : "A check failed: the drawing is not sent.");
process.exit(ok ? 0 : 1);
