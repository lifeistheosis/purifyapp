/**
 * "Waiting for an answer": the Community posts a day old or more that nobody has answered, oldest first, for the
 * admin's Home (his yes, 2026-12-19, to round 11 item 1: docs/plans/v2.1/suggestions/round-11.md, "No question left
 * without an answer"; docs/overseer-log.md, 00:58). On the day it was asked, about half the posts had no reply, some
 * for over a week; a newcomer who asked and heard nothing may not ask again.
 *
 * Pure: the rows a read returns in, the queue out. The read is app/api/admin/community/waiting/route.ts. The day's
 * feast thread is the official account's own and is not a question, so it never waits here.
 */

export type WaitingRowIn = {
  id: string;
  kind: string | null;
  category?: string | null;
  title: string | null;
  body: string | null;
  created_at: string;
  reply_count: number | null;
};

export type WaitingPost = {
  id: string;
  /** What the post is, in a word or two: "Ask a Priest", "Scripture", "A Father's words", "Discussion". */
  what: string;
  /** Its title, or its first words when it has none. */
  words: string;
  createdAt: string;
};

/** A post waits once it is a full day old with no reply. */
export const WAIT_MS = 24 * 60 * 60 * 1000;

/** The words a row is shown by: its title, or its first words, one line's worth. */
export function postWords(row: Pick<WaitingRowIn, "title" | "body">): string {
  const title = (row.title ?? "").trim();
  if (title) return title;
  const body = (row.body ?? "").replace(/\s+/g, " ").trim();
  if (body.length <= 120) return body;
  const cut = body.slice(0, 120);
  const at = cut.lastIndexOf(" ");
  return `${(at > 60 ? cut.slice(0, at) : cut).trim()}…`;
}

export function postWhat(row: Pick<WaitingRowIn, "kind" | "category">): string {
  if (row.category === "question") return "Ask a Priest";
  if (row.kind === "scripture") return "Scripture";
  if (row.kind === "father") return "A Father's words";
  return "Discussion";
}

/** The queue: unanswered, a day old or more, never the feast thread, oldest first. */
export function waitingForAnswer(rows: readonly WaitingRowIn[], now: number): WaitingPost[] {
  return rows
    .filter((r) => (r.reply_count ?? 0) === 0 && r.category !== "feast")
    .filter((r) => {
      const at = Date.parse(r.created_at);
      return Number.isFinite(at) && now - at >= WAIT_MS;
    })
    .sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at))
    .map((r) => ({ id: r.id, what: postWhat(r), words: postWords(r), createdAt: r.created_at }));
}

/** How long it has waited, in whole days: "1 day", "11 days". */
export function waitedWords(createdAt: string, now: number): string {
  const days = Math.max(1, Math.floor((now - Date.parse(createdAt)) / WAIT_MS));
  return days === 1 ? "1 day" : `${days} days`;
}

/** Where a post is, on the website, for one tap from the queue. */
export function postHref(id: string): string {
  return `/community#post-${encodeURIComponent(id)}`;
}
