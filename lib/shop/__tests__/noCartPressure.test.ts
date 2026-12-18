import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (f: string) => readFileSync(path.join(process.cwd(), f), "utf8");

// "N other people have this in their cart" is gone (his yes of 2026-12-18 to suggestions round 7, item 3: the pressure
// line of a discount site, on pieces that take weeks to come; "2 sold" stays). Every test fails on the old shop.
describe("no cart-pressure line", () => {
  it("answers the store builds in readers' hands that it is off, keeping the field they read", () => {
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
