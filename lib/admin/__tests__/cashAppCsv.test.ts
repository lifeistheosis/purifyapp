// Before the LLC (his word, 2026-11-30: "track what from my personal account went to purify before we
// had the LLC setup"). A made-up Cash App export, in the columns Cash App's own export is described
// with; no one's real payments.

import { describe, expect, it } from "vitest";

import { afterTheLlc, centsOf, cpaCsv, csvRows, dayOfDate, markAllTo, mergePayments, readCashApp, totals, WHAT_FOR } from "../cashAppCsv";

const FILE = [
  "﻿Transaction ID,Date,Transaction Type,Currency,Amount,Fee,Net Amount,Asset Type,Asset Price,Asset Amount,Status,Notes,Name of sender/receiver,Account",
  "a1,2025-02-03 10:12:00 EST,Cash Card Debit,USD,-$7.00,$0,-$7.00,,,,COMPLETE,,RENDER.COM,Visa Debit 1234",
  'a2,2025-02-10 09:00:00 EST,Cash Card Debit,USD,"-$1,299.00",$0,"-$1,299.00",,,,COMPLETE,"laptop, for the app",BEST BUY,Visa Debit 1234',
  "a3,2025-02-11 12:00:00 EST,Sent P2P,USD,-$20.00,$0,-$20.00,,,,COMPLETE,lunch,Jordan M,Your Cash",
  "a4,2025-02-12 12:00:00 EST,Received P2P,USD,$50.00,$0,$50.00,,,,COMPLETE,,Sam K,Your Cash",
  "a5,2025-02-13 12:00:00 EST,Cash Card Debit,USD,-$7.00,$0,-$7.00,,,,FAILED,,RENDER.COM,Visa Debit 1234",
  "a6,2025-03-03 08:00:00 EST,Cash Card Debit,USD,-$7.00,$0,-$7.00,,,,COMPLETE,,RENDER.COM,Visa Debit 1234",
  "a7,2025-03-05 08:00:00 EST,Cash Card Debit,USD,-$99.00,$0,-$99.00,,,,COMPLETE,,APPLE.COM/BILL,Visa Debit 1234",
  "a8,2025-01-03 08:00:00 EST,Cash Card Debit,USD,-$7.00,$0,-$7.00,,,,COMPLETE,,RENDER.COM,Visa Debit 1234",
].join("\r\n");

describe("reading a Cash App file", () => {
  it("keeps only money out, completed, before the day Purify's own bank took over", () => {
    const res = readCashApp(FILE, "2025-03-04");
    if (!res.ok) throw new Error(res.error);
    expect(res.read).toBe(8);
    // a4 came in, a5 failed, a7 is after the day; a6 is on the day before it and stays.
    expect(res.payments.map((p) => p.id).sort()).toEqual(["a1", "a2", "a3", "a6", "a8"]);
    const laptop = res.payments.find((p) => p.id === "a2");
    expect(laptop).toEqual({ id: "a2", date: "2025-02-10", cents: 129900, to: "BEST BUY", type: "Cash Card Debit", note: "laptop, for the app" });
  });

  it("keeps every payment out, completed, while Purify's bills still come from his card (no such day yet)", () => {
    // His statements, 2026-12-03: his own card paid Purify's bills for a month after the LLC was formed.
    const res = readCashApp(FILE, "");
    if (!res.ok) throw new Error(res.error);
    expect(res.payments.map((p) => p.id).sort()).toEqual(["a1", "a2", "a3", "a6", "a7", "a8"]);
  });

  it("refuses a file with no date or amount, naming only its columns", () => {
    const res = readCashApp("Who,What\nx,y\n", "2025-03-04");
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.columns).toEqual(["Who", "What"]);
  });

  it("reads quoted fields, doubled quotes and line breaks inside quotes", () => {
    expect(csvRows('a,"b ""c""","d\ne"\r\n1,2,3')).toEqual([
      ["a", 'b "c"', "d\ne"],
      ["1", "2", "3"],
    ]);
  });

  it("reads the amounts and the days Cash App writes", () => {
    expect(centsOf("-$1,234.56")).toBe(-123456);
    expect(centsOf("($7.00)")).toBe(-700);
    expect(centsOf("$-7.00")).toBe(-700);
    expect(centsOf("$50")).toBe(5000);
    expect(centsOf("n/a")).toBeNull();
    expect(dayOfDate("2025-02-03 10:12:00 EST")).toBe("2025-02-03");
    expect(dayOfDate("3/9/2025")).toBe("2025-03-09");
  });
});

