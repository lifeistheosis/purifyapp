import { describe, expect, it } from "vitest";

import type { TodayPart } from "../briefToday";
import { moneyWindow, type MoneyOrder } from "../money";
import { moneyChart } from "../moneyChart";
import {
  attention,
  briefSubject,
  cents,
  isQuiet,
  moneyDays,
  moved,
  needsHim,
  scrubLine,
  spanFor,
  workedAndNot,
  type BriefFigures,
  type BriefSpan,
} from "../ownerBrief";
import type { PlusFact } from "../plusHistory";
import { lastWeek } from "../weekly";

/**
 * The owner's brief (docs/plans/owner-desk.md section 3; his yes of
 * 2026-11-13): its figures and its words. Its rules, each held here or beside
 * (briefEmail.test.ts holds the letter they are drawn in): one screen for
 * yesterday, the week on the weekly day; what needs him first and never a
 * count of what is late; "not read" or "not kept yet", never 0; no reader's
 * name or address; a quiet day in one line.
 * Every figure below is made up for the test.
 */

const TUESDAY = new Date("2026-11-17T12:30:00Z"); // 7:30 AM in New York
const MONDAY = new Date("2026-11-16T12:30:00Z");

const col = (shop: number, plus: number, box: number, refunds = 0) => ({ shop, plus, box, unnamed: 0, refunds });

function figures(span: BriefSpan, over: Partial<BriefFigures> = {}): BriefFigures {
  return {
    span,
    readers: {
      days: span.days.map((day, i) => ({ day, visitors: 100 + i, views: 700, signups: 2 })),
      visitors: { now: 140, before: 150 },
      views: { now: 900, before: 800 },
      signups: { now: 5, before: 3 },
    },
    plus: { joined: { now: 3, before: 2 }, trials: 1, renewalOff: 1, left: 0, cardFailed: 0, priorKept: true },
    money: {
      days: span.days.map((day) => ({ day, ...col(1000, 499, 0) })),
      total: col(4500, 998, 2900, 500),
      prior: col(3000, 499, 0),
      orders: { now: 2, before: 1 },
      subs: "kept",
      subsFrom: "2026-11-01",
      priorKept: true,
    },
    opened: { saints: [{ label: "St. Xenia", count: 4 }], prayers: [], chapters: [{ label: "John 1", count: 3 }] },
    community: { replies: 6, answered: [{ label: "On the Nativity Fast", count: 4 }], questions: { count: 1, unanswered: 1, top: [] } },
    misses: { total: 5, top: [{ label: "st herman", count: 4 }] },
    errors: { total: 0, top: [] },
    context: [],
    waiting: { messages: 0, refunds: 0, toPost: 0 },
    week: null,
    tests: null,
    ...over,
  };
}

const TODAY: TodayPart = { day: "2026-11-17", needs: [], pieces: [], board: null, boardError: null };

describe("the span", () => {
  it("is yesterday against the same day last week, on a daily brief", () => {
    const s = spanFor(TUESDAY, false);
    expect(s).toMatchObject({ kind: "day", start: "2026-11-16", end: "2026-11-16", priorStart: "2026-11-09", priorEnd: "2026-11-09" });
    expect(s.label).toBe("Monday, November 16");
  });

  it("is the seven days to yesterday against the seven before, and on a Monday it is the Monday letter's week", () => {
    const s = spanFor(MONDAY, true);
    const letter = lastWeek(MONDAY);
    expect([s.start, s.end, s.priorStart, s.priorEnd]).toEqual([letter.start, letter.end, letter.priorStart, letter.priorEnd]);
    expect(s.days).toHaveLength(7);
    expect(s.label).toBe("November 9 to 15");
    // A week that ends in the next month names both.
    expect(spanFor(new Date("2027-01-04T12:30:00Z"), true).label).toBe("December 28 to January 3");
  });
});

