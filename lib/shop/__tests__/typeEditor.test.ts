// The admin's editing of a product's types (docs/plans/v2.1/shop-variants.md; his yes of 2026-12-16, "Yes to all
// three": up to three choices, each mix its own type): values typed with commas, every mix a type, a type kept by
// its mix when the choices change, one main type, the product sold out only when every type is, and what cannot be
// saved said in words.

import { describe, expect, it } from "vitest";

import { bestStatus, mixes, mixLabel, typesFor, typesProblem, valuesOf, type EditType } from "../typeEditor";
import type { ShopProductOption } from "../types";

const STYLE: ShopProductOption = { name: "Style", values: ["Greek", "Russian"] };
const SIZE: ShopProductOption = { name: "Size", values: ["60 x 90 cm", "90 x 150 cm"] };
const start = { inventory_status: "special_order" as const, picture_url: "https://cdn.example/greek.png" };

describe("the type editor", () => {
  it("reads a choice's values as typed: commas, spaces, each once", () => {
    expect(valuesOf(" Light Grey,Dark Brown , light grey,, ")).toEqual(["Light Grey", "Dark Brown"]);
    expect(valuesOf("")).toEqual([]);
  });

  it("makes every mix of the values a type, named by its values", () => {
    const all = mixes([STYLE, SIZE]);
    expect(all.map((m) => mixLabel([STYLE, SIZE], m))).toEqual([
      "Greek · 60 x 90 cm",
      "Greek · 90 x 150 cm",
      "Russian · 60 x 90 cm",
      "Russian · 90 x 150 cm",
    ]);
    expect(mixes([])).toEqual([]);
    expect(mixes([STYLE, { name: "Size", values: [] }])).toEqual([]);
  });

  it("keeps each type whose mix is still there when a choice changes, and one main type", () => {
    const first = typesFor([STYLE], [], start);
    expect(first.map((t) => [t.label, t.is_default])).toEqual([
      ["Greek", true],
      ["Russian", false],
    ]);
    const priced: EditType[] = first.map((t, i) => ({ ...t, id: `id-${i}`, price_cents: i === 1 ? 2999 : null, sku: `SKU-${i}` }));
    // A value added: the two kept (ids, price, SKU), the new one at the product's price, the main one still main.
    const more = typesFor([{ ...STYLE, values: ["Greek", "Russian", "Serbian"] }], priced, start);
    expect(more.map((t) => [t.label, t.id ?? null, t.price_cents, t.is_default])).toEqual([
      ["Greek", "id-0", null, true],
      ["Russian", "id-1", 2999, false],
      ["Serbian", null, null, false],
    ]);
    // The main type's value taken away: the first type becomes main.
    const fewer = typesFor([{ ...STYLE, values: ["Russian"] }], priced, start);
    expect(fewer.map((t) => [t.label, t.id, t.is_default])).toEqual([["Russian", "id-1", true]]);
  });

  it("sells a product out only when every type it sells is", () => {
    expect(bestStatus([{ inventory_status: "out_of_stock", active: true }, { inventory_status: "special_order", active: true }])).toBe("special_order");
    expect(bestStatus([{ inventory_status: "out_of_stock", active: true }, { inventory_status: "ready_to_ship", active: false }])).toBe("out_of_stock");
    expect(bestStatus([{ inventory_status: "ready_to_ship", active: true }, { inventory_status: "coming_soon", active: true }])).toBe("ready_to_ship");
  });

  it("says in words what cannot be saved, and nothing when it can", () => {
    const ok = typesFor([STYLE, SIZE], [], start);
    expect(typesProblem([STYLE, SIZE], ok)).toBeNull();
    expect(typesProblem([{ name: "", values: ["A"] }], typesFor([{ name: "", values: ["A"] }], [], start))).toMatch(/Name each choice/);
    expect(typesProblem([STYLE, { ...STYLE }], ok)).toMatch(/same name/);
    expect(typesProblem([{ name: "Color", values: [] }], [])).toMatch(/Give "Color" its values/);
    expect(typesProblem([STYLE, SIZE], ok.map((t) => ({ ...t, is_default: false })))).toMatch(/one main type/);
    expect(typesProblem([STYLE, SIZE], ok.map((t) => (t.is_default ? { ...t, active: false } : t)))).toMatch(/main type has to be on/);
    expect(typesProblem([STYLE, SIZE], ok.map((t) => (t.is_default ? { ...t, price_cents: 1999 } : t)))).toMatch(/product's price/);
    expect(typesProblem([STYLE, SIZE], ok.map((t, i) => (i === 1 ? { ...t, price_cents: 50 } : t)))).toMatch(/\$1\.00 at least/);
    expect(typesProblem([STYLE, SIZE], ok.slice(1))).toMatch(/do not match the choices/);
    const four = [STYLE, SIZE, { name: "Finish", values: ["Laminated"] }, { name: "Frame", values: ["Oak"] }];
    expect(typesProblem(four, typesFor(four, [], start))).toMatch(/3 choices at most/);
  });
});
