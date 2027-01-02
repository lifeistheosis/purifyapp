"use client";

import Link from "next/link";
import { useContext, type ReactNode } from "react";

import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { READERS_WORDS } from "@/components/community/readersWords";
import { SymbolText } from "@/components/community/SymbolText";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SaintIcon } from "@/components/saints/SaintIcon";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Shield } from "@/components/ui/icons/Shield";
import { feastHeadline } from "@/lib/community/feastText";
import { postHref } from "@/lib/community/postAddress";
import { askForThread } from "@/lib/community/threadAsk";
import type { CommunityPost } from "@/lib/community/types";
import { useSaintBrief } from "@/lib/saints/useSaintBrief";

import { PostOpenerContext, StandingContext } from "./contexts";
import { Facts } from "./Facts";
import { faceKey, plainTap } from "./PostCard";

/**
 * Purify's own, over the readers' posts: the saint of the day and the
 * announcements, and for a moderator the way to the queue.
 *
 * "saint of the day messages should look unique and distinct from everyone
 * else's messages" (his word of 2026-12-05). They were posts that filled the
 * first screen between them, and a reader scrolled past them to find the first
 * person talking. Each is now one row of one group: the saint's icon whole, the
 * name, what it is and how many answered, and its page opens with everything it
 * had.
 */
export function PurifyRows({ posts, children }: { posts: readonly CommunityPost[]; children?: ReactNode }) {
  if (posts.length === 0 && !children) return null;
  return (
    <div className="ui-group" data-purify-own="">
      {posts.map((p) => (p.category === "feast" ? <FeastRow key={p.id} post={p} /> : <NoticeRow key={p.id} post={p} />))}
      {children}
    </div>
  );
}

/** A row that opens a post's page, its face or its icon travelling into it. */
function OpenRow({ post, lead, name, facts, tall = false }: { post: CommunityPost; lead: ReactNode; name: ReactNode; facts: readonly (string | null)[]; tall?: boolean }) {
  const open = useContext(PostOpenerContext);
  return (
    <Link
      href={postHref(post.id)}
      prefetch={false}
      data-post={post.id}
      className={tall ? "ui-row !py-1.5" : "ui-row"}
      onPointerDown={() => void askForThread(post.id)}
      onClick={(e) => {
        if (!plainTap(e)) return;
        e.preventDefault();
        open(post);
      }}
    >
      {/* One width for every row's picture, the icon's own, so the names stand on one line down the group. */}
      <span className="grid w-11 place-items-center">{lead}</span>
      <span className="ui-words">
        <span dir="auto" className="by-picture font-semibold">
          {name}
        </span>
        <small>
          <Facts of={facts} />
        </small>
      </span>
      <ChevronRight size={16} className="rtl:-scale-x-100" />
    </Link>
  );
}

/** The saint of the day, or the feast: the icon whole, in its own shape. */
export function FeastRow({ post }: { post: CommunityPost }) {
  const { t, tn } = useTranslate();
  const { staff } = useContext(StandingContext);
  const brief = useSaintBrief(post.feast_slug);
  const { name, saint } = feastHeadline(post.title);
  const today = Boolean(post.pinned_at);
  // Staff are shown both calendars' threads, and told which each keeps (2.0).
  const facts = [
    t(!today ? "community.feastDay" : saint ? "today.saintEyebrow" : "community.feastToday"),
    staff ? t(post.feast_calendar === "old" ? "settings.churchOldCalendar" : "settings.churchNewCalendar") : null,
    post.reply_count > 0 ? tn("community.replyCount", post.reply_count) : null,
  ];
  return (
    <OpenRow
      post={post}
      tall
      lead={<SaintIcon saint={{ name: brief?.name ?? name, iconUrl: brief?.iconUrl }} size="xs" className="rounded-[10px]" />}
      name={name}
      facts={facts}
    />
  );
}

/** An announcement: who wrote it, what it says first, and how many answered. */
function NoticeRow({ post }: { post: CommunityPost }) {
  const { t, tn } = useTranslate();
  const first = (post.title ?? post.body ?? post.quote_source ?? "").split("\n").find((l) => l.trim()) ?? "";
  return (
    <OpenRow
      post={post}
      lead={
        <span data-carry={faceKey(post.id)} className="block rounded-full">
          <CommunityAvatar name={post.author_name} url={post.author_avatar} size={44} decoration={post.author_decoration} now />
        </span>
      }
      name={
        // A saint's name stands whole; what a person wrote may end after three lines.
        <span {...READERS_WORDS} className="line-clamp-3">
          <SymbolText text={first} />
        </span>
      }
      facts={[t("community.announcement"), post.reply_count > 0 ? tn("community.replyCount", post.reply_count) : null]}
    />
  );
}

/** The moderators' way to the queue, with how much waits. */
export function QueueRow({ waiting }: { waiting: number | null }) {
  const { t, tn } = useTranslate();
  return (
    <Link href="/community/moderate" className="ui-row">
      <span className="grid w-11 place-items-center">
        <Shield size={22} />
      </span>
      <span className="ui-words">
        <span className="font-semibold">{t("community.modButton")}</span>
        <small>{waiting === null ? "…" : tn("community.modWaiting", waiting)}</small>
      </span>
      <ChevronRight size={16} className="rtl:-scale-x-100" />
    </Link>
  );
}