describe("money", () => {
  it("is counted by Money's chart's own rules, day for day", () => {
    const now = new Date("2026-11-16T20:00:00Z");
    const orders: MoneyOrder[] = [
      { id: "a", total_cents: 4500, payment_status: "paid", created_at: "2026-11-14T09:00:00Z", paid_at: "2026-11-14T09:01:00Z" },
      { id: "b", total_cents: 2000, payment_status: "refunded", created_at: "2026-11-15T09:00:00Z", paid_at: null },
      { id: "c", total_cents: 9900, payment_status: "paid", created_at: "2026-11-16T09:00:00Z", paid_at: "2026-11-16T10:00:00Z" },
    ];
    const refunds = new Map([["c", 900]]);
    const fact = (over: Partial<PlusFact>): PlusFact => ({
      type: "INITIAL_PURCHASE",
      user_id: "u",
      store: "PLAY_STORE",
      product_id: "purify_plus:monthly",
      environment: "PRODUCTION",
      period_type: "NORMAL",
      price_usd: 4.99,
      takehome: 0.85,
      trial_conversion: null,
      reason: null,
      event_at: "2026-11-15T12:00:00Z",
      expires_at: null,
      ...over,
    });
    const facts = [fact({}), fact({ product_id: "purify_pro:monthly", price_usd: 29, event_at: "2026-11-16T12:00:00Z" }), fact({ type: "CANCELLATION", reason: "CUSTOMER_SUPPORT", price_usd: -4.99, event_at: "2026-11-16T13:00:00Z" })];
    const w = moneyWindow("30d", now);
    const chart = moneyChart({ orders, refunds, plus: { state: "ok", facts, since: "2026-11-01T00:00:00Z" }, w, now });
    const days = ["2026-11-14", "2026-11-15", "2026-11-16"];
    const mine = moneyDays({ orders, refunds, plus: facts, days });
    const first = Date.parse(w.since);
    for (const d of mine) {
      const i = Math.round((Date.parse(`${d.day}T00:00:00Z`) - first) / 86_400_000);
      const { day, ...cols } = d;
      expect(cols, day).toEqual(chart.current[i]);
    }
  });

});

describe("no reader's name or address", () => {
  it("drops a line that holds an address, a phone number, a link or a handle", () => {
    expect(scrubLine("How do you keep the Nativity Fast?")).toBe("How do you keep the Nativity Fast?");
    expect(scrubLine("write me at mary@example.org")).toBeNull();
    expect(scrubLine("call 555 123 4567 tonight")).toBeNull();
    expect(scrubLine("see https://example.com/x")).toBeNull();
    expect(scrubLine("thanks @johnny")).toBeNull();
    expect(scrubLine("a".repeat(120))?.length).toBeLessThanOrEqual(80);
  });
});