describe("marking, adding up and the CPA's list", () => {
  const res = readCashApp(FILE, "2025-03-04");
  const payments = res.ok ? res.payments : [];

  it("never counts a payment twice when a second file overlaps the first", () => {
    expect(mergePayments(payments, payments)).toHaveLength(payments.length);
    expect(mergePayments(payments, payments)[0].date >= mergePayments(payments, payments).at(-1)!.date).toBe(true);
  });

  it("marks every payment to one name at once, and adds up only what is For Purify", () => {
    const marks = markAllTo(payments, {}, "RENDER.COM", { state: "purify", what: "Hosting and services" });
    expect(Object.keys(marks).sort()).toEqual(["a1", "a6", "a8"]);
    const withLaptop = { ...marks, a2: { state: "purify" as const, what: "Equipment" }, a3: { state: "not" as const } };
    const all = 700 * 3 + 129900;
    expect(totals(payments, withLaptop)).toEqual({ purifyCents: all, purify: 4, open: 0, beforeCents: all, afterCents: 0 });
    // After the LLC was formed on Feb 5: the laptop (Feb 10) and March's Render (Mar 3), his own money all the same.
    expect(totals(payments, withLaptop, "2025-02-05")).toEqual({ purifyCents: all, purify: 4, open: 0, beforeCents: 1400, afterCents: 700 + 129900 });
  });

  it("offers goods bought to sell as a line of their own, apart from bills and equipment", () => {
    // His word, 2026-12-03: Temu is "where I actually source the items" for the shop.
    expect(WHAT_FOR).toContain("Goods to sell (inventory)");
    expect(new Set(WHAT_FOR).size).toBe(WHAT_FOR.length);
  });

  it("counts the day the LLC was formed with before it: the filing fee that formed it is paid that day", () => {
    expect(afterTheLlc("2026-10-22", "2026-10-22")).toBe(false);
    expect(afterTheLlc("2026-10-23", "2026-10-22")).toBe(true);
    expect(afterTheLlc("2026-10-21", "2026-10-22")).toBe(false);
    expect(afterTheLlc("2026-10-23", "")).toBe(false);
  });

  it("writes the CPA's list oldest first, with the total, and quotes what needs it", () => {
    const marks = { a8: { state: "purify" as const, what: "Hosting and services" }, a2: { state: "purify" as const, what: "Equipment", note: "MacBook" } };
    const csv = cpaCsv(payments, marks).trim().split("\r\n");
    expect(csv[0]).toBe("Date,Paid to,Amount (USD),What for,When,Note,Cash App note,Cash App type,Cash App transaction ID");
    expect(csv[1]).toBe("2025-01-03,RENDER.COM,7.00,Hosting and services,Before the LLC,,,Cash Card Debit,a8");
    expect(csv[2]).toBe('2025-02-10,BEST BUY,1299.00,Equipment,Before the LLC,MacBook,"laptop, for the app",Cash Card Debit,a2');
    expect(csv[3]).toBe("Total,,1306.00,,,,,,");
    expect(csv).toHaveLength(4);
  });

  it("says which payments came after the LLC, with a total for each part, when some did", () => {
    const marks = { a8: { state: "purify" as const, what: "Hosting and services" }, a2: { state: "purify" as const, what: "Equipment" } };
    const csv = cpaCsv(payments, marks, "2025-02-05").trim().split("\r\n");
    expect(csv[1]).toBe("2025-01-03,RENDER.COM,7.00,Hosting and services,Before the LLC,,,Cash Card Debit,a8");
    expect(csv[2]).toBe('2025-02-10,BEST BUY,1299.00,Equipment,"After the LLC, paid personally",,"laptop, for the app",Cash Card Debit,a2');
    expect(csv.slice(3)).toEqual(["Total before the LLC,,7.00,,,,,,", '"Total after the LLC, paid personally",,1299.00,,,,,,', "Total,,1306.00,,,,,,"]);
  });
});
