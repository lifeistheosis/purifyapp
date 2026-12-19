import { describe, expect, it } from "vitest";

import { postHref, postWords, waitedWords, waitingForAnswer, type WaitingRowIn } from "../waitingAnswer";

// "Waiting for an answer" on the admin's Home (his yes, 2026-12-19, round 11 item 1). Every row is made up.

const NOW = Date.parse("2026-12-19T12:00:00Z");
const hoursAgo = (h: number) => new Date(NOW - h * 3_600_000).toISOString();
const row = (id: string, h: number, more: Partial<WaitingRowIn> = {}): WaitingRowIn => ({
  id,
  kind: "discussion",
  category: null,
  title: `Post ${id}`,
  body: "Words of a made-up post.",
  created_at: hoursAgo(h),
  reply_count: 0,
  ...more,
});

describe("Waiting for an answer", () => {
  it("lists the unanswered posts a day old or more, oldest first", () => {
    const q = waitingForAnswer([row("a", 30), row("b", 260), row("c", 5), row("d", 48, { reply_count: 2 }), row("e", 24)], NOW);
    expect(q.map((p) => p.id)).toEqual(["b", "a", "e"]);
  });

  it("never lists the day's feast thread", () => {
    expect(waitingForAnswer([row("f", 72, { category: "feast" })], NOW)).toEqual([]);
  });

  it("says what each post is", () => {
    const q = waitingForAnswer(
      [row("q", 50, { category: "question" }), row("s", 49, { kind: "scripture" }), row("f", 48, { kind: "father" }), row("d", 47)],
      NOW,
    );
    expect(q.map((p) => p.what)).toEqual(["Ask a Priest", "Scripture", "A Father's words", "Discussion"]);
  });

  it("shows a post by its title, or its first words when it has none", () => {
    expect(postWords({ title: "  A title ", body: "x" })).toBe("A title");
    expect(postWords({ title: null, body: "Short words\n here" })).toBe("Short words here");
    const long = postWords({ title: "", body: "word ".repeat(60) });
    expect(long.length).toBeLessThanOrEqual(121);
    expect(long.endsWith("…")).toBe(true);
  });

  it("counts the wait in whole days and opens the post itself", () => {
    expect(waitedWords(hoursAgo(25), NOW)).toBe("1 day");
    expect(waitedWords(hoursAgo(11 * 24 + 3), NOW)).toBe("11 days");
    expect(postHref("abc-1")).toBe("/community#post-abc-1");
  });
});
