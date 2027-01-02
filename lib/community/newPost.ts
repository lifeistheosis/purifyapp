/**
 * A post as it is sent, and as it stands in the feed the moment the server has
 * it (2.1, note 45): drawn from what the app knows of it, so its card is there
 * as the page it was written on goes down and not a read later. The next read
 * brings the server's own, which takes its place (./feedMemory.ts).
 */

import type { FlorilegiumItem } from "@/lib/florilegium/florilegium";
import type { MyProfile } from "@/lib/profile/publicProfile";

import type { CommunityResult, CreatePostInput } from "./client";
import { composeAbout, shareLocator, shareSource } from "./compose";
import type { PostDraft } from "./leftWords";
import type { CommunityPost } from "./types";

/** What a post carries of who wrote it. */
export type PostWriter = Pick<
  CommunityPost,
  "author_name" | "author_avatar" | "author_verified" | "author_staff" | "author_mark" | "author_handle" | "author_decoration" | "author_name_color" | "author_clergy"
>;

/** The reader, as the feed will show them. */
export function postWriter(me: { name: string; avatar: string | null }, profile: MyProfile | null, staff: boolean): PostWriter {
  return {
    author_name: me.name,
    author_avatar: me.avatar,
    author_verified: profile?.verified ?? false,
    author_staff: staff,
    author_mark: profile?.tier ?? null,
    author_handle: profile?.handle ?? null,
    author_decoration: profile?.cosmetics.decoration ?? null,
    author_name_color: profile?.cosmetics.nameColor ?? null,
    author_clergy: profile?.clergy ? (profile.clergy.rank ?? "clergy") : null,
  };
}

/**
 * What is sent: a discussion's own words, or WHERE a shared line came from and never the line itself, which the server
 * writes from Purify's own library. Null when the line cannot be traced to the work it names.
 */
export function postInput(draft: PostDraft, line: FlorilegiumItem | null): CreatePostInput | null {
  const with_ = { groupId: draft.group, campaignId: draft.attached?.id ?? null };
  if (draft.kind !== "share") {
    return {
      kind: "discussion",
      title: draft.title.trim() || null,
      body: draft.body.trim(),
      category: draft.kind === "question" ? "question" : null,
      chapterRef: composeAbout(draft.kind, draft.chapter),
      ...with_,
    };
  }
  const from = line && shareLocator(line);
  return from && { ...from, body: draft.body.trim() || null, ...with_ };
}

/** The post the feed shows from now on. `shown` is what the word filter leaves of the words, where it hides some. */
export function sentPost(
  id: string,
  draft: PostDraft,
  line: FlorilegiumItem | null,
  writer: PostWriter,
  shown: CommunityResult["preview"] | null,
  now: number = Date.now(),
): CommunityPost {
  const share = draft.kind === "share" ? line : null;
  const from = share && shareLocator(share);
  const { attached } = draft;
  return {
    id,
    kind: share ? share.kind : "discussion",
    title: share ? null : (shown?.title ?? (draft.title.trim() || null)),
    body: shown?.body ?? (draft.body.trim() || null),
    quote_text: share?.text ?? null,
    quote_source: share ? shareSource(share) : null,
    quote_href: from ? (from.kind === "scripture" ? `/bible/${from.book}/${from.chapter}` : `/saints/${from.saintSlug}/${from.work}`) : null,
    ...writer,
    reply_count: 0,
    like_count: 0,
    dislike_count: 0,
    created_at: new Date(now).toISOString(),
    pinned_at: null,
    category: draft.kind === "question" ? "question" : null,
    chapter_ref: composeAbout(draft.kind, draft.chapter),
    amen_count: 0,
    praying_count: 0,
    glory_count: 0,
    clergy_reply_count: 0,
    edited_at: null,
    ...(attached && attached.status !== "held"
      ? {
          campaign: {
            id: attached.id,
            title: attached.title,
            for_whom: attached.for_whom,
            banner: attached.banner ?? null,
            intention: attached.intention,
            status: attached.status,
          },
        }
      : {}),
  };
}

/** Why it was not sent, in the reader's language: by the refusal's own code, and by its kind where it has none. */
export function postRefusalKey(res: Pick<CommunityResult, "code" | "status">, share: boolean): string {
  switch (res.code) {
    case "unreached":
      return "auth.noSignal";
    case "campaign_not_yours":
    case "campaign_in_circle":
    case "campaign_attach_not_ready":
      return "prayNew.errAttach";
    case "duplicate":
      return "community.err.duplicate";
    case "too_many_links":
      return "community.err.tooManyLinks";
    case "too_many_mentions":
      return "community.err.tooManyMentions";
    case "slow_down_new":
      return "community.err.slowDownNew";
    case "slow_down":
      return "community.err.slowDown";
  }
  if (res.status === 401) return "community.signInToPost";
  if (res.status === 429) return "community.err.slowDown";
  // A line that is not, word for word, in the work it names.
  if (res.status === 400 && share) return "community.untraceableLine";
  return "community.postFailed";
}
