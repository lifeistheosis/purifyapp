import { describe, expect, it } from "vitest";

import { addLine, linesFor, monthNeeds, planLine, setLine, type BoxMember } from "../contents";

const month = [{ item_id: "icon", qty: 1 }, { item_id: "rope", qty: 1 }];
const m = (id: string, own: BoxMember["own"] = null, plan: BoxMember["plan"] = null): BoxMember => ({ id, name: id, plan, place: null, own });

describe("each person's EIKON Box (docs/plans/shop/eikon-box-packing.md, part 2)", () => {
  it("follows the month's box until a member is given their own", () => {
    expect(linesFor(m("a"), month)).toBe(month);
    expect(linesFor(m("b", [{ item_id: "cross", qty: 1 }]), month)).toEqual([{ item_id: "cross", qty: 1 }]);
  });
  it("adds one more of an item, and takes a line out at zero", () => {
    expect(addLine(month, "icon")).toEqual([{ item_id: "icon", qty: 2 }, { item_id: "rope", qty: 1 }]);
    expect(addLine([], "cross")).toEqual([{ item_id: "cross", qty: 1 }]);
    expect(setLine(month, "rope", 0)).toEqual([{ item_id: "icon", qty: 1 }]);
  });
  it("counts what the month takes from the shelf, every member's box together", () => {
    const need = monthNeeds([m("a"), m("b"), m("c", [{ item_id: "icon", qty: 2 }])], month);
    expect(Object.fromEntries(need)).toEqual({ icon: 4, rope: 2 });
  });
  it("says each member's plan plainly", () => {
    expect(planLine(m("a", null, { kind: "yearly", sent: 3 }))).toBe("Yearly · 3 of 12 sent");
    expect(planLine(m("a", null, { kind: "monthly", sent: 0 }))).toBe("Monthly");
    expect(planLine(m("a"))).toBe("Plan not known yet");
  });
});

describe("part 3: the plan, and packing a box off the shelf", () => {
  it("reads a year or a month from the purchase's own length", async () => {
    const { planKind } = await import("../contents");
    const day = 86_400_000;
    expect(planKind(0, 365 * day)).toBe("yearly");
    expect(planKind(0, 31 * day)).toBe("monthly");
  });
  it("takes a box's goods and kit off the shelf, a shared roll once every `lasts` boxes, and refuses what is short", async () => {
    const { packBox } = await import("../contents");
    const items = [
      { id: "icon", name: "Icon", kind: "goods" as const, photo_url: null, on_hand: 2 },
      { id: "box", name: "Outer box", kind: "packaging" as const, photo_url: null, on_hand: 5 },
      { id: "tape", name: "Tape", kind: "packaging" as const, photo_url: null, on_hand: 1 },
    ];
    const kit = [{ item_id: "box", qty: 1, lasts: 1 }, { item_id: "tape", qty: 1, lasts: 20 }];
    const first = packBox(items, kit, [{ item_id: "icon", qty: 1 }], 0);
    expect("items" in first && first.items.map((i) => i.on_hand)).toEqual([1, 4, 0]);
    const second = "items" in first ? packBox(first.items, kit, [{ item_id: "icon", qty: 1 }], 1) : null;
    expect(second && "items" in second && second.items.map((i) => i.on_hand)).toEqual([0, 3, 0]);
    expect(packBox(items, kit, [{ item_id: "icon", qty: 3 }], 0)).toEqual({ short: ["Icon"] });
  });
});
