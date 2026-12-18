import { describe, expect, it } from "vitest";

import { addToKit, boxesCovered, itemCovers, setKitLasts, setKitQty, setOnHand, type StockItem } from "../stock";

const box: StockItem = { id: "box", name: "Outer box", kind: "packaging", photo_url: null, on_hand: 20 };
const tape: StockItem = { id: "tape", name: "Tape", kind: "packaging", photo_url: null, on_hand: 3 };
const icon: StockItem = { id: "icon", name: "Icon", kind: "goods", photo_url: null, on_hand: 9 };

describe("the EIKON Box's shelf and kit (docs/plans/shop/eikon-box-packing.md)", () => {
  it("says how many boxes the kit packs: the scarcest line", () => {
    expect(boxesCovered([box, tape], [{ item_id: "box", qty: 1, lasts: 1 }, { item_id: "tape", qty: 1, lasts: 1 }])).toBe(3);
    expect(boxesCovered([box, tape], [{ item_id: "box", qty: 2, lasts: 1 }])).toBe(10);
    expect(boxesCovered([box], [])).toBeNull();
    expect(itemCovers(box, [{ item_id: "box", qty: 2, lasts: 1 }])).toBe(10);
    expect(itemCovers(icon, [{ item_id: "box", qty: 1, lasts: 1 }])).toBeNull();
  });
  it("puts packaging in the kit, one more each time, and never goods", () => {
    const kit = addToKit(addToKit([], box), box);
    expect(kit).toEqual([{ item_id: "box", qty: 2, lasts: 1 }]);
    expect(addToKit(kit, icon)).toBe(kit);
    expect(setKitQty(kit, "box", 0)).toEqual([]);
  });
  it("never counts below zero", () => {
    expect(setOnHand([box], "box", -4)[0].on_hand).toBe(0);
  });

  it("lets one of a shared thing last many boxes: a roll of tape packs 20", () => {
    const kit = setKitLasts([{ item_id: "tape", qty: 1, lasts: 1 }], "tape", 20);
    expect(kit).toEqual([{ item_id: "tape", qty: 1, lasts: 20 }]);
    expect(boxesCovered([box, tape], [{ item_id: "box", qty: 1, lasts: 1 }, ...kit])).toBe(20);
    expect(itemCovers(tape, kit)).toBe(60);
  });
});
