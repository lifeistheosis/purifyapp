import { describe, expect, it } from "vitest";

import {
  dayGoalMailKey,
  dayGoals,
  dayGoalsToMail,
  daysBetween,
  extraOf,
  heldForOrders,
  isDay,
  type DayGoal,
  type HeldBack,
  type OpenOrder,
} from "../goalByDay";

/**
 * Goals with a day, counted (lib/admin/goalByDay.ts). Every figure and name
 * here is made up; his goals live in the database, never in the repository.
 */

const held = (h: Partial<HeldBack> = {}): HeldBack => ({
  billsCents: 30_000,
  billsFrom: "lines",
  ordersCents: 2_000,
  orders: 1,
  unknownItems: 0,
  boxesCents: 1_000,
  boxes: 2,
  ...h,
});

const goal = (g: Partial<DayGoal> = {}): DayGoal => ({ name: "A new desk", cents: 50_000, by: "2027-06-30", ...g });

describe("the extra", () => {
  it("is the bank less the bills, the open orders and the boxes", () => {
    expect(extraOf(120_000, held())).toBe(120_000 - 30_000 - 2_000 - 1_000);
  });

  it("is not known without the bank, and never read as zero", () => {
    expect(extraOf(null, held())).toBeNull();
    const d = dayGoals([goal()], { bankCents: null, bankNote: "The bank is not connected on this server.", held: held(), today: "2027-01-01" });
    expect(d.goals[0].extraCents).toBeNull();
    expect(d.goals[0].toGoCents).toBeNull();
    expect(d.goals[0].aWeekCents).toBeNull();
    expect(d.goals[0].reached).toBe(false);
    expect(d.goals[0].pct).toBe(0);
  });

  it("names a part it could not read and leaves it out", () => {
    const d = dayGoals([goal()], { bankCents: 120_000, bankNote: null, held: held({ ordersCents: null, boxesCents: null }), today: "2027-01-01" });
    expect(d.missing).toEqual(["the open orders", "the boxes to send"]);
    expect(d.goals[0].extraCents).toBe(90_000);
  });
});

describe("a goal with a day", () => {
  it("counts the days left with today and the day itself", () => {
    expect(daysBetween("2027-01-01", "2027-01-08")).toBe(7);
    const d = dayGoals([goal({ by: "2027-01-08" })], { bankCents: 0, bankNote: null, held: held(), today: "2027-01-01" });
    expect(d.goals[0].daysLeft).toBe(8);
  });

  it("asks a week's share of what is to go, and all of it in the last week", () => {
    // $500 to have free; $330 in the bank, all of it held back: $0 extra now, all $500 to go.
    const far = dayGoals([goal({ cents: 50_000, by: "2027-01-28" })], { bankCents: 33_000, bankNote: null, held: held(), today: "2027-01-01" });
    expect(far.goals[0].extraCents).toBe(0);
    expect(far.goals[0].toGoCents).toBe(50_000);
    expect(far.goals[0].daysLeft).toBe(28);
    expect(far.goals[0].aWeekCents).toBe(12_500);
    const near = dayGoals([goal({ cents: 50_000, by: "2027-01-03" })], { bankCents: 33_000, bankNote: null, held: held(), today: "2027-01-01" });
    expect(near.goals[0].aWeekCents).toBe(50_000);
  });

  it("is reached when the extra stands at its amount, and then asks nothing", () => {
    const d = dayGoals([goal({ cents: 50_000 })], { bankCents: 83_000, bankNote: null, held: held(), today: "2027-01-01" });
    expect(d.goals[0].extraCents).toBe(50_000);
    expect(d.goals[0].reached).toBe(true);
    expect(d.goals[0].pct).toBe(100);
    expect(d.goals[0].toGoCents).toBe(0);
    expect(d.goals[0].aWeekCents).toBeNull();
  });

  it("can fall back below its amount, and a negative extra is 0%", () => {
    const d = dayGoals([goal()], { bankCents: 10_000, bankNote: null, held: held(), today: "2027-01-01" });
    expect(d.goals[0].extraCents).toBe(-23_000);
    expect(d.goals[0].pct).toBe(0);
    expect(d.goals[0].toGoCents).toBe(73_000);
  });

  it("says when its day has passed, and asks nothing more", () => {
    const d = dayGoals([goal({ by: "2026-12-31" })], { bankCents: 0, bankNote: null, held: held(), today: "2027-01-01" });
    expect(d.goals[0].passed).toBe(true);
    expect(d.goals[0].daysLeft).toBe(0);
    expect(d.goals[0].aWeekCents).toBeNull();
  });

  it("lists the nearest day first", () => {
    const d = dayGoals([goal({ name: "Later", by: "2027-09-01" }), goal({ name: "Sooner", by: "2027-02-01" })], {
      bankCents: 0,
      bankNote: null,
      held: held(),
      today: "2027-01-01",
    });
    expect(d.goals.map((g) => g.name)).toEqual(["Sooner", "Later"]);
  });

  it("reads only real days", () => {
    expect(isDay("2027-02-28")).toBe(true);
    expect(isDay("2027-02-29")).toBe(false);
    expect(isDay("2027-2-28")).toBe(false);
    expect(isDay("tomorrow")).toBe(false);
  });
});

