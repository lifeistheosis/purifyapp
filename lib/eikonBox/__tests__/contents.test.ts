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
