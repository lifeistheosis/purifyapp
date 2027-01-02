"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { PostCampaignCard } from "@/components/community/PostCampaignCard";
import { READERS_WORDS } from "@/components/community/readersWords";
import { SymbolText } from "@/components/community/SymbolText";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { openedByTap } from "@/components/ui/openedByTap";
import { Book } from "@/components/ui/icons/Book";
import { Share } from "@/components/ui/icons/Share";
import { cn } from "@/lib/cn";
import type { CommunityPost } from "@/lib/community/types";
import { exported } from "@/lib/errors/exported";

import { MentionText } from "./words";

// A line shared as a picture opens the picture sheet the verse and the saints use, loaded on the first tap: the feed
// carries no canvas for a reader who never shares.
const PictureSheet = openedByTap(() => import("@/components/share/PictureSheet").then((m) => exported(m, "PictureSheet")));

/** Words that run past a card: six lines stand in the feed, and the rest is on the post's page. */
export const longWords = (words: string | null | undefined): boolean => (words?.length ?? 0) > 560 || (words ?? "").split("\n").length > 8;
export const longQuote = (words: string | null | undefined): boolean => (words?.length ?? 0) > 520;

/**
 * What a post says: its title, its words, the line it shares and the campaign
 * it carries. The same in a card and on the post's page, where it is whole.
 *
 * Nothing unfolds in the feed any more (2.1, note 44): "Read more" is the
 * post's own page, like everything else in the card, so a card never grows
 * under the thumb and the posts below it never move.
 */
export function PostWords({ post, whole = false }: { post: CommunityPost; whole?: boolean }) {
  const { t } = useTranslate();
  const fold = !whole && longWords(post.body);
  const foldQuote = !whole && longQuote(post.quote_text);
  // A placeholder has none of its writer's words, and the day's thread has its name in the plate over it.
  if (post.removed_by_author) return null;
  const title = post.category === "feast" ? null : post.title;
  return (
    <>
      {title ? (
        whole ? (
          <h1 dir="auto" {...READERS_WORDS} className="post-title mt-4">
            <SymbolText text={title} />
          </h1>
        ) : (
          <h2 dir="auto" {...READERS_WORDS} className="post-title mt-3">
            <SymbolText text={title} />
          </h2>
        )
      ) : null}
      {post.quote_text ? <SharedLine post={post} fold={foldQuote} /> : null}
      {post.body ? (
        <p dir="auto" {...READERS_WORDS} data-fold={fold ? "" : undefined} className={cn("post-words", title ? "mt-1.5" : "mt-3")}>
          {/* The writer's own lines and paragraphs, folded or not. */}
          <MentionText text={post.body} links={Boolean(post.author_staff || post.author_verified)} />
        </p>
      ) : null}
      {fold || foldQuote ? (
        <p aria-hidden className="mt-1.5 font-sans text-ui font-semibold text-ink">
          {t("community.readMore")}
        </p>
      ) : null}
      {post.campaign ? (
        <div className="relative z-[1]">
          <PostCampaignCard campaign={post.campaign} />
        </div>
      ) : null}
    </>
  );
}

/**
 * A line from Scripture or a Father. The words whole, in the serif they are
 * read in, and where they are from under them, with the way to read them there
 * and the way to share them as a picture.
 */
function SharedLine({ post, fold }: { post: CommunityPost; fold: boolean }) {
  const { t } = useTranslate();
  const [making, setMaking] = useState(false);
  // One object while the words are the same: the sheet draws its preview again when they change.
  const words = useMemo(() => ({ text: post.quote_text ?? "", reference: post.quote_source ?? "" }), [post.quote_text, post.quote_source]);
  return (
    <figure className="ui-card mt-3 !pb-2">
      <blockquote>
        <p dir="auto" data-fold={fold ? "" : undefined} className="post-words whitespace-pre-line !font-serif [--lead:1.5]">
          {post.quote_text}
        </p>
      </blockquote>
      <figcaption className="mt-1 flex items-center gap-1">
        <span className="ui-line min-w-0 flex-1">{post.quote_source}</span>
        {post.quote_href ? (
          <Link href={post.quote_href} aria-label={t("today.saintWords.readSource")} title={t("today.saintWords.readSource")} className="ui-icon tap-press relative z-[1] -me-1">
            <Book size={20} />
          </Link>
        ) : null}
        <button
          type="button"
          onClick={() => setMaking(true)}
          aria-label={t("today.verse.shareAsPicture")}
          title={t("today.verse.shareAsPicture")}
          className="ui-icon tap-press relative z-[1] -me-2.5"
        >
          <Share size={20} />
        </button>
      </figcaption>
      {making ? (
        <PictureSheet
          open={making}
          onClose={() => setMaking(false)}
          words={words}
          title={post.kind === "scripture" ? t("picture.title") : (post.quote_source ?? "")}
          name={post.quote_source ?? ""}
          caption={post.quote_source ?? ""}
        />
      ) : null}
    </figure>
  );
}