describe("the open orders", () => {
  const cost = new Map<string, number | null>([
    ["mug", 400],
    ["icon", 900],
    ["no-cost", null],
  ]);

  it("holds back each label, and the goods only while the supplier order is still to place", () => {
    const orders: OpenOrder[] = [
      { fulfillment_status: "pending", shipping_cents: 499, items: [{ product_id: "mug", quantity: 2 }] },
      { fulfillment_status: "supplier_order_placed", shipping_cents: 499, items: [{ product_id: "icon", quantity: 1 }] },
      { fulfillment_status: "packaged", shipping_cents: 0, items: [{ product_id: "icon", quantity: 1 }] },
    ];
    expect(heldForOrders(orders, cost)).toEqual({ cents: 499 + 800 + 499, orders: 3, unknownItems: 0 });
  });

  it("leaves out an order sent or ended", () => {
    const orders: OpenOrder[] = ["shipped", "delivered", "cancelled", "refunded"].map((s) => ({
      fulfillment_status: s,
      shipping_cents: 499,
      items: [{ product_id: "mug", quantity: 1 }],
    }));
    expect(heldForOrders(orders, cost)).toEqual({ cents: 0, orders: 0, unknownItems: 0 });
  });

  it("counts an item with no cost in Catalogue and never prices it at zero", () => {
    const orders: OpenOrder[] = [
      { fulfillment_status: "supplier_order_needed", shipping_cents: 499, items: [{ product_id: "no-cost", quantity: 3 }, { product_id: null, quantity: 1 }] },
    ];
    expect(heldForOrders(orders, cost)).toEqual({ cents: 499, orders: 1, unknownItems: 4 });
  });
});

describe("the email", () => {
  it("mails a goal reached before its day is out, and not one passed or not reached", () => {
    const d = dayGoals(
      [goal({ name: "Reached", cents: 10_000 }), goal({ name: "Not yet", cents: 900_000 }), goal({ name: "Passed", cents: 10_000, by: "2026-12-01" })],
      { bankCents: 83_000, bankNote: null, held: held(), today: "2027-01-01" },
    );
    expect(dayGoalsToMail(d).map((g) => g.name)).toEqual(["Reached"]);
    expect(dayGoalsToMail(null)).toEqual([]);
  });

  it("keys a goal by its day, amount and name, so a changed goal is a new one", () => {
    expect(dayGoalMailKey(goal({ name: "A new desk!", cents: 50_000, by: "2027-06-30" }))).toBe("goal_day:2027-06-30:50000:a-new-desk");
    expect(dayGoalMailKey(goal({ cents: 60_000 }))).not.toBe(dayGoalMailKey(goal()));
    expect(dayGoalMailKey(goal({ name: "!!!" }))).toBe("goal_day:2027-06-30:50000:goal");
  });
});
