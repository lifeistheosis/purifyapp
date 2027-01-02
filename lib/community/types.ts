import type { CampaignKind } from "@/lib/campaigns/model";
import type { ClergyMark } from "@/lib/profile/clergy";
import type { CardColors } from "@/lib/profile/cosmetics";

import type { AuthorMark } from "./authorMark";

// Shared shapes for Community conversations. Pure data, importable from
// route handlers and client components alike (same discipline as
// lib/campaigns/campaigns.ts).

export type CommunityPostKind = "discussion" | "scripture" | "father";

/**
 * What a discussion is FOR, beside what kind of post it is (20261005): a
 * question for clergy (Ask a Priest) or the day's feast thread. The kind
 * stays "discussion" for both, so an installed app that has never heard of a
 * category shows them as the discussions they are.
 */
export type CommunityPostCategory = "question" | "feast";

/** What the feed adds to every post and reply from 20261005. All optional: an older server sends none of it. */
export type CommunityThreeFields = {
  /** Verified clergy: the rank, or "clergy" before it is recorded. */
  author_clergy?: ClergyMark | null;
  /** A Plus name colour, sent only while the author's Plus is live. */
  author_name_color?: string | null;
  /** Amen, Praying, Glory to God (lib/community/responses.ts). */
  amen_count?: number;
  praying_count?: number;
  glory_count?: number;
};

/**
 * What 1.9 adds to every post and reply (build 95 note 10: a reader edits and
 * deletes their own). Optional: an older server sends neither.
 */
export type CommunityOwnWordsFields = {
  /** When its writer last changed the words, or null: the quiet "edited". */
  edited_at?: string | null;
  /**
   * Its writer deleted it after others had answered: a placeholder holding
   * its place, with no words and nothing of its writer
   * (lib/community/withdrawn.ts). Shown as "Removed by its author".
   */
  removed_by_author?: boolean;
  /**
   * The writer's status line from their public profile (none for a private
   * one), so the profile card a name opens draws it from its first frame
   * (lib/community/authorStatus.ts). Optional: an older server sends none.
   */
  author_status?: string | null;
  /** The colours that card opens in, by the same rule. Optional: an older server sends none. */
  author_colors?: CardColors | null;
};

/** Public shape of a community_posts row, snake_case mirroring the columns. */
export type CommunityPost = {
  id: string;
  // No `user_id`. The feed is public and cached, so it must not carry the
  // Supabase auth uuid (also the RevenueCat appUserID and the avatar storage
  // path segment). Ownership comes from GET /api/community/mine instead.
  kind: CommunityPostKind;
  title: string | null;
  body: string | null;
  quote_text: string | null;
  quote_source: string | null;
  quote_href: string | null;
  author_name: string;
  author_avatar: string | null;
  /**
   * Whether this author holds the verified badge.
   *
   * A PLAIN BOOLEAN, and it has to be. The feed cannot join user_verification
   * (service-role only) or profiles (self-select only), and it must not carry
   * user_id to resolve one client-side: that is the exposure
   * 20260802000100_revoke_public_user_id.sql closed and
   * publicColumnExposure.test.ts now enforces. It is denormalised onto
   * community_posts by trigger instead.
   */
  author_verified?: boolean;
  /**
   * Written by staff (a moderator, the team, or the verified owner), so its http(s) links are
   * drawn as links (20261208105233_community_author_staff.sql). A boolean kept by trigger, never
   * who wrote it. Absent or false from a server before it: the words stay plain text.
   */
  author_staff?: boolean;
  /**
   * The supporter mark: 'plus' or 'pro' while that subscription runs, else
   * null. Derived on the server by comparing two denormalised timestamps to
   * the clock (lib/community/authorMark.ts); the timestamps themselves never
   * reach this payload. Optional so a feed served before
   * 20260905000100_community_author_mark.sql is applied still types.
   */
  author_mark?: AuthorMark;
  /**
   * The author's public @handle, which opens their profile. Null on a feed
   * served before 20261001000000_profiles_badges.sql, when authors are not links.
   */
  author_handle?: string | null;
  /** The author's avatar frame, sent only while their Plus or Pro mark is live. */
  author_decoration?: string | null;
  reply_count: number;
  like_count: number;
  dislike_count: number;
  created_at: string;
  /**
   * When the owner pinned this as an announcement, or null.
   *
   * A TIMESTAMP AND NOT A BOOLEAN, matching the column, so the client can put
   * several announcements in the same order the server did without a second
   * rule for it. See lib/community/pinning.ts.
   *
   * There is deliberately no `pinned_by` here. That column holds an admin
   * email and this type describes a payload served to anonymous readers.
   */
  pinned_at?: string | null;
  /** Ask a Priest or the day's feast thread, else null. */
  category?: CommunityPostCategory | null;
  /** The Bible chapter it is about ("john/3"), for "Discussed in Community". */
  chapter_ref?: string | null;
  /** The saint the day's feast thread is about, for a link to their life. */
  feast_slug?: string | null;
  /**
   * The calendar a feast thread keeps (2.0): a reader is shown the one for their calendar, staff
   * both (lib/community/feastText.ts, feastShownTo). Null on every other post.
   */
  feast_calendar?: "new" | "old" | null;
  /** Replies from verified clergy, so a question can show it was answered. */
  clergy_reply_count?: number;
  /**
   * A prayer campaign its writer attached (2.0, lib/community/attachedCampaign.ts),
   * as its card, while the campaign is open to every reader; absent otherwise.
   */
  campaign?: PostCampaign;
} & CommunityOwnWordsFields &
  CommunityThreeFields;

