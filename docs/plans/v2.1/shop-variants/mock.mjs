#!/usr/bin/env node
// The shop's variants, drawn for his yes (2026-12-16): a product's choice on its own page, from the app's own
// product page on the native export (first with the change held in a patch, applied for one export; built since his
// "love it puish it out" of the same day). His word,
// 2026-12-15: "we will now add variants. variants is going to be a same product but different type. (i.e colors,
// size, laminated etc)", with a picture of a shop's choice ("Color: Light Grey" over two pictures of a framed icon);
// his yes to the plan's calls 1 to 3, 2026-12-16: "Yes to all three" (docs/plans/v2.1/shop-variants.md).
//
//   node docs/plans/v2.1/shop-variants/mock.mjs [<export>]
//
// The product is the shop's own two Christ flags, Greek and Russian (one flag in two designs, sold today as two
// products), drawn as one product with two choices: Style, shown by each type's own photo, and Size, in words.
// Their photos, price, rating and the shop's config are the main web's own, read at the shot (public reads, by
// curl). The second size (90 x 150 cm at $34.99) is a sample, to show a size in words and a type with its own
// price: the shop sells 60 x 90 cm alone today. The product's description and dimensions are left out (each was
// written for one flag), and its reviews are answered empty (no shot reaches them), so no reader's name is in a
// picture. Nothing else is changed: every other part of the page is the export's own.
//
// Writes img/1-phone.jpg (the choice on its main type, Greek and 60 x 90 cm, the bar at the foot naming it),
// img/2-phone-chosen.jpg (Russian and 90 x 150 cm chosen: the bar's price and name follow), img/3-computer.jpg (1280
// wide, Russian chosen: the choice beside the price, the gallery on its photo). Each is held to checkMock before it is kept. PROBE=<folder> writes the whole
// page instead, for the chat's own eyes.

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
const CACHE = fs.mkdtempSync(path.join(os.tmpdir(), "shop-variants-"));
const curl = (url, file) => execFileSync("curl", ["-sS", "-m", "40", "--fail", url, "-o", file]);
const json = (url) => {
  const file = path.join(CACHE, `${Buffer.from(url).toString("hex").slice(-40)}.json`);
  curl(url, file);
  return JSON.parse(fs.readFileSync(file, "utf8"));
};

// ---- the main web's own: the two flags, the shop's config, the catalogue (for the page's set), demand
const greek = json(`${SITE}/api/shop/catalog/product/greek-christ-flag`);
const russian = json(`${SITE}/api/shop/catalog/product/russian-christ-flag`);
const config = json(`${SITE}/api/shop/catalog/config`);
const catalogue = json(`${SITE}/api/shop/catalog/products?limit=60`);
const reviews = { ...json(`${SITE}/api/shop/catalog/reviews?product=greek-christ-flag`), reviews: [] };

// ---- one product, two choices, four types (docs/plans/v2.1/shop-variants.md, the catalog's new fields)
const g = greek.product;
const rMedia = russian.product.media.map((m, i) => ({ ...m, sort_order: g.media.length + i, is_primary: false }));
const greekPic = g.media[0].id;
const russianPic = rMedia[0].id;
const SIZES = ["60 x 90 cm", "90 x 150 cm"];
const type = (style, size, n) => ({
  id: `type-${style.toLowerCase()}-${n}`,
  options: { Style: style, Size: size },
  label: `${style} · ${size}`,
  price_cents: size === SIZES[1] ? 3499 : null,
  inventory_status: g.inventory_status,
  quantity_available: null,
  sku: null,
  media_id: style === "Greek" ? greekPic : russianPic,
  is_default: style === "Greek" && size === SIZES[0],
  position: (style === "Greek" ? 0 : 2) + n,
});
const product = {
  ...g,
  title: "Christ Flag",
  subtitle: null,
  description_md: null,
  dimensions: null,
  media: [...g.media, ...rMedia],
  options: [
    { name: "Style", values: ["Greek", "Russian"] },
    { name: "Size", values: SIZES },
  ],
  variants: [type("Greek", SIZES[0], 0), type("Greek", SIZES[1], 1), type("Russian", SIZES[0], 0), type("Russian", SIZES[1], 1)],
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
  const type = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".avif": "image/avif", ".webp": "image/webp" }[ext] ?? "application/octet-stream";
  return route.fulfill({ path: file, contentType: type });
}

fs.mkdirSync(IMG, { recursive: true });
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
let ok = true;
try {
  for (const [label, viewport, mobile] of [["phone", { width: 390, height: 844 }, true], ["computer", { width: 1280, height: 860 }, false]]) {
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
    await serveLikeTheShell(ctx, OUT, {});
    // Registered after the shell's own, so they answer first (Playwright runs routes last-registered first).
    await ctx.route(`${SITE}/**`, mainWeb);
    await ctx.route(`${MEDIA}**`, photo);
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await go(page, "/shop/icons/detail?slug=greek-christ-flag");
    const picker = page.locator("[data-variant-picker]:visible").first();
    await picker.waitFor({ state: "visible", timeout: 30000 });
    await page.waitForTimeout(2500);
    const still = async (name) => {
      const file = path.join(IMG, `${name}.jpg`);
      await sharp(await page.screenshot({ type: "png" })).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
      console.log(`  still: ${path.relative(ROOT, file)}`);
    };
    // What the drawing changes, measured where it stands: on a phone the choice under the title and the bar at the
    // foot; on a computer the purchase column, the choice above the price.
    const held = async (what) => {
      for (const sel of mobile ? ["header [data-variant-picker]", "[data-foot-bar]"] : ["aside"]) {
        ok = printMockCheck(await checkMock(page, sel), `the shop's variants: ${what} (${sel})`) && ok;
      }
    };

    if (process.env.PROBE) {
      await page.screenshot({ path: path.join(process.env.PROBE, `${label}-whole.png`), fullPage: true, scale: "css" });
      await ctx.close();
      continue;
    }
    // The choice brought up as a reader scrolls to it: its last line just above the bar at the foot (a phone), or
    // the purchase column under the top bars (a computer); then its pictures, which load as they come near.
    const bring = async () => {
      await page.evaluate((phone) => {
        if (phone) {
          const pick = document.querySelector("header [data-variant-picker]");
          const bar = document.querySelector("[data-foot-bar]");
          const gap = bar.getBoundingClientRect().top - 20 - pick.getBoundingClientRect().bottom;
          window.scrollTo(0, window.scrollY - gap);
        } else {
          const aside = document.querySelector("aside");
          window.scrollTo(0, aside.getBoundingClientRect().top + window.scrollY - 140);
        }
      }, mobile);
      await page.waitForFunction(() => [...document.querySelectorAll("[data-variant-picker] img")].filter((i) => i.offsetParent).every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 20000 });
      await page.waitForTimeout(800);
    };

    if (mobile) {
      await bring();
      await held("the main type, on a phone");
      await still("1-phone");
      await picker.getByRole("button", { name: "Russian" }).tap();
      await picker.getByRole("button", { name: "90 x 150 cm" }).tap();
      await page.waitForTimeout(900);
      await bring();
      await held("Russian and 90 x 150 cm chosen, on a phone");
      await still("2-phone-chosen");
    } else {
      // Russian chosen, so the gallery beside the choice shows the switch.
      await picker.getByRole("button", { name: "Russian" }).click();
      await page.waitForTimeout(900);
      await bring();
      await held("Russian chosen, beside the price, on a computer");
      await still("3-computer");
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
