#!/usr/bin/env node
// The shop stock's SQL on a real Postgres (docs/plans/shop/stock.md): a scratch database stands in for production's
// shop tables, the migration runs on it twice (it must run twice), and every case of the step after payment is checked:
// a counted piece, one that runs out (special order, not out of stock), one not counted, a type, an order larger than
// the shelf, and a product whose types he marked out of stock. Needs the Postgres on this machine (Linux, run as root
// so the scratch server can run as `postgres`).
//
//   node docs/plans/shop/stock/sqltest.mjs

import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const BIN = "/usr/lib/postgresql/16/bin";
const SQL = fs.readFileSync(path.join(ROOT, "supabase/migrations/20261219031042_shop_stock.sql"), "utf8");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "shop-stock-pg-"));
const PORT = "54329";
const asPg = (cmd) => execFileSync("su", ["postgres", "-s", "/bin/sh", "-c", cmd], { stdio: "pipe" }).toString();
const psql = (sql) => {
  const r = spawnSync("psql", ["-h", dir, "-p", PORT, "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-qAt", "-f", "-"], { input: sql, encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stdout.trim();
};

// Production's shape, as much of it as the migration and the function touch.
const STAND_IN = `
create role anon; create role authenticated; create role service_role;
create table public.shop_products (id uuid primary key, quantity_available int, inventory_status text not null, units_sold int not null default 0, updated_at timestamptz);
create table public.shop_product_variants (id uuid primary key, product_id uuid not null references public.shop_products(id), quantity_available int, inventory_status text not null, active boolean not null default true, updated_at timestamptz);
create table public.shop_orders (id uuid primary key);
create table public.shop_order_items (id uuid primary key default gen_random_uuid(), order_id uuid not null references public.shop_orders(id), product_id uuid references public.shop_products(id), variant_id uuid references public.shop_product_variants(id), quantity int not null);
create table public.eikon_drop_claims (id uuid primary key);
create table public.eikon_stock_items (id uuid primary key default gen_random_uuid(), name text, product_id uuid references public.shop_products(id), archived boolean not null default false);
`;

const id = (n) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`;
const results = [];
const check = (what, got, want) => {
  const pass = String(got) === String(want);
  results.push(`${pass ? "pass" : "FAIL"}  ${what}${pass ? "" : `: got ${got}, want ${want}`}`);
};

try {
  execFileSync("chown", ["postgres:postgres", dir]);
  asPg(`${BIN}/initdb -D ${dir}/data -A trust -U postgres >/dev/null`);
  asPg(`${BIN}/pg_ctl -D ${dir}/data -o "-p ${PORT} -k ${dir} -c listen_addresses=''" -l ${dir}/log -w start >/dev/null`);
  psql(STAND_IN);
  psql(SQL);
  psql(SQL); // It must run twice.
  check("the migration runs twice", psql("select count(*) from pg_tables where tablename in ('shop_stock_orders','shop_stock_moves')"), 2);

  psql(`
    insert into shop_products values ('${id(1)}', 3, 'ready_to_ship', 0, null), ('${id(2)}', null, 'special_order', 0, null),
      ('${id(3)}', null, 'special_order', 0, null), ('${id(4)}', 2, 'ready_to_ship', 0, null), ('${id(5)}', null, 'ready_to_ship', 0, null);
    insert into shop_product_variants values ('${id(31)}', '${id(3)}', 1, 'ready_to_ship', true, null), ('${id(32)}', '${id(3)}', null, 'special_order', true, null),
      ('${id(51)}', '${id(5)}', 1, 'ready_to_ship', true, null);
    insert into shop_orders values ('${id(101)}'), ('${id(102)}'), ('${id(103)}'), ('${id(104)}'), ('${id(105)}');
  `);
  const q = (sql) => psql(sql);
  const pay = (order) => psql(`select public.shop_apply_paid_inventory('${order}')`);

  // 1. Two of a counted piece in hand: taken from the shelf, written against the order.
  q(`insert into shop_order_items (order_id, product_id, quantity) values ('${id(101)}', '${id(1)}', 2)`);
  pay(id(101));
  check("a counted piece: its count falls by what was bought", q(`select quantity_available from shop_products where id='${id(1)}'`), 1);
  check("and it stays ready to ship while some are left", q(`select inventory_status from shop_products where id='${id(1)}'`), "ready_to_ship");
  check("each unit is written against its order (the buyer's)", q(`select delta || ' ' || reason from shop_stock_moves where order_id='${id(101)}'`), "-2 sale");
  check("units sold counts every unit", q(`select units_sold from shop_products where id='${id(1)}'`), 2);

  // 2. The last one: it runs out and turns to special order, by itself.
  q(`insert into shop_order_items (order_id, product_id, quantity) values ('${id(102)}', '${id(1)}', 1)`);
  pay(id(102));
  check("the last one sold: none left", q(`select quantity_available from shop_products where id='${id(1)}'`), 0);
  check("a piece that runs out turns to special order, not out of stock", q(`select inventory_status from shop_products where id='${id(1)}'`), "special_order");

  // 3. A piece not counted: no count, nothing written, sold counted, status left alone.
  q(`insert into shop_order_items (order_id, product_id, quantity) values ('${id(103)}', '${id(2)}', 2)`);
  pay(id(103));
  check("a piece not counted keeps no count", q(`select coalesce(quantity_available::text, 'null') from shop_products where id='${id(2)}'`), "null");
  check("and nothing is written against its order", q(`select count(*) from shop_stock_moves where order_id='${id(103)}'`), 0);
  check("and its sales are counted", q(`select units_sold from shop_products where id='${id(2)}'`), 2);

  // 4. A type in hand: its own count, its own status; the product's own count untouched.
  q(`insert into shop_order_items (order_id, product_id, variant_id, quantity) values ('${id(104)}', '${id(3)}', '${id(31)}', 1)`);
  pay(id(104));
  check("a type's own count falls", q(`select quantity_available from shop_product_variants where id='${id(31)}'`), 0);
  check("a type that runs out turns to special order", q(`select inventory_status from shop_product_variants where id='${id(31)}'`), "special_order");
  check("its unit is written against the order, with its type", q(`select (variant_id = '${id(31)}')::text || ' ' || delta from shop_stock_moves where order_id='${id(104)}'`), "true -1");
  check("the product's own count is untouched", q(`select coalesce(quantity_available::text, 'null') from shop_products where id='${id(3)}'`), "null");
  check("the product's sales count the type's unit", q(`select units_sold from shop_products where id='${id(3)}'`), 1);

  // 5. More than the shelf holds (checkout refuses it; if it came): only what was there is written, none left.
  q(`insert into shop_order_items (order_id, product_id, quantity) values ('${id(105)}', '${id(4)}', 3)`);
  pay(id(105));
  check("more than the shelf: only what was there is written", q(`select delta from shop_stock_moves where order_id='${id(105)}'`), -2);
  check("and the count rests at none, never below", q(`select quantity_available from shop_products where id='${id(4)}'`), 0);
  check("and it turns to special order", q(`select inventory_status from shop_products where id='${id(4)}'`), "special_order");

  // 6. A product whose every type he marked out of stock stays out of stock (the rule that was there).
  q(`update shop_product_variants set inventory_status = 'out_of_stock', quantity_available = 0 where product_id = '${id(5)}';
     insert into shop_orders values ('${id(106)}');
     insert into shop_order_items (order_id, product_id, variant_id, quantity) values ('${id(106)}', '${id(5)}', '${id(51)}', 1);`);
  pay(id(106));
  check("a product whose every type is out of stock is out of stock", q(`select inventory_status from shop_products where id='${id(5)}'`), "out_of_stock");

  // The box joined: one item for each piece; a second is refused.
  q(`insert into eikon_stock_items (name, product_id) values ('Wall cross', '${id(1)}')`);
  const dup = spawnSync("psql", ["-h", dir, "-p", PORT, "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-qAt", "-c", `insert into eikon_stock_items (name, product_id) values ('Wall cross again', '${id(1)}')`], { encoding: "utf8" });
  check("the box keeps one item for each shop piece", dup.status !== 0 && /duplicate key/.test(dup.stderr), true);

  // Only the service role may run the step after payment.
  check("the step after payment is the service role's alone", q(`select has_function_privilege('anon', 'public.shop_apply_paid_inventory(uuid)', 'execute')::text || ' ' || has_function_privilege('service_role', 'public.shop_apply_paid_inventory(uuid)', 'execute')::text`), "false true");
} finally {
  try {
    asPg(`${BIN}/pg_ctl -D ${dir}/data -m fast stop >/dev/null`);
  } catch {}
  fs.rmSync(dir, { recursive: true, force: true });
}
console.log(results.join("\n"));
const failed = results.filter((r) => r.startsWith("FAIL")).length;
console.log(failed ? `${failed} failed.` : `Every check passed (${results.length}).`);
process.exit(failed ? 1 : 0);
