"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Sheet } from "@/components/ui/Sheet";
import { fetchCommunityPosts } from "@/lib/community/client";
import { communityEnabled } from "@/lib/community/flags";
import { timeAgo, type CommunityPost } from "@/lib/community/types";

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
 * Nothing on a page moves after it arrives (Updates 97, 2026-11-15). The
 * section stands above the chapter's foot (KeepScrolling) and its answer
 * comes after the page, so it is drawn only from the feed's own answer and
 * only while its place is below the screen. A feed that failed, is switched
 * off or was never reached draws nothing: offline nobody knows that no one
 * has discussed the chapter, and the quiet card drawn for that moved the foot
 * 83 to 91px in the frame after a chapter opened at its end. A reader at the
 * foot sees the row once its place has gone below the screen.
 */
const SHOWN = 3;

export function ChapterDiscussions({ book, bookName, chapter }: { book: string; bookName: string; chapter: number }) {
  const { t, tn } = useTranslate();
  const ref = `${book}/${chapter}`;
  const [loaded, setLoaded] = useState<{ ref: string; posts: CommunityPost[] } | null>(null);
  // The chapter whose section may be drawn: its answer is in and its place has been below the screen.
  const [placed, setPlaced] = useState<string | null>(null);
  const slot = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const enabled = communityEnabled();

  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    void (async () => {
      const res = await fetchCommunityPosts(null, { chapter: ref });
      if (alive && res.state === "ok") setLoaded({ ref, posts: res.posts });
    })();
    return () => {
      alive = false;
    };
  }, [ref, enabled]);

  const waiting = loaded !== null && loaded.ref === ref && placed !== ref;
  useEffect(() => {
    const el = slot.current;
    if (!waiting || !el) return;
    // Read in a frame, at once and after every scroll (an IntersectionObserver misses a jump that carries the
    // place from above the screen to below it).
    let frame = 0;
    const check = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (el.getBoundingClientRect().top >= window.innerHeight) setPlaced(ref);
      });
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [waiting, ref]);

  if (!enabled) return null;
  // Until then an empty holder keeps the place from the first frame. It takes no room: the margins run through it.
  if (!loaded || loaded.ref !== ref || placed !== ref) return <div ref={slot} />;
  const posts = loaded.posts.slice(0, SHOWN);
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
        {words(t("bible.discussedTitle"), tn("bible.discussedCount", loaded.posts.length, { chapter: about }))}
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t("bible.discussedTitle")}>
        <ul className="space-y-2">
          {posts.map((p) => (
            <li key={p.id}>
              {/* On paper no well: a black one is grey there (Light turns only /20 and /30 into its warm shade),
                  and the name and age read 4.24:1 on it, the face's letter 3.86 on the light looks (2026-11-13,
                  measured on the walks' stand-in post, scripts/lib/main-web.mjs). The border holds the card. */}
              <Link
                href={`/community#post-${p.id}`}
                className="flex items-start gap-3 rounded-xl border border-paper/10 bg-black/15 p-3 transition-colors hover:border-paper/25 [html[data-reading-mode=parchment]_&]:bg-transparent"
              >
                <CommunityAvatar name={p.author_name} url={p.author_avatar} size={32} />
                <span className="min-w-0">
                  <span className="block font-sans text-caption text-paper/55">
                    {p.author_name} · {timeAgo(p.created_at)}
                  </span>
                  {p.title ? <span dir="auto" className="block font-serif text-ui font-semibold leading-snug text-paper">{p.title}</span> : null}
                  <span className="mt-0.5 line-clamp-2 block font-sans text-detail leading-relaxed text-paper/75">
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
            className="inline-flex min-h-11 items-center rounded-pill bg-paper px-5 font-sans text-detail font-semibold text-night"
          >
            {t("bible.discussedStart")}
          </Link>
          {loaded.posts.length > SHOWN ? (
            <Link
              href="/community#conversations"
              className="inline-flex min-h-11 items-center rounded-pill border border-paper/20 px-4 font-sans text-detail font-semibold text-paper/80 hover:border-paper/40"
            >
              {t("bible.discussedAll")}
            </Link>
          ) : null}
        </div>
      </Sheet>
    </>
  );
}
