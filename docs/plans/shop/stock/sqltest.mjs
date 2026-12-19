#!/usr/bin/env node
// The shop stock's SQL on a real Postgres (docs/plans/shop/stock.md): a scratch database stands in for production's
// shop tables, and the two migrations run on it as production runs them, each twice (each must run twice): first
// 20261219031042_shop_stock.sql, the one on main and in production, with its two gaps shown (a late payer left pending;
// two payments at once both written against the last unit); then 20261219085846_shop_stock_payment_lock.sql, the step tested hard, on top
// of it. Then every case of the step after payment:
// a counted piece, one that runs out (special order, not out of stock), one not counted, a type, an order larger than
// the shelf, a product whose types he marked out of stock, a buyer who pays after the piece ran out (the order goes to
// the supplier), two payments for the last piece at the same moment, in two real sessions (one takes it), and twelve
// at once. Needs the Postgres on this machine (Linux, run as root so the scratch server can run as `postgres`).
//
//   node docs/plans/shop/stock/sqltest.mjs

import { execFileSync, spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const BIN = "/usr/lib/postgresql/16/bin";
const FIRST = fs.readFileSync(path.join(ROOT, "supabase/migrations/20261219031042_shop_stock.sql"), "utf8");
const FIX = fs.readFileSync(path.join(ROOT, "supabase/migrations/20261219085846_shop_stock_payment_lock.sql"), "utf8");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "shop-stock-pg-"));
const PORT = "54329";
const asPg = (cmd) => execFileSync("su", ["postgres", "-s", "/bin/sh", "-c", cmd], { stdio: "pipe" }).toString();
const PSQL = ["-h", dir, "-p", PORT, "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-qAt", "-f", "-"];
const psql = (sql) => {
  const r = spawnSync("psql", PSQL, { input: sql, encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stdout.trim();
};
// A second session, running while this script goes on (for two payments at once).
const psqlAsync = (sql) =>
  new Promise((resolve, reject) => {
    const p = spawn("psql", PSQL);
    let out = "";
    let err = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (err += d));
    p.on("close", (code) => (code === 0 ? resolve(out.trim()) : reject(new Error(err))));
    p.stdin.end(sql);
  });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const waitFor = async (sql, want, ms = 8000) => {
  for (const t0 = Date.now(); Date.now() - t0 < ms; await sleep(40)) if (psql(sql) === String(want)) return true;
  return false;
};
// Order a pays and its session holds what it took for two seconds; order b's payment starts inside that time.
const race = async (a, b) => {
  const first = psqlAsync(`begin; select public.shop_apply_paid_inventory('${a}'); select pg_sleep(2); commit;`);
  const holding = await waitFor(`select count(*) from pg_stat_activity where state = 'active' and query like 'select pg_sleep(2)%' and pid <> pg_backend_pid()`, 1);
  const second = psqlAsync(`select public.shop_apply_paid_inventory('${b}')`);
  const waited = await waitFor(`select count(*) from pg_stat_activity where wait_event_type = 'Lock' and query like 'select public.shop_apply_paid_inventory%' and pid <> pg_backend_pid()`, 1);
  await Promise.all([first, second]);
  return holding && waited;
};

// Production's shape, as much of it as the migration and the function touch.
const STAND_IN = `
create role anon; create role authenticated; create role service_role;
create table public.shop_products (id uuid primary key, quantity_available int, inventory_status text not null, units_sold int not null default 0, updated_at timestamptz);
create table public.shop_product_variants (id uuid primary key, product_id uuid not null references public.shop_products(id), quantity_available int, inventory_status text not null, active boolean not null default true, updated_at timestamptz);
create table public.shop_orders (id uuid primary key, fulfillment_status text not null default 'pending', updated_at timestamptz);
create table public.shop_order_events (id uuid primary key default gen_random_uuid(), order_id uuid not null references public.shop_orders(id), from_status text, to_status text not null, note text, actor_email text, at timestamptz not null default now());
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
  psql(FIRST);
  psql(FIRST); // It must run twice.
  check("the first migration runs twice", psql("select count(*) from pg_tables where tablename in ('shop_stock_orders','shop_stock_moves')"), 2);
  const q0 = (sql) => psql(sql);
  const pay0 = (order) => psql(`select public.shop_apply_paid_inventory('${order}')`);

  // 0. The step as the first migration left it (production's from main e236621a3): its two gaps, shown.
  q0(`insert into shop_products values ('${id(20)}', 1, 'ready_to_ship', 0, null), ('${id(8)}', null, 'ready_to_ship', 0, null);
      insert into shop_product_variants values ('${id(81)}', '${id(8)}', 1, 'ready_to_ship', true, null);
      insert into shop_orders values ('${id(501)}'), ('${id(502)}'), ('${id(211)}'), ('${id(212)}');
      insert into shop_order_items (order_id, product_id, variant_id, quantity) values
        ('${id(501)}', '${id(20)}', null, 1), ('${id(502)}', '${id(20)}', null, 1),
        ('${id(211)}', '${id(8)}', '${id(81)}', 1), ('${id(212)}', '${id(8)}', '${id(81)}', 1);`);
  pay0(id(501));
  pay0(id(502));
  check("the first step: a buyer who paid after the last one stays ready to ship (the gap)", q0(`select fulfillment_status from shop_orders where id='${id(502)}'`), "pending");
  check("the first step, two payments at once: the second waited", await race(id(211), id(212)), true);
  check("the first step wrote the one unit against both orders (the gap)", q0(`select count(*) from shop_stock_moves where order_id in ('${id(211)}', '${id(212)}')`), 2);

  psql(FIX);
  psql(FIX); // It must run twice, on top of the first.
  check("the fix runs twice on top of the first, and replaces only the step", q0(`select (prosrc like '%for update%')::text || ' ' || (select count(*) from pg_tables where tablename in ('shop_stock_orders','shop_stock_moves')) from pg_proc where proname = 'shop_apply_paid_inventory'`), "true 2");
  check("the step stays the service role's alone after it", q0(`select has_function_privilege('anon', 'public.shop_apply_paid_inventory(uuid)', 'execute')::text || ' ' || has_function_privilege('authenticated', 'public.shop_apply_paid_inventory(uuid)', 'execute')::text || ' ' || has_function_privilege('service_role', 'public.shop_apply_paid_inventory(uuid)', 'execute')::text`), "false false true");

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
  check("an order its shelf covers stays as checkout left it", q(`select fulfillment_status from shop_orders where id='${id(101)}'`), "pending");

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
  check("and a piece not counted never sends its order to the supplier", q(`select fulfillment_status from shop_orders where id='${id(103)}'`), "pending");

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
  check("and the order waits for the supplier for the one the shelf lacked", q(`select fulfillment_status from shop_orders where id='${id(105)}'`), "supplier_order_needed");

  // 6. A product whose every type he marked out of stock stays out of stock (the rule that was there).
  q(`update shop_product_variants set inventory_status = 'out_of_stock', quantity_available = 0 where product_id = '${id(5)}';
     insert into shop_orders values ('${id(106)}');
     insert into shop_order_items (order_id, product_id, variant_id, quantity) values ('${id(106)}', '${id(5)}', '${id(51)}', 1);`);
  pay(id(106));
  check("a product whose every type is out of stock is out of stock", q(`select inventory_status from shop_products where id='${id(5)}'`), "out_of_stock");

  // 7. A buyer who pays after the piece ran out: another paid first, between this order's checkout and its payment.
  q(`insert into shop_products values ('${id(9)}', 1, 'ready_to_ship', 0, null);
     insert into shop_orders values ('${id(301)}'), ('${id(302)}');
     insert into shop_orders (id, fulfillment_status) values ('${id(303)}', 'supplier_order_needed');
     insert into shop_order_items (order_id, product_id, quantity) values ('${id(301)}', '${id(9)}', 1), ('${id(302)}', '${id(9)}', 1), ('${id(303)}', '${id(9)}', 1);`);
  pay(id(301));
  pay(id(302));
  check("the first to pay takes the last one", q(`select delta from shop_stock_moves where order_id='${id(301)}'`), -1);
  check("and stays as checkout left it", q(`select fulfillment_status from shop_orders where id='${id(301)}'`), "pending");
  check("the one who paid after takes nothing from the shelf", q(`select count(*) from shop_stock_moves where order_id='${id(302)}'`), 0);
  check("and the order waits for the supplier", q(`select fulfillment_status from shop_orders where id='${id(302)}'`), "supplier_order_needed");
  check("and its history says why, once", q(`select count(*) || ' ' || max(from_status) || '>' || max(to_status) || ' ' || max(note) from shop_order_events where order_id='${id(302)}'`), "1 pending>supplier_order_needed Its piece ran out before the payment came in, so it waits for the supplier.");
  check("the count rests at none", q(`select quantity_available || ' ' || inventory_status || ' ' || units_sold from shop_products where id='${id(9)}'`), "0 special_order 2");
  pay(id(303));
  check("an order checkout already sent to the supplier stays there", q(`select fulfillment_status from shop_orders where id='${id(303)}'`), "supplier_order_needed");
  check("with no second line in its history", q(`select count(*) from shop_order_events where order_id='${id(303)}'`), 0);

  // 8. Two payments for the last piece at the same moment, in two sessions: one takes it, the other waits for the
  //    supplier (the first step's gap, case 0, closed).
  q(`insert into shop_products values ('${id(7)}', null, 'ready_to_ship', 0, null);
     insert into shop_product_variants values ('${id(71)}', '${id(7)}', 1, 'ready_to_ship', true, null);
     insert into shop_orders values ('${id(201)}'), ('${id(202)}');
     insert into shop_order_items (order_id, product_id, variant_id, quantity) values
       ('${id(201)}', '${id(7)}', '${id(71)}', 1), ('${id(202)}', '${id(7)}', '${id(71)}', 1);`);
  check("this step, two payments at once: the second waited", await race(id(201), id(202)), true);
  check("the one unit is written against one order only", q(`select string_agg(right(order_id::text, 3) || ' ' || delta, ', ') from shop_stock_moves where order_id in ('${id(201)}', '${id(202)}')`), "201 -1");
  check("the other waits for the supplier", q(`select fulfillment_status from shop_orders where id='${id(202)}'`), "supplier_order_needed");
  check("with its line in history", q(`select count(*) from shop_order_events where order_id='${id(202)}'`), 1);
  check("the first stays as checkout left it", q(`select fulfillment_status from shop_orders where id='${id(201)}'`), "pending");
  check("the type rests at none, special order, both sales counted", q(`select v.quantity_available || ' ' || v.inventory_status || ' ' || p.units_sold from shop_product_variants v join shop_products p on p.id = v.product_id where v.id='${id(71)}'`), "0 special_order 2");

  // 9. Twelve payments at once over the same three pieces, five of each on the shelf: none stalls the others, each
  //    unit is written once, the first five take theirs and the other seven wait for the supplier.
  const many = Array.from({ length: 12 }, (_, k) => id(400 + k));
  q(`insert into shop_products values ('${id(10)}', 5, 'ready_to_ship', 0, null), ('${id(11)}', 5, 'ready_to_ship', 0, null), ('${id(12)}', null, 'ready_to_ship', 0, null);
     insert into shop_product_variants values ('${id(121)}', '${id(12)}', 5, 'ready_to_ship', true, null);
     insert into shop_orders values ${many.map((o) => `('${o}')`).join(", ")};
     insert into shop_order_items (order_id, product_id, variant_id, quantity) values ${many
       .map((o, k) => {
         const lines = [`('${o}', '${id(10)}', null, 1)`, `('${o}', '${id(11)}', null, 1)`, `('${o}', '${id(12)}', '${id(121)}', 1)`];
         return (k % 2 ? lines.reverse() : lines).join(", ");
       })
       .join(", ")};`);
  const settled = await Promise.allSettled(many.map((o) => psqlAsync(`select public.shop_apply_paid_inventory('${o}')`)));
  check("twelve payments at once: every one finishes, none stalls", settled.filter((r) => r.status === "fulfilled").length, 12);
  check("each piece gives its five units once", q(`select string_agg(coalesce(-sum_delta, 0)::text, ' ' order by k) from (select k, (select sum(delta) from shop_stock_moves m where m.order_id = any(array[${many.map((o) => `'${o}'::uuid`).join(", ")}]) and m.product_id = k and (k <> '${id(12)}' or m.variant_id = '${id(121)}')) as sum_delta from unnest(array['${id(10)}'::uuid, '${id(11)}'::uuid, '${id(12)}'::uuid]) as k) t`), "5 5 5");
  check("five orders take theirs from the shelf", q(`select count(distinct order_id) from shop_stock_moves where order_id = any(array[${many.map((o) => `'${o}'::uuid`).join(", ")}])`), 5);
  check("the other seven wait for the supplier, each with its line", q(`select count(*) || ' ' || (select count(*) from shop_order_events e where e.order_id = any(array[${many.map((o) => `'${o}'::uuid`).join(", ")}])) from shop_orders where id = any(array[${many.map((o) => `'${o}'::uuid`).join(", ")}]) and fulfillment_status = 'supplier_order_needed'`), "7 7");
  check("and no order took part of its pieces", q(`select count(*) from (select order_id from shop_stock_moves where order_id = any(array[${many.map((o) => `'${o}'::uuid`).join(", ")}]) group by order_id having count(*) <> 3) t`), 0);
  check("every count rests at none", q(`select (select quantity_available from shop_products where id='${id(10)}') || ' ' || (select quantity_available from shop_products where id='${id(11)}') || ' ' || (select quantity_available from shop_product_variants where id='${id(121)}')`), "0 0 0");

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
