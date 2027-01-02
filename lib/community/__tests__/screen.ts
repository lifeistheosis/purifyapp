// The real Community, whole, on the stand-in page (./standIn.ts): its screen, its feed, a post's own page and all that
// is in them. Made up are what the server has and says, who is signed in, and the clock. Nothing else is stood in for.
//
//   beforeEach(freshServer);
//   afterEach(closePage);
//   server.posts = [aPost()];          // may be changed while the page is open, as a server's posts are
//   await community("/community/");

import { createElement } from "react";
import { vi } from "vitest";

import { CommunityClient } from "@/components/community/CommunityClient";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { resetInPageMoveForTests } from "@/lib/ui/inPageMove";
import { resetReturnPlaceForTests } from "@/lib/ui/returnPlace";
import { resetRouteMotionForTests } from "@/lib/ui/routeMotion";
import { resetScrollResetForTests } from "@/lib/ui/scrollReset";

import { forgetAsked } from "../feedAsk";
import { forgetFeed } from "../feedMemory";
import { forgetLeft } from "../leftWords";
import { forgetMarks } from "../marks";
import type { ReactionState } from "../reactions";
import { RESPONSE_KINDS, type ResponseKind } from "../responses";
import type { CommunityPost, CommunityReply } from "../types";
import { aPost, aReply, ME, uuid } from "./drawn";
import { atTheEnd, here, openPage, put, type El } from "./standIn";

/** The reader's own, as GET /api/community/mine says it. */
type Mine = {
  postIds: string[];
  replyIds: string[];
  reactions: { posts: Record<string, ReactionState>; replies: Record<string, ReactionState> };
  responses: { posts: Record<string, ResponseKind[]>; replies: Record<string, ResponseKind[]> };
  moderator: boolean;
  owner: boolean;
  tagged: string[];
};
export const mine = (over: Partial<Mine> = {}): Mine => ({ postIds: [], replyIds: [], reactions: { posts: {}, replies: {} }, responses: { posts: {}, replies: {} }, moderator: false, owner: false, tagged: [], ...over });

/** What a part of Community sends. */
type Sent = { title?: string | null; body?: string | null; postId?: string; replyId?: string; target?: ReactionState; kind?: string; on?: boolean };

const empty = () => ({
  signedIn: true,
  /** The reader's own name, while they are. */
  name: ME.name,
  posts: [] as CommunityPost[],
  questions: [] as CommunityPost[],
  following: [] as CommunityPost[],
  /** There, and not among the newest fifty the feed is. */
  older: [] as CommunityPost[],
  replies: {} as Record<string, CommunityReply[]>,
  /** Null: it could not be read. */
  mine: mine() as Mine | null,
  /** Each ask in its turn, as "GET /api/community/mine". */
  asked: [] as string[],
  /** What the last ask of each kind sent with it. */
  sent: {} as Record<string, Sent>,
  /** What it says in place of its own answer, to an ask that holds these words. */
  says: {} as Record<string, () => Response>,
  /** What this phone has kept from before. */
  kept: {} as Record<string, string>,
});
export const server = empty();
const waits = new Map<string, Promise<void>>();

export const say = (body: unknown, status = 200) => () => new Response(JSON.stringify(body), { status });
/** No answer at all: the connection is gone. */
export const nothing = (): Response => {
  throw new TypeError("Failed to fetch");
};
/** An ask that holds these words waits from now on, until what this gives back is called. */
export function hold(words: string): () => void {
  let go = () => {};
  waits.set(words, new Promise<void>((resolve) => (go = resolve)));
  return () => {
    waits.delete(words);
    go();
  };
}
export const asked = (words: string): string[] => server.asked.filter((a) => a.includes(words));

const now = () => new Date().toISOString();

