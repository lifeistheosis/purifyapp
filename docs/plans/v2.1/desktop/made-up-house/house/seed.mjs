// Fills the house: the shop as the live catalogue shows it, and the made-up readers.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
process.on('uncaughtException', (e) => { console.log('STOPPED', String(e.stderr ?? e.stack ?? e).slice(0, 600)); process.exit(1); });
const S = decodeURIComponent(new URL("..", import.meta.url).pathname).replace(/\/$/, "");
const ROOM = process.env.HOUSE_ROOM ?? "/var/lib/postgresql/house", PORT = process.env.HOUSE_PORT ?? "54332";
const SHOP = process.env.HOUSE_SHOP ?? "http://127.0.0.1:3199"; // the shop builder's stand-in: ../../shop-front/stand-in.mjs
const psql = (sql) => execFileSync("psql", ["-h", ROOM, "-p", PORT, "-U", "postgres", "-d", "postgres", "-X", "-q", "-A", "-t", "-v", "ON_ERROR_STOP=1", "-f", "-"], { input: `set search_path = public, extensions; ${sql}`, encoding: "utf8", maxBuffer: 1 << 28 }).trim();
const q = (v) => `$j$${JSON.stringify(v)}$j$`;
const get = async (t) => (await fetch(`${SHOP}/rest/v1/${t}`)).json();
const [products, stores, settings, variants, media, subjects] = await Promise.all(["shop_products", "shop_stores", "shop_settings", "shop_product_variants", "shop_product_media", "shop_product_subjects"].map(get));
const cols = (t) => psql(`select string_agg(column_name, ',') from information_schema.columns where table_schema='public' and table_name='${t}' and is_generated='NEVER'`).split(",");
function put(table, rows, more = {}) {
  const c = cols(table); let n = 0;
  for (const r of rows) {
    const row = { ...r, ...more }; const keys = Object.keys(row).filter((k) => c.includes(k) && row[k] !== undefined && row[k] !== null);
    psql(`insert into public.${table} (${keys.join(",")}) select ${keys.join(",")} from json_populate_record(null::public.${table}, ${q(row)}::json) on conflict do nothing`); n++;
  }
  console.log(table, n, "now", psql(`select count(*) from public.${table}`));
}
psql("truncate public.shop_products, public.shop_stores, public.shop_sellers cascade");
const sellers = [...new Set(products.map((p) => p.seller_id))];
put("shop_sellers", sellers.map((id, i) => ({ id, seller_type: i ? "workshop" : "purify_owned", public_name: i ? "Partner" : "EIKON", status: "active", verification_status: i ? "verified" : "purify_operated" })));
put("shop_stores", stores, { status: "live", seller_id: sellers[0] });
put("shop_products", products, { status: "published" });
put("shop_product_media", media, {});
put("shop_product_variants", variants, {});
put("shop_product_subjects", subjects, {});
psql(`update public.shop_settings s set ${Object.keys(settings[0]).filter((k) => k !== "id" && cols("shop_settings").includes(k)).map((k) => `${k} = r.${k}`).join(", ")} from json_populate_record(null::public.shop_settings, ${q(settings[0])}::json) r where s.id = 1`);

