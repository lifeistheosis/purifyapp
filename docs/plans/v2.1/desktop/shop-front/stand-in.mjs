#!/usr/bin/env node
// A stand-in for the shop's database, so that the built website can be walked whole: its pages carry the shop in them, as
// the live ones do, and a made-up reader is signed in. Nothing is asked of the real database, and nothing is ever sent to
// the live shop: its public catalogue is read once.
//
//   node docs/plans/v2.1/desktop/shop-front/stand-in.mjs 3199
//   then build and start the website with NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:3199 (how: README.md, "To run it again")
//
//   curl -X POST http://127.0.0.1:3199/states/live      the shop as it stands
//   curl -X POST http://127.0.0.1:3199/states/low       one icon sold out, the lead's among them, one with one left, one with two
//   curl -X POST http://127.0.0.1:3199/states/sale      the set and the many-pieces offer off by more, a piece at a lower price
//   curl -X POST http://127.0.0.1:3199/states/plain     no offers, no free shipping, nothing low
//   curl -X POST http://127.0.0.1:3199/states/n13       a larger shop, its new pieces made up from the ones there are: 13, a kind of five, a kind of one
//   curl -X POST http://127.0.0.1:3199/states/n17       17 (and n40: 40, in seven kinds)
//   curl -X POST http://127.0.0.1:3199/states/gone      17, a kind of five all sold out
//   curl -X POST http://127.0.0.1:3199/list/on | off    whether the reader gets the shop's email
import http from "node:http";

const PORT = Number(process.argv[2] ?? 3199);
const SITE = "https://purifyapp.net/api/shop/catalog";
const read = async (p) => {
  const res = await fetch(`${SITE}/${p}`);
  if (!res.ok) throw new Error(`the live shop did not answer ${p}: ${res.status}`);
  return res.json();
};
const [home, products, config] = await Promise.all([read("home"), read("products?limit=60"), read("config")]);
const LIVE = (products.products ?? products).map((p) => ({ ...p, status: "published" }));
const STORES = home.stores.map((s) => ({ ...s, status: "live" }));

const find = (re) => LIVE.find((p) => re.test(p.slug))?.slug;
const LEAD = find(/vladimir/);
const change = (rows, slug, more) => rows.map((p) => (p.slug === slug ? { ...p, ...more } : p));
/** A larger shop: so many of each kind, for sale, the real pieces first and made-up ones after them, each older than the
 *  last. A kind's sections: lib/shop/shelves.ts. `none` names the kinds with nothing left. */
const KIND = { icons: ["christ", "theotokos", "saints", "feasts"], crosses: ["crosses"], prayer: ["prayer_ropes", "prayer_corner", "incense"], accessories: ["jewelry", "apparel"], flags: ["flags"], home: ["home_decor"], books: ["books"] };
function larger(counts, none = []) {
  const day = (n) => new Date(Date.UTC(2026, 10, 30) - n * 86_400_000).toISOString();
  const rows = Object.entries(counts).flatMap(([kind, many]) => {
    const real = LIVE.filter((p) => KIND[kind].includes(p.category));
    const from = real.length ? real : LIVE.filter((p) => p.category === "crosses");
    return Array.from({ length: many }, (_, i) => {
      const p = from[i % from.length];
      const made = i >= real.length;
      const id = `00000000-0000-4000-9000-${String(Object.keys(KIND).indexOf(kind) * 100 + i).padStart(12, "0")}`;
      return { ...p, ...(made ? { id, slug: `${p.slug}-${kind}-${i + 1}`, title: `${p.title} ${i + 1}` } : {}), ...(real.length ? {} : { category: KIND[kind][0] }), inventory_status: none.includes(kind) ? "out_of_stock" : "ready_to_ship", quantity_available: null, turn: i };
    });
  });
  // Turn by turn, as a shop grows: no kind is all new or all old.
  return rows.sort((a, b) => a.turn - b.turn).map((p, at) => ({ ...p, created_at: day(at) }));
}
const FULL = { set: config.promotions?.setPercent, many: config.promotions?.multiBuy, free: config.freeShippingThresholdCents };
/** The shop in one state: its pieces, and its settings' row. */
const STATES = {
  live: { goods: LIVE, set: config.promotions?.setPercent, many: config.promotions?.multiBuy, free: config.freeShippingThresholdCents },
  low: {
    goods: change(change(change(LIVE, LEAD, { inventory_status: "out_of_stock" }), find(/hodegetria/), { inventory_status: "ready_to_ship", quantity_available: 1 }), find(/beanie/), { inventory_status: "ready_to_ship", quantity_available: 2 }),
    set: config.promotions?.setPercent, many: config.promotions?.multiBuy, free: config.freeShippingThresholdCents,
  },
  sale: { goods: change(LIVE, LEAD, { price_cents: 2499 }), set: 25, many: { minItems: 3, percent: 20 }, free: 3000 },
  plain: { goods: LIVE.map((p) => ({ ...p, quantity_available: null })), set: null, many: null, free: null },
  n13: { goods: larger({ icons: 4, crosses: 5, prayer: 3, flags: 1 }), ...FULL },
  n17: { goods: larger({ icons: 6, crosses: 5, prayer: 3, accessories: 2, flags: 1 }), ...FULL },
  n40: { goods: larger({ icons: 14, crosses: 9, prayer: 6, accessories: 5, flags: 4, home: 1, books: 1 }), ...FULL },
  gone: { goods: larger({ icons: 6, crosses: 5, prayer: 3, accessories: 2, flags: 1 }, ["crosses"]), ...FULL },
};
let state = STATES.live;
let onList = false;

