#!/usr/bin/env node
/**
 * The admin's Catalogue and Stock, walked by tap: the real AdminShell (app/admin/shell-preview, open in development
 * only) on a pretend shop that keeps what it is told. No real shop is read or changed: every /api call is answered here.
 *
 *   npx next dev -p 3100        # with any NEXT_PUBLIC_SUPABASE_URL and _ANON_KEY set
 *   node scripts/shop-admin-walk.mjs <folder for the pictures> [http://localhost:3100]
 *
 * It buys, receives, recounts, takes back, edits, restores and searches; taps "I bought it" twice and wants one
 * purchase; recounts, then wants the editor opened on the new count; fails a save and wants the buttons back; and runs
 * checkMock on each view. Run it after a change to components/admin/shop/ or the Catalogue's part of tabs/ShopTab.tsx.
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

import { checkMock, printMockCheck, PALETTES } from "./mock-check.mjs";

const require = createRequire(import.meta.url);
const sharp = require("sharp");
const { chromium } = require("playwright");
const ROOT = path.resolve(import.meta.dirname, "..");
const out = process.argv[2] ?? path.join(ROOT, "test-results", "shop-admin-walk");
fs.mkdirSync(out, { recursive: true });
const B = `${process.argv[3] ?? "http://localhost:3100"}/admin/shell-preview`;
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const M = "/shop/media/";
const base = {
  subtitle: null,
  description_md: "A piece.",
  category: "jewelry",
  classification: "accessory",
  dispatch_min_days: 14,
  dispatch_max_days: 28,
  materials: null,
  dimensions: null,
  production_method: null,
  maker_name: null,
  country_of_origin: null,
  image_is_representative: false,
  subjects: [],
  store_id: null,
};
const P = (n, title, price, inv, qty, status, photo, more = {}) => ({
  ...base,
  id: id(n),
  slug: title.toLowerCase().replace(/[^a-z]+/g, "-"),
  title,
  price_cents: price,
  inventory_status: inv,
  quantity_available: qty,
  status,
  media: photo ? [{ media_url: photo, alt_text: title, sort_order: 0, is_primary: true }] : [],
  ...more,
});
const world = () => ({
  products: [
    P(1, "Three-Beam Byzantine Wall Cross", 1499, "ready_to_ship", 2, "published", M + "byzantine-three-beam-wall-cross.png"),
    P(2, "Prayer Rope with Cross and Tassel", 2995, "special_order", null, "published", M + "prayer-rope-blessing-cross-tassel.png"),
    P(3, "Eastern Orthodox Ring", 2999, "out_of_stock", 0, "published", M + "greek-33-knot-prayer-rope.png"),
    P(4, "Christ Flag, Greek", 2499, "special_order", null, "published", M + "greek-33-knot-prayer-rope.png"),
    P(5, "Orthodox Cross Beanie", 2499, "ready_to_ship", 3, "published", M + "prayer-rope-blessing-cross-tassel.png"),
    P(6, "Icon with a supplier photo", 3999, "special_order", null, "published", "https://img.kwcdn.com/x.jpg"),
    P(7, "A draft of a censer", 5999, "special_order", null, "draft", M + "byzantine-three-beam-wall-cross.png"),
    P(8, "A paused lamp", 4999, "special_order", null, "paused", M + "byzantine-three-beam-wall-cross.png"),
    P(9, "An old card", 499, "special_order", null, "archived", null),
  ],
  deleted: [{ ...P(10, "A deleted print", 999, "special_order", null, "archived", null), deleted_at: "2026-12-01T00:00:00Z" }],
  sourcing: [1, 2, 3, 5, 6, 7, 8]
    .map((n) => ({
      product_id: id(n),
      supplier_id: null,
      supplier_sku: null,
      supplier_cost_cents: 100 * n + 400,
      supplier_url: `https://www.temu.com/goods-${n}.html`,
      lead_time_days: null,
      stock_status: null,
      attribution_required: false,
      resale_rights_confirmed: true,
      packaging_notes: null,
      internal_notes: null,
    }))
    .concat([{ product_id: id(4), supplier_cost_cents: null, supplier_url: "https://www.temu.com/goods-4.html" }]),
  types: {
    [id(5)]: [
      { variantId: id(51), label: "Black", inStock: 3, status: "ready_to_ship" },
      { variantId: id(52), label: "White", inStock: 0, status: "special_order" },
      { variantId: id(53), label: "Bundle (Black + White)", inStock: 0, status: "special_order", priceCents: 4498 },
    ],
  },
  orders: [
    { id: id(90), key: id(2), qty: 5, paidCents: 4990, orderedAt: "2026-12-18T16:00:00Z", receivedAt: null },
    { id: id(91), key: id(77), qty: 1, paidCents: 300, orderedAt: "2026-12-10T16:00:00Z", receivedAt: null },
  ],
  // A buyer each of a flag, a paused lamp and a bundle at a price of its own.
  waiting: { [id(4)]: 1, [id(8)]: 1, [`${id(5)}:${id(53)}`]: 2 },
  sold: { [id(1)]: 2, [id(4)]: 1 },
  aside: {},
  back: {},
  posts: [],
  fail: false,
  slow: 0,
});
const stockOf = (w) => ({
  orders: w.orders,
  pieces: w.products
    .filter((p) => p.status === "published" || w.waiting[p.id])
    .flatMap((p) =>
      (w.types[p.id] ?? [{ variantId: null, label: null, inStock: p.quantity_available, status: p.inventory_status }]).map((t) => {
        const key = t.variantId ? `${p.id}:${t.variantId}` : p.id;
        return {
          key,
          productId: p.id,
          variantId: t.variantId,
          title: p.title,
          label: t.label,
          photo: p.media[0]?.media_url ?? null,
          status: t.status,
          inStock: t.inStock,
          soldLast30: w.sold[key] ?? 0,
          waiting: w.waiting[key] ?? 0,
          boxNeeds: 0,
          ...(w.aside[key] ? { aside: w.aside[key] } : {}),
          ...(w.back[key] ? { back: w.back[key] } : {}),
          unitCostCents: t.priceCents ? null : (w.sourcing.find((s) => s.product_id === p.id)?.supplier_cost_cents ?? null),
          priceCents: t.priceCents ?? p.price_cents,
          ...(p.status === "published" ? {} : { offSale: true }),
        };
      })
    ),
});
const setCount = (w, pid, vid, n) => {
  if (vid) {
    const t = w.types[pid].find((x) => x.variantId === vid);
    t.inStock = n;
    t.status = n > 0 ? "ready_to_ship" : "special_order";
  } else {
    const p = w.products.find((x) => x.id === pid);
    p.quantity_available = n;
    p.inventory_status = n > 0 ? "ready_to_ship" : "special_order";
  }
};
const b = await chromium.launch(fs.existsSync("/opt/pw-browsers/chromium") ? { executablePath: "/opt/pw-browsers/chromium" } : {});
const errs = [],
  fails = [],
  shots = {};
const ok = (c, w) => {
  if (!c) fails.push(w);
};
const open = async (hash, size = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, tweak = () => {}) => {
  const w = world();
  tweak(w);
  const p = await (await b.newContext({ colorScheme: "dark", ...size })).newPage();
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 220)));
  p.on("console", (m) => {
    if (m.type() === "error" && !/Failed to load resource|favicon|403|net::/.test(m.text())) errs.push("console: " + m.text().slice(0, 220));
  });
  await p.route("https://img.kwcdn.com/**", (r) =>
    r.fulfill({ path: path.join(ROOT, "public/shop/media/byzantine-three-beam-wall-cross.png"), contentType: "image/png" })
  );
  await p.route("**/api/**", async (r) => {
    if (w.gone && r.request().url().includes("/api/admin/shop/")) return r.abort();
    const q = r.request(),
      u = new URL(q.url()),
      j = (body, status = 200) => r.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
    const body = q.method() === "GET" ? null : q.postDataJSON?.();
    if (u.pathname === "/api/admin/shop/products") {
      if (q.method() === "GET")
        return j({
          products: w.products,
          deleted: w.deleted,
          sourcing: w.sourcing,
          stores: [],
          lastChecks: { [id(2)]: { outcome: "changed", cost_cents: 940, price_cents: 2995, created_at: "2026-12-22T00:00:00Z" } },
        });
      w.posts.push({ at: "products", method: q.method(), body });
      if (body.restore) {
        const d = w.deleted.find((x) => x.id === body.id);
        w.deleted = [];
        w.products.push({ ...d, status: "archived" });
      }
      return j({ ok: true, id: body.id });
    }
    if (u.pathname === "/api/admin/shop/stock") {
      if (q.method() === "GET") return j(stockOf(w));
      w.posts.push({ at: "stock", body });
      await new Promise((f) => setTimeout(f, w.slow));
      if (w.fail) return j({ error: "The database is resting." }, 500);
      const key = body.variant_id ? `${body.product_id}:${body.variant_id}` : body.product_id;
      if (body.action === "order")
        w.orders.unshift({
          id: id(100 + w.orders.length),
          key,
          qty: body.qty,
          paidCents: body.paid_cents,
          orderedAt: "2026-12-23T12:00:00Z",
          receivedAt: null,
        });
      if (body.action === "cancel") w.orders = w.orders.filter((o) => o.id !== body.order_id);
      if (body.action === "receive") {
        const o = w.orders.find((x) => x.id === body.order_id);
        o.receivedAt = "2026-12-23T13:00:00Z";
        const [pid, vid] = o.key.split(":");
        const s = stockOf(w).pieces.find((x) => x.key === o.key);
        // As the route: the buyers who wait have theirs first, and the shop sells what is left.
        const given = Math.min(o.qty, w.waiting[o.key] ?? 0);
        w.waiting[o.key] = (w.waiting[o.key] ?? 0) - given;
        w.aside[o.key] = (w.aside[o.key] ?? 0) + given;
        if (s) setCount(w, pid, vid, Math.max(0, s.inStock ?? 0) + o.qty - given);
        return j({ ok: true, given });
      }
      if (body.action === "back") {
        if (body.here) setCount(w, body.product_id, body.variant_id, Math.max(0, stockOf(w).pieces.find((x) => x.key === key).inStock ?? 0) + w.back[key]);
        w.back[key] = 0;
        return j({ ok: true });
      }
      if (body.action === "aside") {
        const given = Math.min(w.waiting[key], stockOf(w).pieces.find((x) => x.key === key).inStock);
        w.waiting[key] -= given;
        w.aside[key] = (w.aside[key] ?? 0) + given;
        setCount(w, body.product_id, body.variant_id, stockOf(w).pieces.find((x) => x.key === key).inStock - given);
        return j({ ok: true, given });
      }
      if (body.action === "recount") setCount(w, body.product_id, body.variant_id, body.count);
      return j({ ok: true });
    }
    return j({ error: "Forbidden" }, 403);
  });
  await p.goto(B, { waitUntil: "load", timeout: 60000 });
  await p.waitForSelector("[data-adm-view]");
  await p.waitForTimeout(1200);
  await p.evaluate((h) => {
    location.hash = h;
  }, hash);
  await p.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  await p.waitForSelector("[data-catalogue-board], [data-stock-board]", { timeout: 30000 });
  await p.waitForTimeout(900);
  return { p, w };
};
const row = (p, t) => p.locator("[data-adm-view] li button[aria-expanded]", { hasText: t }).first();
const btn = (p, n) => p.locator("[data-adm-view]").getByRole("button", { name: n, exact: true }).locator("visible=true").first();
const text = (p) => p.locator("[data-adm-view]").innerText();
const last = (w) => JSON.stringify(w.posts.at(-1)?.body ?? null);
const keep = async (p, n, check = true) => {
  await p.waitForTimeout(350);
  shots[n] = await p.screenshot();
  const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (wide > 0) errs.push(`${n}: ${wide}px too wide`);
  if (check) {
    const r = await checkMock(p, "[data-adm-view]", { palettes: PALETTES.slice(0, 1) });
    const f = r.failures ?? r.fails ?? r.findings ?? [];
    if ((r.ok ?? r.pass) === false || f.length) {
      fails.push(`checkMock ${n}`);
      printMockCheck(r, n);
    }
  }
};
const walks = {
  catalogue: async () => {
    const { p, w } = await open("#tab=shop");
    const t = await text(p);
    for (const s of [
      "Needs a look",
      "Sold out, so nobody can buy it.",
      "No cost written down",
      "The shop hides it: its photo is the supplier's.",
      "Temu now $9.40.",
      "Everything else",
      "Live 6",
      "Drafts 1",
      "Paused 1",
      "All 9",
      "Deleted 1",
      "Deals and shipping",
      "Marketplace",
      "Restock lines",
    ])
      ok(t.includes(s), `catalogue lacks: ${s}`);
    await keep(p, "1 catalogue");
    await row(p, "Three-Beam").tap();
    await p.waitForTimeout(250);
    await row(p, "Three-Beam").evaluate((e) => e.scrollIntoView({ block: "start" }));
    await p.evaluate(() => scrollBy(0, -90));
    await keep(p, "2 a piece open");
    await btn(p, "Count again").tap();
    await p.getByRole("button", { name: "One more on the shelf" }).locator("visible=true").tap();
    await btn(p, "Save").tap();
    await p.waitForTimeout(900);
    ok(last(w) === JSON.stringify({ action: "recount", product_id: id(1), variant_id: null, count: 3 }), "recount sent " + last(w));
    ok((await row(p, "Three-Beam").innerText()).includes("3 on the shelf"), "the row after a recount");
    await btn(p, "Edit this piece").tap();
    await p.waitForTimeout(500);
    await p.getByRole("dialog").getByRole("button", { name: "Edit", exact: true }).first().tap();
    await p.waitForTimeout(600);
    const vals = await p
      .getByRole("dialog")
      .locator("input")
      .evaluateAll((es) => es.map((e) => `${e.getAttribute("aria-label") ?? e.closest("label")?.innerText ?? ""}=${e.value}`));
    ok(
      vals.some((v) => /=3$/.test(v)) && !vals.some((v) => /(stock|count|how many|here).*=2$/i.test(v)),
      "the editor opened on an old count: " + vals.join(" | ").slice(0, 300)
    );
    shots["3 the editor"] = await p.screenshot();
    await p.keyboard.press("Escape");
    await p.waitForTimeout(400);
    await btn(p, "Buy more").tap();
    await p.getByRole("button", { name: "One more to buy" }).locator("visible=true").tap();
    await p.getByLabel("What you paid").locator("visible=true").fill("10.00");
    w.slow = 500;
    const before = w.posts.length;
    const buy = btn(p, "I bought them");
    await buy.dblclick({ delay: 20 }).catch(() => {});
    await p.waitForTimeout(1500);
    ok(w.posts.length === before + 1, `a double tap sent ${w.posts.length - before} purchases`);
    ok(last(w) === JSON.stringify({ action: "order", product_id: id(1), variant_id: null, qty: 2, paid_cents: 1000 }), "purchase sent " + last(w));
    w.slow = 0;
    ok((await text(p)).includes("On its way"), "the purchase shows on its way");
    await keep(p, "4 bought");
    await btn(p, "It arrived").tap();
    await p.waitForTimeout(900);
    ok((await row(p, "Three-Beam").innerText()).includes("5 on the shelf"), "it arrived: " + (await row(p, "Three-Beam").innerText()));
    await row(p, "Three-Beam").tap();
    await row(p, "Beanie").tap();
    await p.waitForTimeout(250);
    const bt = await text(p);
    ok(bt.includes("Black") && bt.includes("White"), "a piece with types names them");
    await btn(p, "Buy more").tap();
    await p.waitForTimeout(200);
    await btn(p, "White").tap();
    await btn(p, "I bought it").tap();
    await p.waitForTimeout(900);
    ok(last(w) === JSON.stringify({ action: "order", product_id: id(5), variant_id: id(52), qty: 1, paid_cents: null }), "a type bought " + last(w));
    await row(p, "Beanie").evaluate((e) => e.scrollIntoView({ block: "start" }));
    await p.evaluate(() => scrollBy(0, -90));
    await keep(p, "5 types");
    w.fail = true;
    await btn(p, "I didn't buy it").tap();
    await p.waitForTimeout(700);
    ok((await text(p)).includes("The database is resting."), "a failed save says so");
    ok(await btn(p, "I didn't buy it").isEnabled(), "the buttons come back after a failure");
    w.fail = false;
    // The network drops while a change is being saved: every read fails too, and the buttons still come back.
    w.gone = true;
    await btn(p, "I didn't buy it").tap();
    await p.waitForTimeout(900);
    ok((await text(p)).includes("the network dropped"), "a dropped network is said");
    ok(await btn(p, "I didn't buy it").isEnabled(), "the buttons come back after the network drops");
    w.gone = false;
    await btn(p, "I didn't buy it").tap();
    await p.waitForTimeout(900);
    ok(!(await text(p)).includes("the network dropped"), "and the words are gone once it saves");
    await p.context().close();
  },
  views: async () => {
    const { p, w } = await open("#tab=shop");
    await btn(p, "Drafts 1").tap();
    ok((await text(p)).includes("A draft, not in the shop yet"), "drafts");
    await row(p, "censer").tap();
    ok(!(await text(p)).includes("Count again"), "a draft holds no stock");
    await btn(p, "Paused 1").tap();
    ok((await text(p)).includes("Paused, not in the shop"), "paused");
    await btn(p, "All 9").tap();
    ok((await text(p)).includes("Archived, not in the shop"), "archived in All");
    await btn(p, "Deleted 1").tap();
    await row(p, "deleted print").tap();
    await btn(p, "Put it back").tap();
    await p.waitForTimeout(700);
    ok(w.posts.at(-1).body.restore === true && w.posts.at(-1).method === "PATCH", "restore sent");
    ok((await text(p)).includes("Restored"), "restore said");
    await btn(p, "Live 6").tap();
    await p.getByPlaceholder("Search pieces").fill("flag");
    await p.waitForTimeout(200);
    ok((await p.locator("[data-catalogue-board] li button[aria-expanded]").count()) === 1, "search");
    await p.getByPlaceholder("Search pieces").fill("");
    await btn(p, "Add a piece").tap();
    await p.waitForTimeout(250);
    await keep(p, "6 add a piece");
    await p.getByRole("button", { name: /^By hand/ }).tap();
    await p.waitForTimeout(500);
    ok((await p.getByRole("dialog").innerText()).includes("New product"), "by hand opens the editor");
    await p.keyboard.press("Escape");
    await p.waitForTimeout(400);
    await btn(p, "Add a piece").tap();
    await p.getByRole("button", { name: /^From a link/ }).tap();
    await p.waitForTimeout(500);
    ok((await p.getByRole("dialog").innerText()).includes("Import a product"), "from a link opens the import");
    await p.keyboard.press("Escape");
    await p.waitForTimeout(400);
    await p.locator("[data-adm-view] li button", { hasText: "Deals and shipping" }).tap();
    await p.waitForTimeout(500);
    ok((await text(p)).includes("The Catalogue"), "a way back from Deals");
    await btn(p, "The Catalogue").tap();
    await p.waitForTimeout(500);
    ok((await text(p)).includes("Needs a look"), "back to the list");
    await p.context().close();
  },
  stock: async () => {
    const { p, w } = await open("#tab=stock");
    const t = await text(p);
    for (const s of [
      "To buy",
      "On its way",
      "On the shelf",
      "Do next",
      "1 buyer is waiting",
      "5 coming",
      "A piece no longer in the shop",
      "You could fill the shelf",
    ])
      ok(t.includes(s), `stock lacks: ${s}`);
    await keep(p, "7 stock");
    // What he buys by is read whole, and a bundle never borrows the cost of one.
    const lines = (await row(p, "Bundle (Black + White)").innerText()).split("\n");
    ok(lines.includes("Bundle (Black + White)") && lines.includes("2 buyers are waiting"), "the type's name on a line of its own: " + lines.join(" / "));
    ok((await row(p, "A paused lamp").innerText()).includes("1 buyer is waiting. Not on sale now"), "a buyer of a paused piece is in sight");
    await row(p, "Bundle (Black + White)").tap();
    await p.waitForTimeout(250);
    const open53 = await text(p);
    ok(open53.includes("Not written down") && !open53.includes("You keep"), "a bundle's cost is not guessed");
    await row(p, "Bundle (Black + White)").tap();
    await row(p, "Christ Flag").tap();
    await p.waitForTimeout(250);
    await keep(p, "8 to buy");
    await btn(p, "I bought it").tap();
    await p.waitForTimeout(900);
    ok(last(w).includes('"action":"order"') && last(w).includes(id(4)), "bought from Stock " + last(w));
    ok((await p.locator("[data-stock-board] [role=group] button").first().getAttribute("aria-label")).startsWith("To buy: 3"), "the flag is off the list, the bundle and the lamp still on it");
    // It arrives, and it is the waiting buyer's: the shop never has it to sell.
    await row(p, "Christ Flag").tap();
    await btn(p, "It arrived").tap();
    await p.waitForTimeout(900);
    ok((await text(p)).includes("One is put aside for the buyer who waited. Post it from Orders."), "an arrival says whose it is");
    ok(w.products.find((x) => x.id === id(4)).quantity_available === 0, "and the shop has none to sell: " + w.products.find((x) => x.id === id(4)).quantity_available);
    await row(p, "no longer in the shop").tap();
    await btn(p, "I didn't buy it").tap();
    await p.waitForTimeout(800);
    ok(last(w) === JSON.stringify({ action: "cancel", order_id: id(91) }), "taken back " + last(w));
    ok(!(await text(p)).includes("no longer in the shop"), "it is gone");
    await p.getByRole("button", { name: /^On the shelf:/ }).tap();
    await p.waitForTimeout(300);
    await row(p, "Three-Beam").tap();
    await btn(p, "Edit this piece").tap();
    await p.waitForTimeout(1600);
    ok((await p.getByRole("dialog").innerText()).includes("Three-Beam"), "Edit from Stock opens the piece");
    ok(p.url().includes("tab=shop"), "in the Catalogue");
    await p.keyboard.press("Escape");
    await p.waitForTimeout(1200);
    ok(p.url().includes("tab=stock"), "closing it comes back to Stock: " + p.url().split("#")[1]);
    // Deleted from there, he stays in the Catalogue, and the next piece he closes takes him nowhere.
    await p.getByRole("button", { name: /^On the shelf:/ }).tap();
    await p.waitForTimeout(300);
    await row(p, "Three-Beam").tap();
    await btn(p, "Edit this piece").tap();
    await p.waitForTimeout(1600);
    await p.getByRole("dialog").getByRole("button", { name: /^Delete/ }).first().tap();
    await p.waitForTimeout(500);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(500);
    await row(p, "Beanie").tap();
    await btn(p, "Edit this piece").tap();
    await p.waitForTimeout(500);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(900);
    ok(p.url().includes("tab=shop"), "closing another piece stays in the Catalogue: " + p.url().split("#")[1]);
    await p.context().close();
  },
  aside: async () => {
    // One on the shelf, and a buyer who waits.
    const { p, w } = await open("#tab=stock", undefined, (x) => (x.waiting[id(1)] = 1));
    ok((await p.locator("[data-stock-board] li button[aria-expanded]").first().innerText()).includes("Three-Beam"), "what is here for a buyer comes first");
    await row(p, "Three-Beam").tap();
    await p.waitForTimeout(250);
    await keep(p, "9 here for a buyer");
    await btn(p, "Put it aside").tap();
    await p.waitForTimeout(900);
    ok(last(w) === JSON.stringify({ action: "aside", product_id: id(1), variant_id: null }), "put aside " + last(w));
    ok(!(await p.locator("[data-stock-board] li button[aria-expanded]").first().innerText()).includes("Three-Beam"), "nobody waits for it now");
    await p.getByRole("button", { name: /^On the shelf:/ }).tap();
    await p.waitForTimeout(300);
    await row(p, "Three-Beam").tap();
    ok((await text(p)).includes("1 more put aside for a buyer"), "the shelf says what is a buyer's");
    await p.context().close();
  },
  refund: async () => {
    // One a refunded order never got: he says where it is.
    const { p, w } = await open("#tab=stock", undefined, (x) => (x.back = { [id(1)]: 1, [id(4)]: 1 }));
    const first = () => p.locator("[data-stock-board] li button[aria-expanded]").first();
    ok((await first().innerText()).includes("From an order you refunded"), "what a refund left is in sight, first");
    await row(p, "Three-Beam").tap();
    await p.waitForTimeout(250);
    await keep(p, "10 back from a refund");
    const had = w.products.find((x) => x.id === id(1)).quantity_available;
    await btn(p, "Put it back").tap();
    await p.waitForTimeout(900);
    ok(last(w) === JSON.stringify({ action: "back", product_id: id(1), variant_id: null, here: true }) && w.products.find((x) => x.id === id(1)).quantity_available === had + 1, "put back on the shelf " + last(w));
    ok((await row(p, "Christ Flag").innerText()).includes("1 buyer is waiting") || (await row(p, "Christ Flag").innerText()).includes("From an order"), "the other still asks");
    await row(p, "Christ Flag").tap();
    await p.waitForTimeout(250);
    await btn(p, "It isn't here").tap();
    await p.waitForTimeout(900);
    ok(last(w).includes('"here":false'), "or it is not here " + last(w));
    ok((await row(p, "Christ Flag").innerText()).includes("Buy 1"), "so the buyer who waits is to buy for again");
    await p.context().close();
  },
  desk: async () => {
    const size = { viewport: { width: 1280, height: 860 }, deviceScaleFactor: 1.25 };
    const a = await open("#tab=shop", size);
    await row(a.p, "Three-Beam").click();
    await a.p.waitForTimeout(400);
    shots["desk catalogue"] = await a.p.screenshot();
    await btn(a.p, "Count again").click();
    await a.p.context().close();
    const s = await open("#tab=stock", size);
    await s.p.waitForTimeout(400);
    shots["desk stock"] = await s.p.screenshot();
    await s.p.context().close();
  },
};
await Promise.all(
  Object.entries(walks).map(async ([n, f]) => {
    try {
      await f();
    } catch (e) {
      fails.push(`${n} stopped: ${String(e).replace(/\s+/g, " ").slice(0, 330)}`);
    }
  })
);
await b.close();
console.log(fails.length ? "FAILS " + fails.length : "every step holds");
for (const f of fails) console.log(" -", f);
console.log("page errors", errs.length);
for (const e of [...new Set(errs)].slice(0, 6)) console.log("  ", e);
const ph = Object.keys(shots)
    .filter((n) => !n.startsWith("desk"))
    .sort(),
  G = 14;
if (ph.length)
  await sharp({ create: { width: G + 4 * 404, height: G + Math.ceil(ph.length / 4) * 858, channels: 3, background: "#5a5a5a" } })
    .composite(
      await Promise.all(
        ph.map(async (n, i) => ({ input: await sharp(shots[n]).resize({ width: 390 }).toBuffer(), left: G + (i % 4) * 404, top: G + Math.floor(i / 4) * 858 }))
      )
    )
    .png()
    .toFile(out + "/phone.png");
console.log(ph.join(" | "));
for (const n of ["desk catalogue", "desk stock"])
  if (shots[n])
    await sharp(shots[n])
      .resize({ width: 1280 })
      .png()
      .toFile(`${out}/${n.replace(" ", "-")}.png`);
process.exit(fails.length || errs.length ? 1 : 0);
