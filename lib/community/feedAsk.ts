/**
 * Community's posts, and what in them is the reader's, asked at the tap that opens the page (2.1, note 44), so they are
 * often there with its first frame (lib/nav/askAhead.ts). One ask for one opening: the page that opens takes the answer,
 * and every read after that is a new one. A post's replies are asked the same way (threadAsk.ts).
 */

import { askAtTheTap } from "@/lib/nav/askAhead";

import { fetchCommunityPosts, fetchMyCommunityIds, type PostsResult } from "./client";
import { postOf } from "./postAddress";
import { askForThread } from "./threadAsk";

/** An opening that never came leaves nothing behind for the next one. */
const HELD_MS = 10_000;

type Own = Awaited<ReturnType<typeof fetchMyCommunityIds>>;
type Held<T> = { at: number; answer: Promise<T>; came: { said: T } | null };

let posts: Held<PostsResult> | null = null;
let own: Held<Own> | null = null;

const fresh = <T>(held: Held<T> | null): Held<T> | null => (held && Date.now() - held.at < HELD_MS ? held : null);

function hold<T>(answer: Promise<T>): Held<T> {
  const held: Held<T> = { at: Date.now(), answer, came: null };
  void answer.then((said) => {
    held.came = { said };
  });
  return held;
}

/** Ask now, unless it is asked already. */
export function askForFeed(): void {
  posts = fresh(posts) ?? hold(fetchCommunityPosts(null));
  own = fresh(own) ?? hold(fetchMyCommunityIds());
}

/**
 * What has been answered by now, for the page's first frame. The page never waits for it: held back until its posts were
 * there, it came in whole but at 0.33 s and at rest at 0.72, where it now stands at 0.07 with its waiting cards, has its
 * posts at 0.31 and rests at 0.45 (measured on a quick phone, the server a quarter of a second away).
 */
export function feedSoFar(): { posts: PostsResult | null; own: Own } {
  return { posts: fresh(posts)?.came?.said ?? null, own: fresh(own)?.came?.said ?? null };
}

/** The opening's own read: the tap's answer, or a new one. Taken once. */
export function takeFeed(): Promise<PostsResult> {
  const held = fresh(posts);
  posts = null;
  return held?.answer ?? fetchCommunityPosts(null);
}

export function takeOwn(): Promise<Own> {
  const held = fresh(own);
  own = null;
  return held?.answer ?? fetchMyCommunityIds();
}

/** Another reader, or the same one signed out: nothing asked for the last one is given to them. */
export function forgetAsked(): void {
  posts = null;
  own = null;
}

// A link straight to one post asks for its replies as well.
askAtTheTap("/community", (search) => {
  askForFeed();
  const at = postOf(new URLSearchParams(search));
  if (at) void askForThread(at.postId);
});
