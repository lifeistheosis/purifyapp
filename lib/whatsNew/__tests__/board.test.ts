import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

// The table, as the website asks it: what is published, dated no later than it says, the newest first, one row.
const table = vi.hoisted(() => ({ rows: [] as { date: string; headline: string; status: string }[], down: false }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => {
    if (table.down) throw new Error("no key on this machine");
    let rows = table.rows;
    const ask = {
      from: () => ask,
      select: () => ask,
      eq: (key: "status", value: string) => ((rows = rows.filter((r) => r[key] === value)), ask),
      lte: (key: "date", value: string) => ((rows = rows.filter((r) => r[key] <= value)), ask),
      order: () => ((rows = [...rows].sort((a, b) => (a.date < b.date ? 1 : -1))), ask),
      limit: (n: number) => ((rows = rows.slice(0, n)), ask),
      maybeSingle: async () => ({ data: rows[0] ?? null, error: null }),
    };
    return ask;
  },
}));

import manifest from "@/data/library/new.json";
import {
  BOARD_MESSAGES,
  boardMessageAgeDays,
  currentBoardMessage,
} from "@/lib/whatsNew/board";
import { getBoardMessage } from "@/lib/whatsNew/boardLive";
import { ENTRIES } from "@/lib/whatsNew/entries";
import { heraldDay, OPENS_AT } from "@/lib/whatsNew/opens";
import { CURRENT_VERSION } from "@/lib/whatsNew/version";
import { boardFreshness, STALE_DAYS } from "@/scripts/lib/release-board.mjs";

/**
 * The board message replaced a hand-written block that sat on Beta 1.7 for
 * eight releases because nothing ever pointed out it had gone stale. These
 * tests are the thing that points it out.
 */

describe("weekly board message", () => {
  it("has at least one message", () => {
    expect(BOARD_MESSAGES.length).toBeGreaterThan(0);
  });

  it("returns the newest by date, whatever order the file is in", () => {
    const current = currentBoardMessage(Date.parse("2100-01-01T12:00:00Z"));
    expect(current).toBeDefined();
    for (const m of BOARD_MESSAGES) {
      expect(m.date <= current!.date).toBe(true);
    }
  });

  it("keeps every entry well formed", () => {
    for (const m of BOARD_MESSAGES) {
      expect(m.date, `${m.week} date`).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(m.week, `${m.date} week`).toMatch(/^\d{4}-W\d{2}$/);
      expect(m.eyebrow.trim(), `${m.week} eyebrow`).not.toBe("");
      expect(m.headline.trim(), `${m.week} headline`).not.toBe("");
      expect(m.body.length, `${m.week} body`).toBeGreaterThan(0);
      for (const p of m.body) expect(p.trim(), `${m.week} paragraph`).not.toBe("");
    }
  });

  it("uses no em dashes, per the house style", () => {
    for (const m of BOARD_MESSAGES) {
      const blob = [m.eyebrow, m.headline, ...m.body].join(" ");
      expect(blob.includes("—"), `${m.week} contains an em dash`).toBe(false);
    }
  });

  it("has no duplicate weeks", () => {
    const weeks = BOARD_MESSAGES.map((m) => m.week);
    expect(new Set(weeks).size).toBe(weeks.length);
  });

  it("computes an age, so staleness is measurable", () => {
    // The clock is derived from the newest message, not hardcoded. It used to
    // be a fixed 2026-08-02, chosen when the seed message was the only entry,
    // and it went negative the first time a message newer than that date was
    // added. Deriving it tests the arithmetic instead of the contents, so
    // writing a weekly note can never fail this.
    const newest = new Date(`${BOARD_MESSAGES[0].date}T12:00:00Z`);
    expect(boardMessageAgeDays(newest)).toBe(0);
    expect(
      boardMessageAgeDays(new Date(newest.getTime() + 10 * 86_400_000)),
    ).toBe(10);
  });

  it("WARNS when the newest message is over three weeks old", () => {
    // Not a hard failure: a quiet fortnight is allowed, and a red build over
    // an unwritten note would just get skipped. Three weeks means the weekly
    // cadence has actually lapsed and someone should notice.
    const age = boardMessageAgeDays();
    if (age !== null && age > 21) {
      console.warn(
        `[board] the weekly message is ${age} days old. Add a new entry to data/changelog/board.json.`,
      );
    }
    expect(true).toBe(true);
  });

  it(`is no more than ${STALE_DAYS} days older than the note of the release it ships with`, () => {
    // Unlike the warning above, this one fails. A store build carries this
    // file for as long as it is installed, and shows it whenever the table
    // cannot be reached, so a stale message here is a stale message in every
    // copy of the release. 1.6 came within a step of shipping one from
    // 2026-09-08. Measured against the note's date, not today's, so it holds
    // a release to its own day and never fails just because time passed.
    // `node scripts/release.mjs check` asks the same, with the same rule.
    const note = ENTRIES.find((e) => e.version === CURRENT_VERSION);
    expect(note, `no ${CURRENT_VERSION} note in data/changelog/entries.json`).toBeDefined();
    const { stale, newest, days } = boardFreshness(BOARD_MESSAGES, note!.date);
    expect(
      stale,
      `the newest board message, ${newest?.week} (${newest?.date}), is ${days} days older than the ${CURRENT_VERSION} note. ` +
        "Run node scripts/release.mjs board, or pull a newer one: node scripts/patch-notes.mjs pull --apply",
    ).toBe(false);
  });
});