function answer(what: string, sent: Sent): Response {
  const said = Object.entries(server.says).find(([words]) => what.includes(words));
  if (said) return said[1]();
  const ok = (body: unknown) => say(body)();
  const gone = say({ error: "no" }, 404);
  const one = /^GET \/api\/community\/posts\?post=([\w-]+)$/.exec(what);
  if (one) {
    const post = [...server.posts, ...server.questions, ...server.older].find((p) => p.id === one[1]);
    return post ? ok({ posts: [post] }) : gone();
  }
  if (what.startsWith("GET /api/community/posts?")) return ok({ posts: what.includes("following=1") ? server.following : what.includes("category=question") ? server.questions : server.posts });
  if (what === "GET /api/community/mine") return server.mine ? ok(server.mine) : say({}, 500)();
  if (what === "POST /api/community/posts") {
    const id = uuid(800 + server.posts.length);
    server.posts = [aPost({ id, title: sent.title ?? null, body: sent.body ?? null, author_name: server.name, author_handle: "the.reader", created_at: now() }), ...server.posts];
    return ok({ ok: true, id });
  }
  const thread = /^(GET|POST) \/api\/community\/posts\/([\w-]+)\/replies$/.exec(what);
  if (thread) {
    const list = (server.replies[thread[2]] ??= []);
    if (thread[1] === "GET") return ok({ replies: list });
    const id = uuid(900 + list.length);
    list.push(aReply({ id, post_id: thread[2], body: sent.body ?? "", author_name: server.name, author_handle: "the.reader", created_at: now() }));
    return ok({ ok: true, id });
  }
  // A change is saved, and the lists go on saying what they said: a read can be a moment old, as the website's own are.
  const change = /^(PATCH|DELETE) \/api\/community\/(posts|replies)\/[\w-]+$/.exec(what);
  if (change?.[1] === "DELETE") return ok({ ok: true, outcome: "deleted" });
  if (change?.[2] === "posts") return ok({ ok: true, post: { title: sent.title ?? null, body: sent.body ?? null, edited_at: now() } });
  if (change) return ok({ ok: true, reply: { body: sent.body, edited_at: now() } });
  // What is given is the reader's from then on, as the next read of their own says.
  const own = server.mine ?? mine();
  const [kept, id] = [sent.replyId ? "replies" : "posts", sent.replyId ?? sent.postId ?? ""] as const;
  if (what === "POST /api/community/reactions") {
    own.reactions[kept][id] = sent.target ?? null;
    return ok({ mine: sent.target ?? null, likeCount: sent.target === 1 ? 1 : 0, dislikeCount: 0 });
  }
  if (what === "POST /api/community/responses") {
    own.responses[kept][id] = RESPONSE_KINDS.filter((k) => (k === sent.kind ? sent.on : own.responses[kept][id]?.includes(k)));
    return ok({ counts: { amen: 0, praying: 0, glory: 0 }, mine: own.responses[kept][id] });
  }
  return gone();
}

/** An empty server. */
export function freshServer(): void {
  Object.assign(server, empty());
  waits.clear();
}
// Nothing of one test's reader, or of where their page stood, is kept for the next.
atTheEnd.push(forgetFeed, forgetAsked, forgetMarks, forgetLeft, resetRouteMotionForTests, resetInPageMoveForTests, resetReturnPlaceForTests, resetScrollResetForTests);

/** Community, open at this address. `before` is done while the page is still empty. */
export async function community(address = "/community/", before: () => void | Promise<void> = () => {}): Promise<El> {
  openPage(address);
  vi.stubGlobal("fetch", async (path: string, init: { method?: string; body?: string } = {}) => {
    const what = `${init.method ?? "GET"} ${path}`;
    server.asked.push(what);
    for (const [words, until] of waits) if (what.includes(words)) await until;
    const sent = JSON.parse(init.body ?? "{}") as Sent;
    if (init.body) server.sent[what] = sent;
    return answer(what, sent);
  });
  for (const [k, v] of Object.entries(server.kept)) here.win.localStorage.setItem(k, v);
  // The sign-in is asked who this is only when the phone has kept nobody: its address and its key, made up as the rest is.
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://localhost");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "made-up");
  if (server.signedIn) here.win.localStorage.setItem("sb-made-up-auth-token", JSON.stringify({ user: { id: ME.id, user_metadata: { display_name: server.name } } }));
  await before();
  return put(createElement(MessagesProvider, { locale: "en" } as Parameters<typeof MessagesProvider>[0], createElement(CommunityClient)));
}
