// Making a post in Community: a page of its own over the feed (1.8, his note 69
// of build 86), and since 2.1 (note 45) the writer's own page and nothing else
// on it (components/community/write/NewPost.tsx).
//
// This file is what each way in opens on:
//   - the field in the feed: a discussion, or a question while Ask a Priest is
//     what is shown;
//   - the same in a parish group, with two kinds, and the post goes to the
//     group;
//   - Start a conversation under a Bible chapter (/community?about=john/3): a
//     discussion about that chapter.
// Questions to clergy stay public, as before: the owner's default, told to him
// and not refused.
//
// Pure, so the tests can hold them without a screen.

import type { FlorilegiumItem } from "@/lib/florilegium/florilegium";

/** What is being written: a discussion, a question to clergy, or a shared line. */
export type ComposeKind = "discussion" | "question" | "share";

/** How the page was asked to open. */
export type ComposeWay =
  /** The field in the feed. */
  | { from: "field" }
  /** Start a conversation under a Bible chapter: "john/3". */
  | { from: "chapter"; chapter: string };

/** Where the feed under it is: a parish group's thread, the Ask a Priest tab. */
export type ComposeFeed = { inGroup: boolean; asking: boolean };

/** What the page opens on. */
export type ComposeOpening = { kind: ComposeKind; chapter: string | null };

export function composeOpening(way: ComposeWay, feed: ComposeFeed): ComposeOpening {
  if (way.from === "chapter") return { kind: "discussion", chapter: way.chapter };
  // A group's thread has no Ask a Priest: questions go to the whole Community.
  return { kind: feed.asking && !feed.inGroup ? "question" : "discussion", chapter: null };
}

/** The kinds, in their order. A group has two: Discussion and Share a line. */
export function composeKinds(inGroup: boolean): ComposeKind[] {
  return inGroup ? ["discussion", "share"] : ["discussion", "question", "share"];
}

/** A kind that is offered here: a question asked for in a group is a discussion. */
export function composeKindIn(kind: ComposeKind, inGroup: boolean): ComposeKind {
  return composeKinds(inGroup).includes(kind) ? kind : "discussion";
}

/** Each kind's name, by catalog key. */
export const COMPOSE_KIND_KEYS: Record<ComposeKind, string> = {
  discussion: "community.discussion",
  question: "community.askAPriest",
  share: "community.shareALine",
};

/** Who will read it, under the writer's name: the whole Community, or the group alone. */
export function composeAudience(inGroup: boolean): { key: string; mark: "globe" | "church" } {
  return inGroup
    ? { key: "community.postingToGroup", mark: "church" }
    : { key: "community.postingPublicly", mark: "globe" };
}

/** What the button says: Ask, for a question to clergy. */
export function composeSendKey(kind: ComposeKind): string {
  return kind === "question" ? "community.askSend" : "community.post";
}

/** Whether a post is about a chapter: a discussion or a question can be, a shared line carries its own. */
export function composeAbout(kind: ComposeKind, chapter: string | null): string | null {
  return kind === "share" ? null : chapter;
}

/**
 * How a gathered line begins, for its row among the others: whole words, and more of them than the two lines its row
 * shows (write.css, .write-begins). Never three dots at the end: the words are quoted word for word.
 */
export function lineBegins(text: string, most = 240): string {
  const line = text.replace(/\s+/g, " ").trim();
  if (line.length <= most) return line;
  const cut = line.lastIndexOf(" ", most);
  return line.slice(0, cut > 0 ? cut : most);
}

/** Where a gathered line is from, as it is printed under it. */
export function shareSource(item: FlorilegiumItem): string {
  if (item.kind === "scripture") return item.reference;
  return item.work ? `${item.author}, ${item.work}` : item.author;
}

/**
 * The locator the server needs to rebuild this quotation from our own
 * library, or null when it cannot be traced.
 *
 * Scripture always resolves: the item carries book, chapter and verse.
 * A Father resolves only when we can name the WORK, which means parsing the
 * work slug out of the deep link, since `item.work` is a printed title
 * ("On the Incarnation") and the loader needs a slug.
 *
 * Null means the line cannot be verified against the work it claims, and the
 * page refuses to share it rather than asking the server to take the text on
 * trust. That is the whole point: see lib/community/verifyQuote.ts.
 */
export function shareLocator(
  item: FlorilegiumItem,
):
  | { kind: "scripture"; book: string; chapter: number; verse: number }
  | { kind: "father"; saintSlug: string; work: string; quoteText: string }
  | null {
  if (item.kind === "scripture") {
    return {
      kind: "scripture",
      book: item.book,
      chapter: item.chapter,
      verse: item.verse,
    };
  }
  const m = item.href?.match(/^\/saints\/([a-z0-9-]+)\/([a-z0-9-]+)/);
  if (!m) return null;
  return { kind: "father", saintSlug: m[1], work: m[2], quoteText: item.text };
}

/**
 * The line a shared post carries: the one the reader picked, while it is
 * still in their Florilegium, and until they pick one the newest they
 * gathered.
 */
export function lineToShare(gathered: readonly FlorilegiumItem[], pickedId: string | null): FlorilegiumItem | null {
  return (pickedId ? gathered.find((i) => i.id === pickedId) : undefined) ?? gathered[0] ?? null;
}
