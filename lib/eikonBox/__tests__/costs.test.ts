import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { boughtByItem, boxCostParts, boxMargin, centsOf, dollars, monthMoney, partsOf, shoppingList, unitCostOf, withCosts } from "../costs";
import { boxCost } from "../ledger";
import type { StockItem } from "../stock";

// What an EIKON Box costs (his word, 2026-12-18): each purchase kept so each thing's unit cost is known, a box's total
// live against what a member pays (about $20), and a shopping list for the month kept inside the margin.
const item = (id: string, name: string, kind: "goods" | "packaging", on_hand: number): StockItem => ({ id, name, kind, photo_url: null, on_hand });

describe("the box's costs", () => {
  const shelf = [
    item("icon", "Icon", "goods", 3),
    item("rope", "Prayer rope", "goods", 10),
    item("plus", "Plus card", "goods", 50),
    item("outer", "Outer box", "packaging", 20),
    item("tape", "Tape", "packaging", 1),
  ];
  const buys = [
    { item_id: "icon", delta: 10, paid_cents: 6000 }, // $6 each
    { item_id: "icon", delta: 10, paid_cents: 8000 }, // then $8 each: $7 on average
    { item_id: "rope", delta: 20, paid_cents: 6200 }, // $3.10 each
    { item_id: "plus", delta: 100, paid_cents: 3500 }, // 35 cents each
    { item_id: "outer", delta: 50, paid_cents: 4500 }, // 90 cents each
    { item_id: "tape", delta: 3, paid_cents: 1000 }, // three rolls for $10
    { item_id: "outer", delta: 5, paid_cents: null }, // counted before costs were kept: no price
  ];

  it("knows each thing's unit cost from what was paid over what came", () => {
    const bought = boughtByItem(buys);
    expect(unitCostOf(bought.get("icon"))).toBe(700);
    expect(unitCostOf(bought.get("outer"))).toBe(90);
    expect(unitCostOf(bought.get("tape"))).toBeCloseTo(333.333, 2);
    expect(unitCostOf(bought.get("none"))).toBeNull();
  });

  const costed = withCosts(shelf, boughtByItem(buys));
  const kit = [
    { item_id: "outer", qty: 1, lasts: 1 },
    { item_id: "tape", qty: 1, lasts: 20 },
  ];
  const box = [
    { item_id: "icon", qty: 1 },
    { item_id: "rope", qty: 1 },
    { item_id: "plus", qty: 1 },
  ];

  it("adds a box up live: goods, the kit's share, the postage, against what a member pays", () => {
    const r = boxCostParts(box, kit, costed, 450);
    expect("parts" in r && r.parts).toBeTruthy();
    if (!("parts" in r)) return;
    // icon 7.00 + rope 3.10 + Plus card 0.35 = 10.45; outer 0.90 + a twentieth of a $3.33 roll 0.17; postage 4.50
    expect(Math.round(r.parts.goods)).toBe(1045);
    expect(Math.round(r.parts.packing)).toBe(107);
    expect(Math.round(r.parts.total)).toBe(1602);
    expect(boxMargin(r.parts.total, 2000)).toEqual({ keptCents: 2000 - r.parts.total, over: false });
    expect(boxMargin(2150, 2000).over).toBe(true);
  });

  it("names what has no cost yet, and the postage when it is not set, instead of a total on a guess", () => {
    const r = boxCostParts([{ item_id: "icon", qty: 1 }], kit, withCosts(shelf, new Map()), null);
    expect(r).toEqual({ missing: ["Icon", "Outer box", "Tape", "Postage"] });
  });

  it("lists the month's shopping: what to buy, how many, and its total", () => {
    // Five boxes: five icons (3 on hand: buy 2), five ropes (10 on hand), five Plus cards (50), five outer boxes (20),
    // one roll of tape (a roll lasts 20 boxes; 1 on hand).
    const boxes = Array.from({ length: 5 }, () => box);
    const list = shoppingList(boxes, kit, costed);
    const icon = list.lines.find((l) => l.item.id === "icon");
    expect(icon).toMatchObject({ need: 5, onHand: 3, toBuy: 2, costCents: 1400 });
    expect(list.lines.find((l) => l.item.id === "tape")).toMatchObject({ need: 1, toBuy: 0, costCents: 0 });
    expect(list.lines[0].item.id).toBe("icon");
    expect(list.totalCents).toBe(1400);
    expect(list.unknown).toEqual([]);
  });

  it("sets the month's boxes against what members pay for them", () => {
    const boxes = Array.from({ length: 5 }, () => box);
    const m = monthMoney(boxes, kit, costed, 450, 2000);
    expect(m).toMatchObject({ boxes: 5, payCents: 10000, over: false });
    expect(m?.keptCents).toBe(10000 - (m?.costCents ?? 0));
    expect(monthMoney(boxes, kit, costed, null, 2000)).toBeNull();
    expect(dollars(1602)).toBe("$16.02");
    expect(dollars(-150)).toBe("-$1.50");
  });

  it("shows each part it knows while one price is still missing", () => {
    // The tape has no price: the goods still add up, the packing waits, and the tape is named.
    const noTape = costed.map((i) => (i.id === "tape" ? { ...i, unit_cost_cents: null } : i));
    const p = partsOf(box, kit, noTape);
    expect(Math.round(p.goods ?? -1)).toBe(1045);
    expect(p.packing).toBeNull();
    expect(p.missing).toEqual(["Tape"]);
    // The same counting for the whole box and for a member's ledger.
    expect(boxCost(box, kit, costed, 450)).toBe(1602);
    expect(boxCost(box, kit, noTape, 450)).toBeNull();
  });

  it("reads dollars as he types them", () => {
    expect(centsOf("4.5")).toBe(450);
    expect(centsOf("$20")).toBe(2000);
    expect(centsOf("1,250.99")).toBe(125099);
    expect(centsOf(".35")).toBe(35);
    expect(centsOf("0")).toBe(0);
    expect(centsOf("")).toBeNull();
    expect(centsOf("4.505")).toBeNull();
    expect(centsOf("-3")).toBeNull();
    expect(centsOf("abc")).toBeNull();
  });
});

