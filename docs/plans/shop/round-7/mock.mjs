#!/usr/bin/env node
// The shop's round 7 (2026-12-18, docs/plans/shop/round-7.md), drawn on the shop's own pages at phone width with the
// live catalogue: item 1, a piece's arrival in dates (its page and the shop's cards), and item 2, the calm cart.
//
//   (SHOP_CHECKOUT_ENABLED=true npx next dev -p 3123 &) && node docs/plans/shop/round-7/mock.mjs [part] [base]
//
// part: "arrival" or "cart" (both when left out). Each picture is held to checkMock on the five reading palettes.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const PART = process.argv[2] ?? "all";
const BASE = process.argv[3] ?? "http://localhost:3123";
const IMG = path.join(HERE, "img");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const sharp = require("sharp");
const { checkMock, printMockCheck } = await import(pathToFileURL(path.join(ROOT, "scripts/mock-check.mjs")).href);

// The Russian Christ flag as the cart keeps a line (lib/shop/cart.ts), its words and picture as the shop serves them.
const FLAG = {"slug": "russian-christ-flag", "title": "Christ Flag, Russian", "priceCents": 2499, "currency": "usd", "imageUrl": "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/products/1789568248952-fldn3-image-removebg-preview-6.png", "imageAlt": "Russian Orthodox Christ Flag", "quantity": 1};

const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
fs.mkdirSync(IMG, { recursive: true });
let ok = true;
const shoot = async (page, name) => {
  const file = path.join(IMG, `${name}.jpg`);
  await sharp(await page.screenshot({ type: "png" })).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
  console.log(`  still: ${path.relative(ROOT, file)}`);
};
const check = async (page, sel, what) => {
  const r = await checkMock(page, sel);
  printMockCheck(r, what);
  if (r.failures.length) ok = false;
};
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, colorScheme: "dark", isMobile: true, hasTouch: true, locale: "en-US" });
  const page = await ctx.newPage();
  // The live shop's own settings (its free-shipping line, its offers, checkout open), so the pictures are the shop
  // as a buyer meets it; a dev machine cannot read them.
  const live = await (await fetch("https://purifyapp.net/api/shop/catalog/config")).json();
  await page.route("**/api/shop/catalog/config", (route) => route.fulfill({ json: live }));
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  // The motion notice stays closed for the pictures (the reader's own choice, kept on the device).
  await page.addInitScript(() => {
    try {
      localStorage.setItem("purify.motion.notice", "1");
    } catch {}
  });

  if (PART === "all" || PART === "arrival") {
    await page.goto(`${BASE}/shop/icons/russian-christ-flag`, { waitUntil: "load", timeout: 180000 });
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
    const row = page.locator("[data-arrival]");
    await row.waitFor({ state: "visible", timeout: 120000 });
    await row.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(1500);
    console.log(`  the page says: ${(await row.innerText()).replace(/\n/g, " / ")}`);
    await check(page, "main", "item 1, a special order's page");
    await shoot(page, "1-arrival-page");

    await page.goto(`${BASE}/shop`, { waitUntil: "load", timeout: 180000 });
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
    const fresh = page.locator('section[aria-labelledby="shop-new-in"]');
    await fresh.waitFor({ state: "visible", timeout: 120000 });
    await fresh.evaluate((el) => el.scrollIntoView({ block: "start" }));
    await page.waitForTimeout(2500);
    await check(page, 'section[aria-labelledby="shop-new-in"]', "item 1, the shop's cards");
    await shoot(page, "1-arrival-cards");
  }

  if (PART === "all" || PART === "cart") {
    // A cart as a buyer's: the Russian Christ flag, as the round's walk had it.
    await page.goto(`${BASE}/shop/icons/russian-christ-flag`, { waitUntil: "load", timeout: 180000 });
    await page.locator("[data-arrival]").waitFor({ state: "visible", timeout: 120000 });
    await page.evaluate((ITEM) => {
      try {
        localStorage.setItem("purify:shop.cart", JSON.stringify([ITEM]));
      } catch {}
    }, FLAG);
    await page.goto(`${BASE}/shop/cart`, { waitUntil: "load", timeout: 180000 });
    await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
    await page.waitForTimeout(4000);
    await check(page, "main", "item 2, the cart");
    await shoot(page, "2-cart");
    // And scrolled to its summary, where Check out is.
    await page.getByRole("button", { name: /Check out|Checkout/ }).first().evaluate((el) => el.scrollIntoView({ block: "center" }));
    await page.waitForTimeout(800);
    await shoot(page, "2-cart-summary");
  }

  if (errors.length) {
    ok = false;
    console.log(`  page errors: ${errors.join(" | ")}`);
  }
  await ctx.close();
} finally {
  await browser.close();
}
console.log(ok ? "Every check passed." : "A check failed: the drawing is not sent.");
process.exit(ok ? 0 : 1);
