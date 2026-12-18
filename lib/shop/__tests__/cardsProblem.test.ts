import { describe, expect, it } from "vitest";

import { cardsProblem, oneChoice, type EditType } from "../typeEditor";

const t = (name: string, main = false, price: number | null = null): EditType => ({
  options: { Color: name },
  label: name,
  price_cents: price,
  inventory_status: "special_order",
  quantity_available: null,
  sku: null,
  picture_url: null,
  is_default: main,
  active: true,
});

describe("types as cards: what cannot be saved (docs/plans/shop/types-cards.md)", () => {
  it("saves a product with no types, and two named types with one main", () => {
    expect(cardsProblem("Color", [])).toBeNull();
    expect(cardsProblem("Color", [t("Silver", true), t("Black", false, 3199)])).toBeNull();
  });
  it("asks for each type's name, and each name once", () => {
    expect(cardsProblem("Color", [t("Silver", true), t("")])).toBe("Name each type (its color).");
    expect(cardsProblem("Color", [t("Silver", true), t("silver ")])).toBe("Two types have the same name.");
  });
  it("keeps the rules every type has: one main, on, at the product's price", () => {
    expect(cardsProblem("Color", [t("Silver"), t("Black")])).toBe("Pick one main type.");
    expect(cardsProblem("Color", [t("Silver", true, 2999), t("Black")])).toBe("The main type sells at the product's price.");
  });

  it("takes a bundle only with its own price below its retail", () => {
    const bundle = (price: number | null, retail: number) => ({ ...t("Both", false, price), compare_at_cents: retail });
    expect(cardsProblem("Color", [t("Silver", true), t("Black"), bundle(5098, 5998)])).toBeNull();
    expect(cardsProblem("Color", [t("Silver", true), t("Black"), bundle(5998, 5998)])).toBe("A bundle's retail is above its price.");
    expect(cardsProblem("Color", [t("Silver", true), t("Black"), bundle(null, 5998)])).toBe("A bundle has its own price, below its retail.");
  });

  it("tidies a type the old editor left as a mix: its value for the choice, and that as its label", () => {
    const left = { ...t("Silver", true), options: { Black: "Black", Silver: "Silver" }, label: "Silver · Black" };
    expect(oneChoice([left], "Silver")[0]).toMatchObject({ options: { Silver: "Silver" }, label: "Silver" });
    expect(oneChoice([t("Silver", true)], "Color")[0]).toMatchObject({ options: { Color: "Silver" }, label: "Silver" });
  });
});
