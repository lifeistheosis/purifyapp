#!/usr/bin/env node
// The shop's variants walked as a buyer on the native export, with real taps at phone size (docs/plans/v2.1/
// shop-variants.md; his yes to the page, "love it puish it out"). The main web is answered here with the shop's own
// two Christ flags as one product with types (as mock.mjs draws it), and its checkout is answered with a refusal, so
// nothing is bought: the walk reads what the app SENDS.
//
//   node docs/plans/v2.1/shop-variants/walk.mjs [<export>]
//
// It fails on: a choice that changes nothing (the price, the bar's name, the gallery); Add to cart that puts a line
// without its type, or merges two types; the cart's checkout or Buy now sending no type, or another; the bar's name
// not going to the choice; a product with types keeping its card's quick add; a page error.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const OUT = path.resolve(process.argv[2] ?? path.join(ROOT, "out"));
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");
const { NATIVE_UA, serveLikeTheShell, go } = await import(pathToFileURL(path.join(ROOT, "scripts/lib/shell-server.mjs")).href);

const SITE = "https://purifyapp.net";
const MEDIA = "https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/shop-media/";
const CACHE = fs.mkdtempSync(path.join(os.tmpdir(), "shop-variants-walk-"));
const curl = (url, file) => execFileSync("curl", ["-sS", "-m", "40", "--fail", url, "-o", file]);
const json = (url) => {
  const file = path.join(CACHE, `${Buffer.from(url).toString("hex").slice(-40)}.json`);
  curl(url, file);
  return JSON.parse(fs.readFileSync(file, "utf8"));
};

const greek = json(`${SITE}/api/shop/catalog/product/greek-christ-flag`);
const russian = json(`${SITE}/api/shop/catalog/product/russian-christ-flag`);
const config = json(`${SITE}/api/shop/catalog/config`);
const catalogue = json(`${SITE}/api/shop/catalog/products?limit=60`);
const home = json(`${SITE}/api/shop/catalog/home`);
const reviews = { ...json(`${SITE}/api/shop/catalog/reviews?product=greek-christ-flag`), reviews: [] };

