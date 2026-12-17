// Sales made off the site, kept by the admin and shown in "N sold" (2.0; the owner's word of 2026-11-29: "allow us to put
// custom bought # on product items (admin panel)"). Fails on the code before it: nothing but paid orders could reach the count.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { withSalesElsewhere } from "@/lib/shop/catalog";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("the count a shopper sees", () => {
  it("is the paid orders and the sales elsewhere together, the split kept from the public", () => {
    const shown = withSalesElsewhere({ units_sold: 12, sold_elsewhere: 30 });
    expect(shown).toEqual({ units_sold: 42 });
  });

  it("counts a product shaped twice once, and stands as it was before the column exists", () => {
    expect(withSalesElsewhere(withSalesElsewhere({ units_sold: 12, sold_elsewhere: 30 }))).toEqual({ units_sold: 42 });
    expect(withSalesElsewhere({ units_sold: 7 })).toEqual({ units_sold: 7 });
    expect(withSalesElsewhere({ units_sold: 3, sold_elsewhere: -5 })).toEqual({ units_sold: 3 });
  });

  it("is shaped where every public product is, the list, one product and the related ones alike", () => {
    expect(read("lib/shop/catalog.ts")).toContain("  return withSalesElsewhere(p);\n}");
  });
});

describe("the admin's number", () => {
  const route = read("app/api/admin/shop/products/sold-elsewhere/route.ts");

  it("is the admin's alone, a whole number from 0 to 1,000,000, and every change is logged with the one it replaced", () => {
    expect(route).toContain('const adminUser = await getAdminUser();\n  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });');
    expect(route).toContain("soldElsewhere: z.number().int().min(0).max(1_000_000),");
    expect(route).toContain('action: "product.sold_elsewhere",');
    expect(route).toContain("detail: { slug: (prior as { slug: string }).slug, before, after: soldElsewhere },");
  });

  it("never writes the site's own count, and says what to run where the column is not there yet", () => {
    expect(route).not.toContain("units_sold");
    expect(route).toContain("Run the SQL for sold elsewhere first (20261129212813_shop_sold_elsewhere.sql).");
    // The product form does not send it, so it keeps saving on a database the column has not reached.
    expect(read("app/api/admin/shop/products/route.ts")).not.toContain("sold_elsewhere");
  });

  it("is set in the Shop tab's product view, beside the site's own count", () => {
    const tab = read("components/admin/tabs/ShopTab.tsx");
    // Listing and Sourcing, minimal (docs/plans/shop/product-facts.md): one Sales row, the site's count and the editable one.
    expect(tab).toContain("soldHere={p.units_sold ?? 0} soldElsewhere={<SoldElsewhere product={p} />}");
    const facts = read("components/admin/shop/ProductFacts.tsx");
    expect(facts).toContain('<Row label="Sales">');
    expect(facts).toContain("{soldHere} on the site");
    expect(tab).toContain('fetch("/api/admin/shop/products/sold-elsewhere", {');
  });
});

describe("the SQL", () => {
  it("adds the column and its range, each only where it is not there, so it runs twice as nothing", () => {
    const sql = read("supabase/migrations/20261129212813_shop_sold_elsewhere.sql");
    expect(sql).toContain("add column if not exists sold_elsewhere int not null default 0;");
    expect(sql).toContain("where conname = 'shop_products_sold_elsewhere_range'");
    expect(sql).toContain("check (sold_elsewhere >= 0 and sold_elsewhere <= 1000000);");
  });
});