describe("purchases and the box's figures, saved", () => {
  const SQL = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261218214247_eikon_box_costs.sql"), "utf8");
  const ROUTE = fs.readFileSync(path.join(process.cwd(), "app/api/admin/eikon-box/packing/route.ts"), "utf8");

  it("adds a purchase to the log and the box's two figures, written to run twice", () => {
    expect(SQL).toContain("add column if not exists paid_cents int");
    expect(SQL).toContain("drop constraint if exists eikon_stock_moves_reason_check");
    expect(SQL).toContain("check (reason in ('add', 'set', 'pack', 'unpack', 'buy'))");
    expect(SQL).toContain("create table if not exists public.eikon_box_settings");
    expect(SQL).toContain("on conflict (id) do nothing");
    expect(SQL).toContain("alter table public.eikon_box_settings enable row level security");
    // Admin only: no policy, so the public key reads none of it.
    expect(SQL).not.toMatch(/create policy/i);
  });

  it("takes a purchase, takes one back, and saves his figures; before the SQL runs, the packing still loads", () => {
    for (const a of ['z.literal("buy")', 'z.literal("remove_buy")', 'z.literal("settings")']) expect(ROUTE).toContain(a);
    // A purchase is saved before the count rises, so a count never rises with no price behind it.
    expect(ROUTE.indexOf('reason: "buy", paid_cents: p.paid_cents')).toBeLessThan(ROUTE.indexOf("await putBack(admin, { item_id: p.item_id, qty: p.qty }, now)"));
    // Only a purchase is taken back here, and never below zero.
    expect(ROUTE).toContain('if (move.reason !== "buy")');
    expect(ROUTE).toContain("Math.max(0, (item.on_hand as number) - (move.delta as number))");
    // A missing costs table is no reason to lose the shelf.
    expect(ROUTE).toContain("return { buys: [], boxPriceCents: 2000, postageCents: null, costsReady: false }");
  });
});