/** A campaign's card on a post: what the feed is told of it, and nothing of who started it. */
export type PostCampaign = {
  id: string;
  title: string;
  for_whom: "living" | "departed";
  banner: string | null;
  /** What is asked, for its icon; absent from a server older than 2.1. */
  intention?: CampaignKind | null;
  status: "active" | "answered" | "memory_eternal" | "ended";
};

export type CommunityReply = {
  id: string;
  post_id: string;
  body: string;
  author_name: string;
  author_avatar: string | null;
  /**
   * Whether this author holds the verified badge.
   *
   * A PLAIN BOOLEAN, and it has to be. The feed cannot join user_verification
   * (service-role only) or profiles (self-select only), and it must not carry
   * user_id to resolve one client-side: that is the exposure
   * 20260802000100_revoke_public_user_id.sql closed and
   * publicColumnExposure.test.ts now enforces. It is denormalised onto
   * community_posts by trigger instead.
   */
  author_verified?: boolean;
  /**
   * Written by staff (a moderator, the team, or the verified owner), so its http(s) links are
   * drawn as links (20261208105233_community_author_staff.sql). A boolean kept by trigger, never
   * who wrote it. Absent or false from a server before it: the words stay plain text.
   */
  author_staff?: boolean;
  /** As on CommunityPost: the derived tier, never the timestamps. */
  author_mark?: AuthorMark;
  /**
   * The author's public @handle, which opens their profile. Null on a feed
   * served before 20261001000000_profiles_badges.sql, when authors are not links.
   */
  author_handle?: string | null;
  /** The author's avatar frame, sent only while their Plus or Pro mark is live. */
  author_decoration?: string | null;
  /**
   * Reaction totals, kept by the same trigger as a post's
   * (20260826000000_community_reactions_and_verification.sql). OPTIONAL because a
   * native shell on the previous bundle is served by an API that did not
   * send them; the row renders them as 0 rather than failing to type.
   */
  like_count?: number;
  dislike_count?: number;
  created_at: string;
  /** The reader muted this author: the reply folds away until opened. */
  author_muted?: boolean;
} & CommunityOwnWordsFields &
  CommunityThreeFields;

/**
 * Message keys for each post kind, not the English words.
 *
 * These used to be literal strings rendered straight into the feed, so the
 * kind label stayed English in all 21 locales while everything around it
 * translated. Keys keep the mapping here and let the caller resolve it
 * through `useTranslate`.
 */
export const POST_KIND_KEYS: Record<CommunityPostKind, string> = {
  discussion: "community.kindDiscussion",
  scripture: "community.kindScripture",
  father: "community.kindFather",
};

/** Short relative timestamp for feed rows ("just now", "3h", "2d"). */
export function timeAgo(iso: string, now: number = Date.now()): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const s = Math.max(0, Math.floor((now - then) / 1000));
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d`;
  const mo = Math.floor(d / 30);
  if (mo < 12) return `${mo}mo`;
  return `${Math.floor(mo / 12)}y`;
}
