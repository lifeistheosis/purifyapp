import { describe, expect, it } from "vitest";

import { CATEGORY_LABELS } from "../format";
import { SHELVES, shelvesFor } from "../shelves";

const p = (slug: string, category: string) => ({ slug, category });

describe("the shop's shelves (his word, 2026-12-18: organized by kind)", () => {
  it("puts every section of the catalogue on exactly one shelf", () => {
    const all = SHELVES.flatMap((s) => s.categories);
    expect(new Set(all).size).toBe(all.length);
    expect([...all].sort()).toEqual(Object.keys(CATEGORY_LABELS).sort());
  });
  it("gathers flags with flags, and hats and jewelry as accessories, leaving empty shelves out", () => {
    const shelves = shelvesFor([p("greek", "flags"), p("russian", "flags"), p("beanie", "apparel"), p("bracelet", "jewelry"), p("icon", "saints")]);
    expect(shelves.map((s) => [s.id, s.products.map((x) => x.slug)])).toEqual([
      ["icons", ["icon"]],
      ["accessories", ["beanie", "bracelet"]],
      ["flags", ["greek", "russian"]],
    ]);
  });
});
