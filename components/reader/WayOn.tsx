"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useRef } from "react";

import { FONT_CLASSES, useReaderPrefs } from "@/components/reader/ReaderPrefs";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import { textDir } from "@/lib/i18n/textDir";
import { usePullOnward } from "@/lib/reader/usePullOnward";

/** The first words of what comes next, cut at a word (lib/bible/firstWords.ts), and their language. */
export type FirstLine = { words: string; lang: string };

/**
 * The one way on, at the end of something read (his yes of 2026-12-26, docs/plans/chapter-end/): its name, a chevron,
 * and one quiet line of its first words in the reader's own type. No box: it is the row Community's stands in under it,
 * one size larger. A tap opens it; so does a pull past the page's end (lib/reader/usePullOnward.ts), and while the end
 * is held the quiet line and the chevron come up to full ink (app/globals.css, [data-way-on]).
 *
 * Each word stands in a box of its own, so the line's "…" never cuts one.
 */
export function WayOn({
  href,
  name,
  line,
  pull,
  onCarried,
}: {
  href: string;
  name: string;
  /** Null: the name alone. "waiting": its words are being read, and their place is kept. */
  line: FirstLine | "waiting" | null;
  /** Whether a pull past the end opens it ("Keep scrolling into the next chapter", the reader's settings). */
  pull: boolean;
  /** Told as a pull carries the reader on. Kept the same from one render to the next. */
  onCarried?: () => void;
}) {
  const { t } = useTranslate();
  const { font } = useReaderPrefs();
  const router = useRouter();
  const row = useRef<HTMLAnchorElement>(null);
  const onSeen = useCallback(() => router.prefetch(href), [router, href]);
  const onGo = useCallback(() => {
    onCarried?.();
    router.push(href);
  }, [router, href, onCarried]);
  usePullOnward(row, { on: pull, onSeen, onGo });
  const words = line && line !== "waiting" ? line : null;
  return (
    <>
      <Link ref={row} href={href} data-way-on="" className="tap-press block min-h-11 py-2 text-start">
        <span className="flex items-center justify-between gap-3">
          <span className="min-w-0 font-sans text-lede font-semibold text-paper">{name}</span>
          <ChevronRight size={16} className="shrink-0 text-paper rtl:-scale-x-100" />
        </span>
        {line ? (
          <span
            data-way-line=""
            lang={words?.lang}
            dir={textDir(words?.lang)}
            className={cn("mt-0.5 block truncate text-body leading-normal text-paper *:inline-block", FONT_CLASSES[font])}
            // The one font that has every accent of it (components/bible/DownloadedChapter.tsx).
            style={words?.lang === "grc" ? { fontFamily: "var(--font-greek), serif" } : undefined}
          >
            {words ? words.words.split(" ").map((w, i) => <span key={i}>{i ? `\u00a0${w}` : w}</span>) : "\u00a0"}
          </span>
        ) : null}
      </Link>
      {/* The first time alone: once a pull has carried the reader on, app/globals.css keeps it away (lib/bible/firstTime.ts). */}
      {pull ? (
        <p data-onward-hint="" data-reader-chrome className="font-sans text-caption text-paper/55">
          {t("bible.keepScrolling.hint")}
        </p>
      ) : null}
    </>
  );
}
