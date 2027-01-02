"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { READERS_WORDS } from "@/components/community/readersWords";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Sheet } from "@/components/ui/Sheet";
import { fetchCommunityPosts } from "@/lib/community/client";
import { communityEnabled } from "@/lib/community/flags";
import { postHref } from "@/lib/community/postAddress";
import { relativeTime } from "@/lib/community/relativeTime";
import type { CommunityPost } from "@/lib/community/types";
import { useOnceBelow } from "@/lib/ui/useOnceBelow";

/**
 * A chapter's Community, at its foot: one quiet row, with the conversations
 * behind it (2.1, his yes of 2026-12-14 to the minimalist batch, 4: "move
 * 'Discussed in Community' out of Scripture, behind a link"). Where readers
 * have talked about the chapter (a verse shared from it, or a conversation
 * that names it), the row says how many and opens a sheet with the latest
 * posts, Start a conversation and See all; where none has, the row is Start a
 * conversation itself. Until 2.1 the posts stood in a card under the chapter,
 * in the reading. Read on the device, like the feed, so the phone apps'
 * local-first chapters get it too; nothing at all while Community is switched
 * off.
 *
 * Nothing on a page moves after it arrives (Updates 97, 2026-11-15), and the
 * feed's answer comes after the page. So the row's room is kept from the first
 * frame, and the row is drawn in it only from the feed's own answer. A feed
 * that failed, is switched off or was never reached draws nothing: offline
 * nobody knows that no one has discussed the chapter, and the quiet card drawn
 * for that once moved the foot 83 to 91px under a reader. The room is then
 * given up once it is below the screen, where nobody sees it go. (Until
 * 2026-12-27 no room was kept and the row waited to be below the screen: under
 * a short psalm, whole on one screen, it never came.)
 */
const SHOWN = 3;

export function ChapterDiscussions({ book, bookName, chapter }: { book: string; bookName: string; chapter: number }) {
  const { t, tn, locale } = useTranslate();
  const ref = `${book}/${chapter}`;
  // The feed's answer: the chapter's posts, or null where it gave none.
  const [answer, setAnswer] = useState<{ posts: CommunityPost[] | null } | null>(null);
  const room = useRef<HTMLDivElement>(null);
  const away = useOnceBelow(room, answer !== null && answer.posts === null);
  const [open, setOpen] = useState(false);
  const enabled = communityEnabled();

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    void (async () => {
      const res = await fetchCommunityPosts(null, { chapter: ref });
      if (alive) setAnswer({ posts: res.state === "ok" ? res.posts : null });
    })();
    return () => {
      alive = false;
    };
  }, [ref, enabled]);

  if (!enabled) return null;
  const about = `${bookName} ${chapter}`;
  // One row, a thumb's height, on the page without a box: its name in the ink, one quiet line under it.
  const row = "tap-press mt-10 flex min-h-11 w-full items-center gap-3 rounded-xl py-2 text-start";
  const words = (name: string, line: string) => (
    <>
      <span className="min-w-0 flex-1">
        <span className="block font-sans text-ui font-semibold leading-snug text-paper">{name}</span>
        <span className="mt-0.5 block font-sans text-detail leading-snug text-paper/60">{line}</span>
      </span>
      <ChevronRight size={16} className="shrink-0 text-paper/55 rtl:-scale-x-100" />
    </>
  );

  // The row's own room, empty, until it is known.
  if (!answer?.posts) {
    if (away) return null;
    return (
      <div ref={room} aria-hidden className="mt-10 min-h-11 py-2">
        <span className="block font-sans text-ui leading-snug">&nbsp;</span>
        <span className="mt-0.5 block font-sans text-detail leading-snug">&nbsp;</span>
      </div>
    );
  }
  const posts = answer.posts.slice(0, SHOWN);

  // No one has talked about it yet: the row is the way to start.
  if (posts.length === 0) {
    return (
      <Link data-reader-chrome data-chapter-discussed="start" href={`/community?about=${encodeURIComponent(ref)}#conversations`} className={row}>
        {words(t("bible.discussedStart"), t("bible.discussedNone", { chapter: about }))}
      </Link>
    );
  }

  return (
    <>
      <button type="button" data-reader-chrome data-chapter-discussed="open" aria-haspopup="dialog" onClick={() => setOpen(true)} className={row}>
        {words(t("bible.discussedTitle"), tn("bible.discussedCount", answer.posts.length, { chapter: about }))}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t("bible.discussedTitle")}>
        <ul className="space-y-2">
          {posts.map((p) => (
            <li key={p.id}>
              {/* No well: the border holds the card. */}
              <Link
                href={postHref(p.id)}
                className="flex items-start gap-3 rounded-[14px] bg-fill p-3"
              >
                <CommunityAvatar name={p.author_name} url={p.author_avatar} size={32} />
                {/* What a reader wrote runs its own way, whatever the app's language: in Arabic an English question had
                    its mark before its first word (the Overseer, 2027-01-02). */}
                <span className="min-w-0 flex-1">
                  <span className="block font-sans text-caption text-quiet">
                    <bdi {...READERS_WORDS}>{p.author_name}</bdi> · {relativeTime(p.created_at, locale)}
                  </span>
                  {p.title ? (
                    <span dir="auto" {...READERS_WORDS} className="block font-heading text-ui font-semibold leading-snug text-ink">
                      {p.title}
                    </span>
                  ) : null}
                  <span dir="auto" {...READERS_WORDS} className="mt-0.5 line-clamp-2 block font-sans text-detail leading-relaxed text-quiet">
                    {p.body || p.quote_text}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            href={`/community?about=${encodeURIComponent(ref)}#conversations`}
            className="ui-quiet ui-on"
          >
            {t("bible.discussedStart")}
          </Link>
          {answer.posts.length > SHOWN ? (
            <Link
              href="/community#conversations"
              className="ui-quiet"
            >
              {t("bible.discussedAll")}
            </Link>
          ) : null}
        </div>
      </Sheet>
    </>
  );
}
