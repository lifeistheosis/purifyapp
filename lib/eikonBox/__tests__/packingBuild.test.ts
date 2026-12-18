import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");
const sql = read("supabase/migrations/20261218061053_eikon_box_packing.sql");

describe("the EIKON Box's packing, built (docs/plans/shop/eikon-box-packing.md)", () => {
  it("writes its SQL to run twice: every table, index and column only where it is not there", () => {
    const creates = sql.match(/create (unique )?(table|index)/g) ?? [];
    expect(creates.length).toBeGreaterThan(0);
    expect(sql.match(/create (unique )?(table|index) if not exists/g)?.length).toBe(creates.length);
    expect(sql.match(/add column(?! if not exists)/g)).toBeNull();
  });
  it("keeps every new table to the service role: row level security on, and no policy", () => {
    for (const t of ["eikon_stock_items", "eikon_stock_moves", "eikon_packing_kit", "eikon_box_items"]) {
      expect(sql).toContain(`alter table public.${t} enable row level security;`);
    }
    expect(sql).not.toMatch(/create policy/i);
  });
  it("never lets the shelf go below zero, in the table and in the route", () => {
    expect(sql).toContain("on_hand int not null default 0 check (on_hand >= 0)");
    const route = read("app/api/admin/eikon-box/packing/route.ts");
    expect(route).toContain('.eq("on_hand", item?.on_hand ?? -1)');
    expect(route).toContain("getAdminUser()");
  });
  it("has the RevenueCat webhook keep the Pro plan's length from the purchase's own start and end", () => {
    const hook = read("app/api/billing/revenuecat/route.ts");
    expect(hook).toContain("pro_period: planKind(start, end)");
    expect(hook).toContain('if (error) console.warn("[revenuecat] pro period not kept"');
  });
  it("opens from the EIKON Box page's month", () => {
    const tab = read("components/admin/tabs/EikonBoxTab.tsx");
    expect(tab).toContain('onClick={() => onDialog("packing")}');
    expect(tab).toContain("<PackingPanel dropId={month.id}");
  });
});