// His word, 2026-11-29: "whenever a new update comes out ensure it automatically update this too
// (incorporate it into the drop kits also (crucial rule)". The table still said "1.7 is here" three
// weeks after 1.9 shipped, while the release's own message was in the file.
describe("the message readers see follows each release", () => {
  const row = (date: string, headline: string) => ({ week: "w", date, eyebrow: "This week at Purify", headline, body: [] });

  it("is the newer of the table's and the release's file, the table's on the same day", async () => {
    const { newerBoard } = await import("@/lib/whatsNew/board");
    expect(newerBoard(row("2026-10-19", "1.7 is here"), row("2026-11-10", "1.9 is here"))).toEqual({ message: row("2026-11-10", "1.9 is here"), from: "file" });
    expect(newerBoard(row("2026-11-20", "A week of fixes"), row("2026-11-10", "1.9 is here")).from).toBe("table");
    expect(newerBoard(row("2026-11-10", "1.9 is here, edited"), row("2026-11-10", "1.9 is here")).from).toBe("table");
    expect(newerBoard(null, row("2026-11-10", "1.9 is here")).from).toBe("file");
    expect(newerBoard(null, null)).toEqual({ message: null, from: null });
  });

  it("is read that way for the bell and the apps' content pack, and shown that way in admin", () => {
    const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
    expect(read("lib/whatsNew/boardLive.ts")).toContain("newerBoard(boardRowToMessage(data as BoardRow), own)");
    expect(read("lib/packs/server.ts")).toContain("getBoardMessage(now.getTime()),");
    expect(read("components/admin/tabs/BoardMessageCard.tsx")).toMatch(/newerBoard<Shown>\(newestRow \?\? null,/);
    // The drop kit's piece names where it is.
    expect(read("lib/drop/compose.ts")).toContain('title: "Board message in the bell",');
  });
});

// The website takes a version days before its day, and the apps from before 2.0 ask it for the newest message
// (/api/packs). 2.1's was dated 18 December, so a reader still on 1.9 would have been told "2.1 is here" from the day of
// the push, and not on January 1 (the Overseer, 2026-12-25). What a reader would notice if this broke: news of an update
// that no store has yet.
describe("no message is told before its own day", () => {
  const release = manifest.release;
  const own = BOARD_MESSAGES.filter((m) => new RegExp(`(?:^|\\s)${release.replace(".", "\\.")}(?:\\s|$)`).test(m.headline));

  it("keeps the Herald's clock: the day turns at midnight in New York, winter and summer", () => {
    expect(heraldDay(OPENS_AT)).toBe(manifest.day);
    expect(heraldDay(OPENS_AT - 1) < manifest.day).toBe(true);
    expect([heraldDay(Date.parse("2027-01-01T04:59:59Z")), heraldDay(Date.parse("2027-01-01T05:00:00Z"))]).toEqual(["2026-12-31", "2027-01-01"]);
    expect([heraldDay(Date.parse("2027-07-04T03:59:59Z")), heraldDay(Date.parse("2027-07-04T04:00:00Z"))]).toEqual(["2027-07-03", "2027-07-04"]);
  });

  it("the release has one message, dated by its day, and it opens with everything else", async () => {
    expect(own.length, `${release} has ${own.length} messages in board.json: node scripts/release.mjs board`).toBeLessThanOrEqual(1);
    if (!own.length) return;
    expect(own[0].date, `${release}'s message is not dated by its day: node scripts/release.mjs board`).toBe(manifest.day);
    expect(currentBoardMessage(OPENS_AT - 1)?.headline).not.toBe(own[0].headline);
    expect(currentBoardMessage(OPENS_AT)?.headline).toBe(own[0].headline);
    // And as the website answers, with no table to ask and with an empty one.
    for (const down of [true, false]) {
      Object.assign(table, { rows: [], down });
      expect((await getBoardMessage(OPENS_AT - 1)).message?.headline).not.toBe(own[0].headline);
      expect((await getBoardMessage(OPENS_AT)).message?.headline).toBe(own[0].headline);
    }
  });

  it("nor one published in Admin with a day ahead: the one before it is read meanwhile", async () => {
    const day = "2031-05-10";
    Object.assign(table, {
      down: false,
      rows: [
        { date: day, headline: "9.2 is here", status: "published" },
        { date: "2031-04-01", headline: "9.1 is here", status: "published" },
        { date: "2031-05-01", headline: "Not yet", status: "draft" },
      ],
    });
    const at = (iso: string) => getBoardMessage(Date.parse(iso)).then((b) => b.message?.headline);
    expect(await at("2031-05-10T03:59:59Z")).toBe("9.1 is here");
    expect(await at("2031-05-10T04:00:00Z")).toBe("9.2 is here");
  });
});
