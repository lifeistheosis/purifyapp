/**
 * A post's replies, asked for as the finger lands (2.1, note 44), so they are
 * often there when the post's page is. One ask for each post, held for a few
 * seconds: the touch asks, and the page that opens takes the same answer.
 */

import { fetchReplies } from "./client";

const HELD_MS = 10_000;

type Answer = Awaited<ReturnType<typeof fetchReplies>>;
const asked = new Map<string, { at: number; answer: Promise<Answer> }>();

export function askForThread(postId: string): Promise<Answer> {
  const now = Date.now();
  const had = asked.get(postId);
  if (had && now - had.at < HELD_MS) return had.answer;
  const answer = fetchReplies(postId);
  asked.set(postId, { at: now, answer });
  // An answer that failed is not handed to the next to ask.
  void answer.then((res) => {
    if (res.state !== "ok" && asked.get(postId)?.answer === answer) asked.delete(postId);
  });
  for (const [id, a] of asked) if (now - a.at >= HELD_MS) asked.delete(id);
  return answer;
}

/** A read that must be new: after the reader wrote, or while the page is open. */
export function readThread(postId: string): Promise<Answer> {
  asked.delete(postId);
  return fetchReplies(postId);
}