const g = greek.product;
const rMedia = russian.product.media.map((m, i) => ({ ...m, sort_order: g.media.length + i, is_primary: false }));
const SIZES = ["60 x 90 cm", "90 x 150 cm"];
const ID = { "Greek|0": "11111111-1111-4111-8111-111111111111", "Greek|1": "22222222-2222-4222-8222-222222222222", "Russian|0": "33333333-3333-4333-8333-333333333333", "Russian|1": "44444444-4444-4444-8444-444444444444" };
const type = (style, n) => ({
  id: ID[`${style}|${n}`],
  options: { Style: style, Size: SIZES[n] },
  label: `${style} · ${SIZES[n]}`,
  price_cents: n === 1 ? 3499 : null,
  inventory_status: g.inventory_status,
  quantity_available: null,
  sku: null,
  media_id: style === "Greek" ? g.media[0].id : rMedia[0].id,
  is_default: style === "Greek" && n === 0,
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
  variants: [type("Greek", 0), type("Greek", 1), type("Russian", 0), type("Russian", 1)],
};
const typed = (list) => list.map((p) => (p.slug === "greek-christ-flag" ? product : p));

const CORS = {
  "Access-Control-Allow-Origin": "https://localhost",
  "Access-Control-Allow-Credentials": "true",
  "Access-Control-Allow-Headers": "authorization, content-type, x-purify-client",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};
const sent = [];
async function mainWeb(route) {
  const req = route.request();
  const p = new URL(req.url()).pathname;
  if (req.method() === "OPTIONS") return route.fulfill({ status: 204, headers: CORS, body: "" });
  const send = (body, status = 200) => route.fulfill({ status, headers: { ...CORS, "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (p === "/api/shop/catalog/product/greek-christ-flag") return send({ ...greek, product });
  if (p === "/api/shop/catalog/config") return send(config);
  if (p === "/api/shop/catalog/products") return send({ ...catalogue, products: typed(catalogue.products) });
  if (p === "/api/shop/catalog/home") return send(Object.fromEntries(Object.entries(home).map(([k, v]) => [k, Array.isArray(v) && v[0]?.slug ? typed(v) : v])));
  if (p === "/api/shop/catalog/reviews") return send(reviews);
  if (p === "/api/shop/cart/insights") return send({ demand: {}, deals: {}, now: Date.now() });
  if (p === "/api/shop/checkout") {
    sent.push(JSON.parse(req.postData() || "{}"));
    return send({ error: "Not drawn: the walk buys nothing." }, 409);
  }
  return send({ error: "not drawn" }, 404);
}
async function photo(route) {
  const url = route.request().url();
  const file = path.join(CACHE, Buffer.from(url).toString("hex").slice(-60));
  try {
    if (!fs.existsSync(file)) curl(url, file);
  } catch {
    return route.fulfill({ status: 404, body: "" });
  }
  return route.fulfill({ path: file });
}

const results = [];
const ok = (name, cond, extra = "") => results.push(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? `  (${extra})` : ""}`);
const own = "/opt/pw-browsers/chromium";
const browser = await chromium.launch(fs.existsSync(own) ? { executablePath: own } : {});
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, colorScheme: "dark", isMobile: true, hasTouch: true, userAgent: NATIVE_UA, locale: "en-US", timezoneId: "America/New_York", reducedMotion: "reduce" });
  await ctx.addInitScript(() => {
    localStorage.setItem("purify:onboarded", "4");
    localStorage.setItem("purify:level", "practicing");
    localStorage.setItem("purify:background", "orthodox");
    localStorage.setItem("purify:whatsNewSeen", "99");
    window.androidBridge = { postMessage() {} };
    window.Capacitor = { getPlatform: () => "android", isNativePlatform: () => true };
  });
  await serveLikeTheShell(ctx, OUT, {});
  await ctx.route(`${SITE}/**`, mainWeb);
  await ctx.route(`${MEDIA}**`, photo);
  const page = await ctx.newPage();
  const errors = [];
  // The shell's own plugins are not in a browser: the stand-in Capacitor answers "not implemented" for them, as in
  // the other walks (scripts/mock-journal.mjs). Every other error fails the walk.
  page.on("pageerror", (e) => {
    if (/^"\w+" plugin is not implemented on android$/.test(e.message)) return;
    errors.push(e.message);
  });
  const cart = () => page.evaluate(() => JSON.parse(localStorage.getItem("purify:shop.cart") || "[]"));
  const bar = page.locator("[data-foot-bar]");

  await go(page, "/shop/icons/detail?slug=greek-christ-flag");
  const picker = page.locator("header [data-variant-picker]");
  await picker.waitFor({ state: "visible", timeout: 30000 });
  const price = async () => (await bar.locator("p").first().innerText()).trim();
  ok("opens on the main type: its price, and its name in the bar", (await price()) === "$24.99" && (await bar.innerText()).includes("Greek · 60 x 90 cm"), await price());

  // The bar's name goes to the choice.
  await bar.getByRole("button", { name: /Greek · 60 x 90 cm/ }).tap();
  await page.waitForTimeout(700);
  const inView = await picker.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return r.top >= 0 && r.top < window.innerHeight;
  });
  ok("a tap on the bar's name brings the choice up", inView);

  // A choice: the price, the name and the gallery follow.
  await picker.getByRole("button", { name: "Russian" }).tap();
  await picker.getByRole("button", { name: "90 x 150 cm" }).tap();
  await page.waitForTimeout(600);
  ok("Russian and 90 x 150 cm: the price and the bar's name follow", (await price()) === "$34.99" && (await bar.innerText()).includes("Russian · 90 x 150 cm"), await price());
  const shown = await page.evaluate(() => {
    const track = document.querySelector('[aria-label="Product images"], figure [class*="snap-x"]');
    if (!track) return -1;
    return Math.round(track.scrollLeft / track.clientWidth);
  });
  ok("the gallery shows the type's own photo", shown === product.media.length - 1, `slide ${shown}`);
  ok("the choices say what is chosen", (await picker.getByRole("button", { name: "Russian" }).getAttribute("aria-pressed")) === "true" && (await picker.innerText()).includes("Style: Russian"));

  // Add to cart: a line with its type, named.
  await bar.getByRole("button", { name: /Add to cart/ }).tap();
  await page.waitForTimeout(600);
  let lines = await cart();
  ok("Add to cart puts the type in the cart, named, at its price", lines.length === 1 && lines[0].variantId === ID["Russian|1"] && lines[0].title === "Christ Flag · Russian · 90 x 150 cm" && lines[0].priceCents === 3499, JSON.stringify(lines));
  await page.keyboard.press("Escape");
  await page.evaluate(() => window.scrollTo(0, 0));
  await picker.getByRole("button", { name: "Greek" }).tap();
  await picker.getByRole("button", { name: "60 x 90 cm" }).tap();
  await page.waitForTimeout(400);
  await bar.getByRole("button", { name: /Add to cart/ }).tap();
  await page.waitForTimeout(600);
  lines = await cart();
  ok("a second type is a second line, never merged", lines.length === 2 && lines.map((l) => l.variantId).sort().join() === [ID["Russian|1"], ID["Greek|0"]].sort().join(), JSON.stringify(lines.map((l) => [l.variantId, l.quantity])));
  await page.keyboard.press("Escape");

  // Buy now sends the type chosen.
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const agree = bar.locator('input[type="checkbox"]');
  await agree.check({ force: true });
  await bar.getByRole("button", { name: /Buy now/ }).tap();
  await page.waitForTimeout(900);
  const now = sent.find((b) => b.productSlug);
  ok("Buy now sends the type chosen, and never a price", !!now && now.variantId === ID["Greek|0"] && now.quantity === 1 && !/price|total|cents/i.test(JSON.stringify(now)), JSON.stringify(now));

  // The cart: its lines named by type, and its checkout sends each type.
  await go(page, "/shop/cart");
  await page.waitForTimeout(1500);
  const cartText = (await page.locator("main").innerText()).replace(/\s+/g, " ");
  ok("the cart names each line by its type", cartText.includes("Christ Flag · Russian · 90 x 150 cm") && cartText.includes("Christ Flag · Greek · 60 x 90 cm"));
  const tick = page.locator('main input[type="checkbox"]').first();
  if (await tick.count()) await tick.check({ force: true });
  const checkout = page.getByRole("button", { name: /Checkout|Check out|Continue to checkout|Pay/i }).first();
  await checkout.tap();
  await page.waitForTimeout(1200);
  const fromCart = sent.find((b) => Array.isArray(b.items));
  ok(
    "the cart's checkout sends each line's type",
    !!fromCart && fromCart.items.length === 2 && fromCart.items.every((i) => i.productSlug === "greek-christ-flag" && [ID["Russian|1"], ID["Greek|0"]].includes(i.variantId)),
    JSON.stringify(fromCart),
  );

  // The shop's card: a product with types is chosen on its page, so its card has no quick add.
  await go(page, "/shop/category/all");
  await page.waitForTimeout(2500);
  const card = page.locator('a[aria-label="Christ Flag"]').first();
  const hasCard = (await card.count()) > 0;
  const quick = await page.getByRole("button", { name: /Add Christ Flag to (your )?cart/i }).count();
  ok("a product with types keeps no quick add on its card", hasCard && quick === 0, hasCard ? `${quick} quick adds` : "no card found");

  ok("no page errors", errors.length === 0, errors.join(" | ").slice(0, 300));
  await ctx.close();
} catch (e) {
  ok(`stopped: ${String(e.message).split("\n")[0]}`, false);
} finally {
  await browser.close();
  fs.rmSync(CACHE, { recursive: true, force: true });
}
for (const r of results) console.log(r);
const failed = results.filter((r) => r.startsWith("FAIL")).length;
console.log(`${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