describe("what it says on its own", () => {
  it("says what a figure did beside the one before it, and never by a percentage of nothing", () => {
    expect(moved({ now: 5, before: 3 })).toBe("Up 67%");
    expect(moved({ now: 140, before: 150 })).toBe("Down 7%");
    expect(moved({ now: 4, before: 4 })).toBe("The same");
    expect(moved({ now: 4, before: 0 })).toBe("Up from none");
    expect(moved({ now: 0, before: 4 })).toBe("Down 100%");
    expect(moved({ now: 1001, before: 1000 })).toBe("A little up");
    expect(moved({ now: 999, before: 1000 })).toBe("A little down");
  });

  it("says money with its cents, so that a column of amounts reads as one", () => {
    expect([cents(450000), cents(5), cents(0), cents(-1250)]).toEqual(["$4,500.00", "$0.05", "$0.00", "-$12.50"]);
  });

  it("names what rose, what fell and what stood, the largest move first", () => {
    const of = (f: BriefFigures) => {
      const { worked, not, same } = workedAndNot(f);
      const say = (list: typeof worked) => list.map((x) => `${x.name}: ${x.value}, ${x.moved}`);
      return { worked: say(worked), not: say(not), same: say(same) };
    };
    const f = figures(spanFor(TUESDAY, false));
    expect(of(f)).toEqual({
      worked: ["Money in: $83.98, Up 140%", "Shop orders: 2, Up 100%", "New accounts: 5, Up 67%", "Plus members joined: 3, Up 50%"],
      not: ["Visitors: 140, Down 7%"],
      same: [],
    });
    // What stood is said as that: it neither worked nor failed.
    if (typeof f.readers !== "string") f.readers.signups = { now: 5, before: 5 };
    expect(of(f).same).toEqual(["New accounts: 5, The same"]);
    // Before subscriptions were kept, the money is not compared whole: only the shop's.
    const early = figures(spanFor(TUESDAY, false));
    if (typeof early.money !== "string") early.money.priorKept = false;
    const earlyLines = of(early).worked;
    expect(earlyLines).toContain("Shop money: $45.00, Up 50%");
    expect(earlyLines.join(" ")).not.toContain("Money in");
  });

  it("gives three things worth his attention, never repeating what waits on him, each with the page it is on", () => {
    const f = figures(spanFor(MONDAY, true), {
      waiting: { messages: 2, refunds: 1, toPost: 3 },
      errors: { total: 4, top: [{ label: "timeout", under: "On the server, /api/x", count: 3 }] },
    });
    const three = attention(f);
    expect(three).toEqual([
      { name: "Ask a Priest", line: "A question has no answer yet", tab: "community" },
      { name: "“st herman”", line: "Searched for 4 times and not found", tab: "content" },
      { name: "4 errors", line: "On the server, /api/x: timeout (3 times)", tab: "health" },
    ]);
    expect(three.map((x) => `${x.name} ${x.line}`).join(" ")).not.toMatch(/refund|message|not yet sent/i);
  });

  it("puts a test that has its answer first, since only his word ends it, and says nothing of one that waits", () => {
    const waits = { id: "account-place", asks: "Where should an account be offered?", word: "Wait", line: "Learning: too few yet.", progress: "Its last day is February 9, 2027.", needsHim: false };
    const settled = { ...waits, id: "day1-guided", word: '"guided"', line: 'Settled on "guided".', needsHim: true };
    const ended = { ...waits, id: "sheet-order", word: "Stop", line: "Ended on its last day unsettled.", needsHim: true };
    const names = (f: BriefFigures) => attention(f).map((x) => x.name).join(" ");
    expect(names(figures(spanFor(MONDAY, true), { tests: [waits] }))).not.toMatch(/test/);
    const three = attention(figures(spanFor(MONDAY, true), { tests: [waits, settled, ended] }));
    expect(three[0]).toEqual({ name: "The test “day1-guided”", line: 'Its answer: "guided". Making it permanent is your word', tab: "onboarding" });
    expect(three[1]).toEqual({ name: "The test “sheet-order”", line: "Ended on its last day with no answer", tab: "onboarding" });
    expect(names(figures(spanFor(MONDAY, true), { tests: "not read" }))).not.toMatch(/test/);
  });

  it("names everything that needs him, the board's first, each with what to do and the page it is done on", () => {
    const f = figures(spanFor(TUESDAY, false), { waiting: { messages: 2, refunds: 1, toPost: 3 } });
    expect(needsHim(f, { needs: [{ text: "2.1 drop: with the store submissions", when: "since Nov 15", rule: "drop:2.1:m:submit" }] })).toEqual([
      { name: "Purify 2.1", line: "Store texts, then submit both builds · since Nov 15", tab: "drop" },
      { name: "A refund request", line: "Waits for your decision", tab: "orders" },
      { name: "2 messages", line: "Wait for your answer", tab: "messages" },
      { name: "3 paid orders", line: "Not yet sent", tab: "orders" },
    ]);
    // What could not be read is no zero and no need: the letter says it was not read.
    expect(needsHim(figures(spanFor(TUESDAY, false), { waiting: { messages: null, refunds: null, toPost: null } }), { needs: [] })).toEqual([]);
  });

  it("calls a day quiet only when every figure was read and came back empty", () => {
    const span = spanFor(TUESDAY, false);
    const empty = figures(span, {
      plus: { joined: { now: 0, before: 0 }, trials: 0, renewalOff: 0, left: 0, cardFailed: 0, priorKept: true },
      money: { days: [{ day: span.end, ...col(0, 0, 0) }], total: col(0, 0, 0), prior: col(0, 0, 0), orders: { now: 0, before: 0 }, subs: "kept", subsFrom: null, priorKept: true },
      community: { replies: 0, answered: [], questions: { count: 0, unanswered: 0, top: [] } },
    });
    expect(isQuiet(empty, TODAY)).toBe(true);
    expect(isQuiet({ ...empty, errors: "not read" }, TODAY)).toBe(false);
    expect(isQuiet(empty, { ...TODAY, needs: [{ text: "Open this month's EIKON Box drop", when: "today" }] })).toBe(false);
    // What waits in the panel, or his board, not read: nobody knows that the day was quiet.
    expect(isQuiet({ ...empty, waiting: { messages: null, refunds: 0, toPost: 0 } }, TODAY)).toBe(false);
    expect(isQuiet(empty, { ...TODAY, boardError: "admin_tasks: timeout" })).toBe(false);
    expect(briefSubject(empty, TODAY)).toBe("Monday: a quiet day");
  });
});

describe("the subject", () => {
  it("names what needs him first, and never counts what is late", () => {
    const f = figures(spanFor(TUESDAY, false));
    const today: TodayPart = {
      ...TODAY,
      needs: [
        { text: "The EIKON Box drop: not opened for 2 months", when: null, rule: "eikon-open" },
        { text: "Call the printer", when: "today" },
      ],
    };
    const subject = briefSubject(f, today);
    expect(subject).toBe("Needs you: the EIKON Box and 1 more · Monday: 140 visitors, 5 new accounts, $83.98 in");
    expect(subject).not.toMatch(/late|overdue/i);
  });

  it("says when a piece goes out, when nothing needs him", () => {
    const today: TodayPart = {
      ...TODAY,
      pieces: [{ ruleKey: "email-weekly:2026-W47", name: "The Sunday email", kind: "weekly", periodKey: "2026-W47", subject: "The week ahead", state: "goes", at: "12 noon", why: null }],
    };
    expect(briefSubject(figures(spanFor(TUESDAY, false)), today)).toMatch(/^The Sunday email goes out at 12 noon · Monday: /);
  });
});
