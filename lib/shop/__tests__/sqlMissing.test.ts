import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { costsSqlMissing, packingSqlMissing, stockSqlMissing } from "../sqlMissing";

// 2026-12-22: the admin's Stock page told him "Run the stock SQL first" while its SQL had long since run. The stock read
// asked the photos for shop_product_media.position, a column they never had (it is sort_order), and the page blamed
// the stock SQL for ANY "does not exist"; the box's link to the shop's counts fell back to its own shelf without a word.

const REAL = "column shop_product_media.position does not exist";

describe("saying an SQL has not run, only when its own objects are missing", () => {
  it("never blames the stock's, the packing's or the costs' SQL for another table's missing column", () => {
    for (const said of [REAL, "column shop_products.colour does not exist", 'relation "public.other_table" does not exist']) {
      expect(stockSqlMissing(said), said).toBe(false);
      expect(packingSqlMissing(said), said).toBe(false);
      expect(costsSqlMissing(said), said).toBe(false);
    }
  });

  it("knows the stock SQL by its tables and the box item's type", () => {
    expect(stockSqlMissing('relation "public.shop_stock_orders" does not exist')).toBe(true);
    expect(stockSqlMissing("Could not find the table 'public.shop_stock_moves' in the schema cache")).toBe(true);
    expect(stockSqlMissing("column eikon_stock_items.variant_id does not exist")).toBe(true);
    expect(stockSqlMissing("column shop_product_variants.label does not exist")).toBe(false);
  });

  it("knows the packing SQL and the costs SQL by theirs", () => {
    expect(packingSqlMissing('relation "public.eikon_packing_kit" does not exist')).toBe(true);
    expect(packingSqlMissing("column eikon_drop_claims.packed_took does not exist")).toBe(true);
    expect(costsSqlMissing("column eikon_stock_moves.paid_cents does not exist")).toBe(true);
    expect(costsSqlMissing("Could not find the table 'public.eikon_box_settings' in the schema cache")).toBe(true);
  });

  it("is what the stock's and the box's routes ask, and nothing wider", () => {
    for (const f of ["app/api/admin/shop/stock/route.ts", "app/api/admin/eikon-box/packing/route.ts", "lib/shop/stockShelf.ts"]) {
      const src = readFileSync(path.join(process.cwd(), f), "utf8");
      expect(src, f).not.toMatch(/\/[^/\n]*does not exist[^/\n]*\/i?\.test/);
      expect(src, f).toMatch(/SqlMissing\(/);
    }
    // The box's link to the shop's counts is dropped only while the stock SQL has not run; any other fault is thrown.
    const shelf = readFileSync(path.join(process.cwd(), "lib/shop/stockShelf.ts"), "utf8");
    expect(shelf).toContain("if (stockSqlMissing((e as Error).message)) return null;\n    throw e;");
  });
});

/** Every column the migrations give each table: its create table, and each add column after. */
function columnsByTable(): Map<string, Set<string>> {
  const dir = path.join(process.cwd(), "supabase/migrations");
  const cols = new Map<string, Set<string>>();
  const add = (t: string, c: string) => {
    if (!cols.has(t)) cols.set(t, new Set());
    cols.get(t)!.add(c);
  };
  for (const f of readdirSync(dir).filter((n) => n.endsWith(".sql")).sort()) {
    const sql = readFileSync(path.join(dir, f), "utf8").replace(/--[^\n]*/g, "");
    for (const m of sql.matchAll(/create table (?:if not exists )?public\.([a-z_][a-z0-9_]*)\s*\(([\s\S]*?)\n\);/gi)) {
      for (const line of m[2].split("\n")) {
        const c = /^\s*([a-z_][a-z0-9_]*)\s+(uuid|text|int|integer|bigint|smallint|boolean|timestamptz|timestamp|date|jsonb|json|numeric|real|double|serial|bigserial|citext|interval|varchar|char)\b/i.exec(line);
        if (c && !/^(constraint|primary|unique|check|foreign)$/i.test(c[1])) add(m[1], c[1]);
      }
    }
    for (const st of sql.split(";")) {
      const t = /alter table (?:only )?(?:if exists )?public\.([a-z_][a-z0-9_]*)/i.exec(st);
      if (!t) continue;
      for (const c of st.matchAll(/add column (?:if not exists )?([a-z_][a-z0-9_]*)/gi)) add(t[1], c[1]);
    }
  }
  return cols;
}

describe("the stock's and the box's reads name only columns their tables have", () => {
  const cols = columnsByTable();
  const files = ["app/api/admin/shop/stock/route.ts", "lib/shop/stockShelf.ts", "app/api/admin/eikon-box/packing/route.ts", "lib/shop/useHeldShopTabs.ts"];

  it("knows the photos' columns, and that position is not one", () => {
    expect([...(cols.get("shop_product_media") ?? [])]).toEqual(expect.arrayContaining(["product_id", "media_url", "sort_order", "is_primary"]));
    expect(cols.get("shop_product_media")?.has("position")).toBe(false);
  });

  for (const f of files) {
    it(`${f} asks each table only for columns it has`, () => {
      const src = readFileSync(path.join(process.cwd(), f), "utf8");
      const asked = [...src.matchAll(/from\("([a-z_]+)"\)\s*\.select\("([^"]+)"/g)];
      expect(asked.length, f).toBeGreaterThan(0);
      for (const [, table, list] of asked) {
        if (/[(*:]/.test(list)) continue;
        const have = cols.get(table);
        expect(have, `${f}: ${table} is made by no migration`).toBeDefined();
        for (const c of list.split(",").map((x) => x.trim()).filter(Boolean)) {
          expect(have!.has(c), `${f}: ${table}.${c}`).toBe(true);
        }
      }
    });
  }
});
