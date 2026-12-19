import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (f: string) => readFileSync(path.join(process.cwd(), f), "utf8");

// "N other people have this in their cart" is gone (his yes of 2026-12-18 to suggestions round 7, item 3: the pressure
// line of a discount site, on pieces that take weeks to come; "2 sold" stays). Every test fails on the old shop.
describe("no cart-pressure line", () => {
  it("answers the store builds in readers' hands no count, so the line they draw from it is not drawn", () => {
    // The 1.9 and 2.0 builds draw it from /api/shop/cart/insights alone (`insights?.demand[slug]`, shown above
    // zero); the setting once read there is on in the database, so the answer itself carries nothing.
    const insights = read("app/api/shop/cart/insights/route.ts");
    expect(insights).toContain("const demand: Record<string, number> = {};");
    expect(insights).not.toContain("demandBySlug");
    expect(insights).not.toContain("settings.showCartDemand");
    expect(insights).toContain("NextResponse.json({ demand, deals, now }");
  });

  it("answers false where the setting is asked for, keeping the field", () => {
    const config = read("app/api/shop/catalog/config/route.ts");
    expect(config).toContain("showCartDemand: false,");
    expect(config).not.toContain("showCartDemand: settings.showCartDemand");
  });

  it("is drawn nowhere on the website, nor asked for", () => {
    const page = read("components/shop/ProductDetailClient.tsx");
    expect(page).not.toContain("CartDemandLine");
    expect(page).not.toContain("useCartInsights");
    expect(read("components/shop/CartSignals.tsx")).not.toContain("export function CartDemandLine");
    expect(read("app/globals.css")).not.toContain(".demand-ping");
  });

  it("leaves the admin no switch that would change nothing", () => {
    expect(read("components/admin/shop/GrowthPanel.tsx")).not.toContain("Show cart demand");
  });
});
