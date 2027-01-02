// Community's own parts drawn, with nothing stood in for: what is sent to a reader, in English, before they have touched
// anything. For a rule about what stands on the screen. What happens when a finger comes down is tried on the page of
// ./standIn.ts.

import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { PostOpenerContext, ProfileOpenerContext, StandingContext, type Me } from "@/components/community/feed/contexts";
import { DoingsProvider } from "@/components/community/feed/doings";
import { PostCard } from "@/components/community/feed/PostCard";
import { ReplyBar } from "@/components/community/feed/ReplyBar";
import { asRow, TalkTogether } from "@/components/community/feed/TalkTogether";
import { Replies } from "@/components/community/feed/Thread";
import type { Thread } from "@/components/community/feed/useThread";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { NO_OWN, NO_OWN_STANDING } from "@/lib/community/feedMemory";
import { postWriter } from "@/lib/community/newPost";
import type { CommunityPost, CommunityReply } from "@/lib/community/types";
import catalog from "@/lib/i18n/messages/en.json";

export const en = catalog as Record<string, string>;

/** A made-up id. An address names a post by a uuid and by nothing else. */
export const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

export const aPost = (over: Partial<CommunityPost> = {}): CommunityPost => ({
  id: uuid(1),
  kind: "discussion",
  title: null,
  body: "A few words.",
  quote_text: null,
  quote_source: null,
  quote_href: null,
  author_name: "A reader",
  author_handle: "a.reader",
  author_avatar: null,
  reply_count: 0,
  like_count: 0,
  dislike_count: 0,
  created_at: "2026-10-01T00:00:00Z",
  ...over,
});
export const aReply = (over: Partial<CommunityReply> = {}): CommunityReply => ({
  id: uuid(101),
  post_id: uuid(1),
  body: "An answer.",
  author_name: "Another reader",
  author_handle: "another.reader",
  author_avatar: null,
  created_at: "2026-10-01T01:00:00Z",
  ...over,
});

/** Who is looking. A plain reader, signed in, when nothing is said. */
export type Who = { signedIn?: boolean; staff?: boolean; owner?: boolean };
export const ME: NonNullable<Me> = { id: "u1", name: "The reader", avatar: null };

const OPENER = { open() {}, hover() {}, leave() {} };
const nothing = () => {};
type Doings = Parameters<typeof DoingsProvider>[0];
const DONE: Omit<Doings, "children" | "signedIn" | "signedOut"> = { onPatch: nothing, onDeleted: nothing, onTagged: nothing, onEdit: nothing, onChanged: nothing };

/** Drawn for this reader, with what the screen gives every part of it. */
export function drawn(node: ReactNode, { signedIn = true, staff = false, owner = false }: Who = {}): string {
  const held = createElement(DoingsProvider, { ...DONE, signedIn, signedOut: !signedIn } as Doings, node);
  const given = createElement(
    ProfileOpenerContext.Provider,
    { value: OPENER },
    createElement(StandingContext.Provider, { value: { staff, owner } }, createElement(PostOpenerContext.Provider, { value: nothing }, held)),
  );
  return renderToStaticMarkup(createElement(MessagesProvider, { locale: "en" } as Parameters<typeof MessagesProvider>[0], given));
}

type Card = Parameters<typeof PostCard>[0];
export const card = (post: CommunityPost, given: Partial<Card> = {}, who: Who = {}) =>
  drawn(createElement(PostCard, { post, signedIn: who.signedIn ?? true, mine: false, tagged: false, myReaction: null, myResponses: [], whole: true, ...given }), who);

export const aBox = (over: Partial<Thread["box"]> = {}): Thread["box"] => ({
  words: "",
  setWords: nothing,
  field: { current: null },
  about: null,
  editing: false,
  stopEdit: nothing,
  said: null,
  canSend: false,
  submit: nothing,
  asking: false,
  confirmAsk: nothing,
  cancelAsk: nothing,
  ...over,
});
export const aThread = (over: Partial<Thread> = {}): Thread => ({
  state: "ok",
  replies: [],
  sent: new Set(),
  pending: [],
  busy: false,
  retry: nothing,
  resend: () => undefined,
  discard: nothing,
  remove: async () => null,
  answer: nothing,
  startEdit: nothing,
  box: aBox(),
  ...over,
});
export const replies = (over: Partial<Thread>, given: Partial<Parameters<typeof Replies>[0]> = {}, who: Who = {}) =>
  drawn(createElement(Replies, { thread: aThread(over), waiting: 0, question: false, me: who.signedIn === false ? null : ME, own: NO_OWN, closed: false, lit: null, ...given }), who);
export const replyBar = (over: Partial<Thread["box"]> = {}) => drawn(createElement(ReplyBar, { box: aBox(over) }));

type Talk = Parameters<typeof TalkTogether>[0];
type Feed = Talk["feed"];
export const aFeed = (over: Partial<Feed> = {}): Feed => ({
  result: { state: "ok", posts: [] },
  following: undefined,
  questions: undefined,
  fed: new Map(),
  own: NO_OWN,
  standing: NO_OWN_STANDING,
  queue: false,
  patches: {},
  patch: nothing,
  deleted: new Set(),
  markDeleted: nothing,
  posted: nothing,
  onTagged: nothing,
  reload: nothing,
  tries: 0,
  retry: nothing,
  ...over,
});
/** Talk together with these posts in it, or in the state `feed` says. */
export function talk({ posts = [], feed = {}, ...given }: Partial<Omit<Talk, "feed">> & { posts?: CommunityPost[]; feed?: Partial<Feed> } = {}, who: Who = {}): string {
  const row = (p: CommunityPost, i: number) => asRow(p, createElement(PostCard, { post: p, signedIn: who.signedIn ?? true, mine: false, tagged: false, myReaction: null, myResponses: [], whole: i < 8 }));
  return drawn(
    createElement(TalkTogether, {
      me: who.signedIn === false ? null : ME,
      known: true,
      profile: null,
      writer: who.signedIn === false ? null : postWriter(ME, null, false),
      onAvatar: nothing,
      onProfile: nothing,
      groupId: null,
      feed: aFeed({ result: { state: "ok", posts }, ...feed }),
      all: posts,
      other: [],
      card: row,
      filter: "all",
      onFilter: nothing,
      stands: true,
      clergyActive: null,
      about: null,
      onAboutHeard: nothing,
      onPosted: nothing,
      fresh: null,
      giftSent: false,
      ...given,
    }),
    who,
  );
}

/** Words as the markup writes them. */
export const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
/** What a reader reads of it: the words alone. */
export const words = (html: string) => html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
/** Each opening tag that holds `has`, in the order they stand. */
export const tags = (html: string, has = "") => [...html.matchAll(/<[a-z][^>]*>/g)].map((m) => m[0]).filter((t) => t.includes(has));
export const attr = (tag: string, name: string) => new RegExp(` ${name}="([^"]*)"`).exec(tag)?.[1] ?? null;