const UID = "00000000-0000-4000-8000-000000000031";
const USER = { id: UID, email: "reader@example.com", aud: "authenticated", role: "authenticated", app_metadata: { provider: "google", providers: ["google"] }, identities: [{ provider: "google" }], user_metadata: { display_name: "Catherine" }, created_at: "2026-03-02T09:00:00Z" };
const settings = () => ({
  id: 1, free_shipping_threshold_cents: state.free, show_cart_demand: false,
  set_discount_enabled: state.set != null, set_discount_percent: state.set ?? 15,
  multi_buy_enabled: Boolean(state.many), multi_buy_min_items: state.many?.minItems ?? 3, multi_buy_percent: state.many?.percent ?? 10, multi_buy_steps: state.many?.steps ?? [],
});
const TABLES = {
  shop_products: () => state.goods,
  shop_stores: () => STORES,
  shop_settings: () => [settings()],
  shop_product_variants: () => state.goods.flatMap((p) => (p.variants ?? []).map((v) => ({ product_id: p.id, ...v }))),
  shop_product_media: () => state.goods.flatMap((p) => p.media.map((m) => ({ product_id: p.id, option_value: null, ...m }))),
  shop_product_subjects: () => state.goods.flatMap((p) => (p.subjects ?? []).map((s) => ({ product_id: p.id, ...s }))),
  profiles: () => [{ id: UID, display_name: "Catherine", avatar_url: "/art/parish.v2.webp", has_password: true }],
  email_preferences: () => (onList ? [{ user_id: UID, shop_offers: true, product_updates: false, community_digest: false, release_news: true, monthly_note: false, unsubscribe_token: "drawing" }] : []),
};
/** PostgREST's plain filters: eq, in, is, neq. Anything else is let through. */
function filtered(rows, q) {
  for (const [k, v] of q) {
    if (["select", "order", "limit", "offset", "on_conflict", "columns"].includes(k)) continue;
    const [, op, value] = /^(\w+)\.(.*)$/s.exec(v) ?? [];
    if (op === "eq") rows = rows.filter((r) => String(r[k]) === value);
    else if (op === "neq") rows = rows.filter((r) => String(r[k]) !== value);
    else if (op === "is") rows = rows.filter((r) => String(r[k] ?? null) === value);
    else if (op === "in") { const any = value.slice(1, -1).split(",").map((s) => s.replace(/^"|"$/g, "")); rows = rows.filter((r) => any.includes(String(r[k]))); }
  }
  const [by, way] = (q.get("order") ?? "").split(",")[0].split(".");
  if (by) rows = [...rows].sort((a, b) => (a[by] > b[by] ? 1 : a[by] < b[by] ? -1 : 0) * (way === "desc" ? -1 : 1));
  return q.get("limit") ? rows.slice(0, Number(q.get("limit"))) : rows;
}

const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*", "content-type": "application/json" };
http.createServer(async (req, res) => {
  const say = (code, body) => { res.writeHead(code, cors); res.end(body === undefined ? undefined : JSON.stringify(body)); };
  if (req.method === "OPTIONS") return say(204);
  const { pathname, searchParams } = new URL(req.url, "http://localhost");
  let sent = "";
  for await (const part of req) sent += part;
  const [, what, which] = pathname.split("/");
  if (what === "states" && STATES[which]) { state = STATES[which]; return say(200, { state: which }); }
  if (what === "list") { onList = which === "on"; return say(200, { onList }); }
  if (pathname === "/auth/v1/user") return req.headers.authorization === "Bearer drawing" ? say(200, USER) : say(401, { message: "no reader" });
  if (pathname === "/auth/v1/token") return say(200, { access_token: "drawing", refresh_token: "drawing", token_type: "bearer", expires_in: 3600, expires_at: 1_900_000_000, user: USER });
  const table = /^\/rest\/v1\/(\w+)$/.exec(pathname)?.[1];
  if (!table) return say(pathname.startsWith("/rest/v1/rpc/") ? 200 : 404, null);
  if (req.method !== "GET" && req.method !== "HEAD") {
    // The one thing a tap writes here: the reader's choice. It is kept in this process and goes nowhere.
    if (table === "email_preferences") {
      const row = [JSON.parse(sent || "{}")].flat()[0];
      if (typeof row.shop_offers === "boolean") onList = row.shop_offers;
      const now = { user_id: UID, product_updates: false, community_digest: false, release_news: true, monthly_note: false, unsubscribe_token: "drawing", ...row };
      return say(200, (req.headers.accept ?? "").includes("vnd.pgrst.object") ? now : [now]);
    }
    return say(201, []);
  }
  const rows = filtered(TABLES[table]?.() ?? [], searchParams);
  if (!(req.headers.accept ?? "").includes("vnd.pgrst.object")) return say(200, rows);
  return rows.length === 1 ? say(200, rows[0]) : say(406, { code: "PGRST116", message: "no rows", details: `The result contains ${rows.length} rows`, hint: null });
}).listen(PORT, "127.0.0.1", () => console.log(`the stand-in shop is on ${PORT}: ${LIVE.length} pieces`));
