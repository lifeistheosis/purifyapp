// The made-up shop's states, in the throwaway database only. shop.mjs <state>; "as" puts back what stood before.
import fs from "node:fs";
import { sql } from "../walk/house.mjs";
const S = decodeURIComponent(new URL("..", import.meta.url).pathname).replace(/\/$/, "");
const KEPT = `${S}/house/shop-kept.json`;
if (!fs.existsSync(KEPT)) {
  fs.writeFileSync(KEPT, JSON.stringify({
    products: JSON.parse(sql("select json_agg(json_build_object('slug', slug, 'inventory_status', inventory_status, 'quantity_available', quantity_available, 'price_cents', price_cents, 'title', title, 'category', category, 'units_sold', units_sold, 'review_count', review_count, 'rating_total', rating_total)) from public.shop_products")),
    settings: JSON.parse(sql("select row_to_json(s) from (select set_discount_enabled, set_discount_percent, multi_buy_enabled, multi_buy_percent, multi_buy_min_items, free_shipping_threshold_cents from public.shop_settings) s")),
  }, null, 1));
}
const kept = JSON.parse(fs.readFileSync(KEPT, "utf8"));
const lit = (v) => (v === null ? "null" : typeof v === "number" || typeof v === "boolean" ? String(v) : `$q$${v}$q$`);
const back = () => {
  sql("update public.shop_products set status = 'paused' where slug like 'made-up-%'");
  for (const { slug, ...p } of kept.products) sql(`update public.shop_products set status = 'published', ${Object.entries(p).map(([k, v]) => `${k} = ${lit(v)}`).join(", ")} where slug = ${lit(slug)}`);
  sql(`update public.shop_settings set ${Object.entries(kept.settings).map(([k, v]) => `${k} = ${lit(v)}`).join(", ")}`);
};
const more = (n, title, category, cents, status, qty, from = "greek-christ-flag") => {
  const slug = `made-up-${n}`;
  if (sql(`select count(*) from public.shop_products where slug = '${slug}'`) === "0") {
    sql(`insert into public.shop_products select (json_populate_record(p, json_build_object('id', gen_random_uuid(), 'slug', '${slug}', 'created_at', now() - interval '${100 + n} days')::json)).* from public.shop_products p where slug = '${from}'`);
    sql(`insert into public.shop_product_media select (json_populate_record(m, json_build_object('id', gen_random_uuid(), 'product_id', (select id from public.shop_products where slug = '${slug}'))::json)).* from public.shop_product_media m where product_id = (select id from public.shop_products where slug = '${from}')`);
  }
  sql(`update public.shop_products set status = 'published', title = ${lit(title)}, category = '${category}', price_cents = ${cents}, inventory_status = '${status}', quantity_available = ${qty === null ? "null" : qty} where slug = '${slug}'`);
};
const states = {
  as: () => back(),
  nooffer: () => { back(); sql("update public.shop_settings set set_discount_enabled = false, multi_buy_enabled = false, free_shipping_threshold_cents = null"); },
  noicon: () => { back(); sql("update public.shop_products set inventory_status = 'out_of_stock' where category in ('saints', 'theotokos', 'christ', 'feasts', 'icons')"); },
  allgone: () => { back(); sql("update public.shop_products set inventory_status = 'out_of_stock'"); },
  empty: () => { back(); sql("update public.shop_products set status = 'paused'"); },
  full: () => {
    back();
    more(1, "Hand-Painted Icon of the Holy Great Martyr and Wonderworker Panteleimon the Unmercenary Healer, With a Carved Walnut Frame", "saints", 124900, "ready_to_ship", 1, "virgin-of-vladimir-icon-with-engraved-frame");
    more(2, "St. Nicholas", "saints", 4500, "ready_to_ship", 2, "virgin-of-vladimir-icon-with-engraved-frame");
    more(3, "Christ Pantocrator of Sinai", "saints", 8900, "ready_to_ship", 5, "hodegetria-christ-and-theotokos-icon");
    more(4, "Flag of the Resurrection", "flags", 2499, "coming_soon", null);
    more(5, "Processional Banner", "flags", 18999, "ready_to_ship", 1);
    more(6, "Table Flag", "flags", 999, "ready_to_ship", 2);
    more(7, "Church Slavonic Flag", "flags", 2499, "special_order", null);
  },
};
const which = process.argv[2];
if (!states[which]) { console.log("one of", Object.keys(states).join(", ")); process.exit(1); }
states[which]();
fs.writeFileSync(`${S}/house/shop.at`, which);
console.log(which, "now:", sql("select string_agg(category || ' ' || inventory_status || ' ' || coalesce(quantity_available::text, '-'), '; ' order by category) from public.shop_products where status = 'published'"));