// The readers. Nobody real.
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const READERS = {
  catherine: { n: 31, name: "Catherine", joined: "2026-03-02T09:00:00Z" },
  newday: { n: 32, name: "Philip", joined: "2026-12-27T00:30:00Z" },
  noname: { n: 33, name: null, joined: "2026-12-20T09:00:00Z" },
  plus: { n: 34, name: "Anastasia", joined: "2026-01-10T09:00:00Z" },
  ended: { n: 35, name: "Gregory", joined: "2026-02-01T09:00:00Z" },
  owner: { n: 36, name: "Owner", joined: "2025-12-01T09:00:00Z", email: "owner@example.com" },
  ambassador: { n: 37, name: "Thekla", joined: "2026-04-01T09:00:00Z" },
  mallory: { n: 38, name: "Mallory", joined: "2026-05-01T09:00:00Z" },
  arabic: { n: 39, name: "مريم الياس", joined: "2026-05-01T09:00:00Z" },
  priest: { n: 40, name: "Fr. Seraphim", joined: "2026-05-01T09:00:00Z" },
  freeweek: { n: 41, name: "Nina", joined: "2026-05-01T09:00:00Z" },
  pro: { n: 42, name: "Basil", joined: "2026-05-01T09:00:00Z" },
};
psql(`delete from auth.users`);
for (const [k, r] of Object.entries(READERS)) {
  const email = r.email ?? `${k}@example.com`;
  psql(`insert into auth.users (id, email, encrypted_password, created_at, last_sign_in_at, raw_user_meta_data) values ('${id(r.n)}', '${email}', 'made-up-pass', '${r.joined}', '2026-12-26T21:10:00Z', ${q(r.name ? { display_name: r.name } : {})}::jsonb);
    insert into auth.identities (user_id, provider, provider_id, email) values ('${id(r.n)}', 'google', '${id(r.n)}', '${email}');
    update public.profiles set joined_at = '${r.joined}' where id = '${id(r.n)}'`);
}
// Catherine: a few weeks of life. Not Plus.
psql(`update public.profiles set handle='catherine', avatar_url='/art/parish.v2.webp', status_text='Reading St. John''s Gospel, slowly.', patron_saint='catherine-of-alexandria', favorite_verse='john/1/5', calendar_reckoning='new' where id='${id(31)}'`);
psql(`update public.profiles set display_name = null, handle = null where id='${id(33)}'`);
// A member of Plus who has dressed the card, and one whose Plus has ended with the same dress kept.
for (const n of [34, 35, 42]) psql(`update public.profiles set theme_primary='#1f3a6b', theme_accent='#0b1424', avatar_decoration='halo', profile_effect='candlelight', name_color='gilded', status_text='Glory to God for all things.', bio='A reader of the Psalms.', patron_saint='nicholas-of-myra', avatar_url='/art/saints.v2.webp' where id='${id(n)}'`);
psql(`insert into public.entitlements (user_id, is_supporter, plus_until, plus_source, pro_until, auto_renew) values
  ('${id(34)}', false, now() + interval '200 days', 'stripe', null, true),
  ('${id(35)}', false, now() - interval '9 days', 'google', null, false),
  ('${id(41)}', false, '2027-01-02T05:00:00Z', 'comp', null, null),
  ('${id(42)}', false, now() + interval '200 days', 'stripe', now() + interval '200 days', true) on conflict (user_id) do nothing`);
psql(`insert into public.plus_weeks (offer, user_id, kind, days, starts_at, ends_at, had_row) values ('christmas-2026', '${id(41)}', 'running', 7, '2026-12-25T19:00:00Z', '2027-01-02T05:00:00Z', false) on conflict do nothing`);
psql(`insert into public.ambassadors (user_id, code, display_name, status) values ('${id(37)}', 'thekla', 'Thekla', 'active') on conflict do nothing`);
for (const [n, b] of [[31, "beta_tester"], [34, "translator"]]) { try { psql(`insert into public.user_badges (user_id, badge, granted_at) values ('${id(n)}', '${b}', '2026-12-01T00:00:00Z') on conflict do nothing`); } catch (e) { console.log(String(e.stderr ?? e).split("\n")[0]); } }
try { psql(`insert into public.clergy_verifications (user_id, status, rank, jurisdiction, parish, decided_at) values ('${id(40)}', 'verified', 'priest', 'OCA', 'St. Nicholas', now()) on conflict do nothing`); } catch (e) { console.log("clergy:", String(e.stderr ?? e).split("\n")[0]); }
fs.writeFileSync(`${S}/house/readers.json`, JSON.stringify(Object.fromEntries(Object.entries(READERS).map(([k, r]) => [k, { id: id(r.n), email: r.email ?? `${k}@example.com`, name: r.name }])), null, 1));
console.log(psql(`select u.email || ' | ' || coalesce(p.display_name, '(none)') || ' | ' || coalesce(p.handle, '(none)') from auth.users u left join public.profiles p on p.id = u.id order by u.email`));
