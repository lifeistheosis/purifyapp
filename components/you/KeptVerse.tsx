"use client";

// A verse you kept, on the You tab (1.8): one of the reader's own verses each
// day, set out to be read again, learned by heart or sent to someone. The
// owner, 2026-10-17, of the tab's verses, paragraphs, bookmarks and notes:
// "it just doesn't feel that useful ... the retention is low". A kept verse
// was a number on a tile; now it comes back.
//
// On one flat ground (his rule "No spotlight, no glow"; until then it wore
// the light of the Verse of the Day, note 71): the three-bar cross over the
// words, "A verse you kept", the verse in the reading serif and
// its reference; and Learn by heart and Share as one bar at its foot, where
// they were two loose pills (his photo of build 86). Learn by heart wears the
// first letters of the verse's first words on tiles, as the exercise sets
// them out.
//
// Which verse: each kept verse in turn, a different one each day
// (lib/you/you.ts, verseForDay), starred or highlighted. Its words are the
// ones kept on the device, or read once from the website and kept
// (lib/saved/verseWords.ts). A tap on the verse opens it in its chapter;
// "Learn by heart" opens the practice of it (components/learn/LearnSheets.tsx); Share
// sends it as a picture, the way Today's verse is sent (lib/share).
//
// Since build 93 note 11 the reader chooses what stands here, and changes it
// whenever they like ("Allow you to switch the learn the verse whenever you
// want. Also allow a learn the quote ... or a custom verse"): a verse, a quote
// from a text the app carries, or their own words (lib/remember/items.ts).
// While nothing is chosen the day picks a kept verse, as before. "Change"
// under the words opens what to learn (components/learn/Choose.tsx). A quote
// opens its place in the book and is shared with
// the place it stands at; the reader's own words are named as theirs, link
// nowhere, and are not sent out as a picture in Purify's look. A reader who
// has kept nothing yet is shown the way in, since their own words need no
// kept verse.

import Link from "next/link";
import { useMemo, useRef, useState, type ReactNode } from "react";

import { PlusLock } from "@/components/billing/PlusMark";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useLearnSheets, useLearnText } from "@/components/learn/LearnSheets";
import { Cross } from "@/components/ui/icons/Cross";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { Share } from "@/components/ui/icons/Share";
import { cn } from "@/lib/cn";
import { usePlusFeatures } from "@/lib/entitlements/usePlusFeatures";
import type { LearnItem } from "@/lib/remember/items";
import { hintWords, verseKey } from "@/lib/remember/schedule";
import { useLearning } from "@/lib/remember/useLearning";

/** One half of the bar at the verse's foot. */
const HALF =
  "tap-press flex min-h-[50px] flex-1 items-center justify-center gap-[9px] px-3 font-sans text-ui font-semibold text-paper/90 motion-safe:transition-colors active:bg-paper/[0.05] disabled:opacity-50"

/** A word's first letter on a tile of its own, as the exercise sets them out. */
const TILE =
  "inline-grid h-4 min-w-[15px] place-items-center rounded-[4px] bg-paper/[0.08] px-[3px] font-serif text-[10.5px] font-semibold leading-none text-paper ring-1 ring-inset ring-paper/[0.18]";

/** The quiet control under the words: small type, a finger's height. */
const CHANGE = "tap-press hit-44 inline-flex items-center font-sans text-caption font-semibold text-paper/60";

export type KeptVerseRef = { book: string; chapter: number; verse: number; reference: string };

export function KeptVerse({
  verse,
  className,
  wide = false,
}: {
  verse: KeptVerseRef | null;
  className?: string;
  /** A computer: the page's own heading names it and holds Change, and the card is as tall as what stands beside it. */
  wide?: boolean;
}) {
  const { t } = useTranslate();
  const locked = usePlusFeatures() === false;
  const { chosen } = useLearning();
  const card = useRef<HTMLElement>(null);
  const learn = useLearnSheets({ card });
  // What the reader chose; with nothing chosen, the day's kept verse.
  const item = useMemo<LearnItem | null>(
    () =>
      chosen ??
      (verse ? { kind: "verse", key: verseKey(verse.book, verse.chapter, verse.verse), book: verse.book, chapter: verse.chapter, verse: verse.verse, label: verse.reference, addedAt: 0 } : null),
    [chosen, verse],
  );
  const { text: words, status } = useLearnText(item);
  const [said, setSaid] = useState<string | null>(null);
  // The first letters of the first two words, "J a" for "Jesus answered".
  const tiles = useMemo(
    () =>
      hintWords(words?.text ?? "")
        .map((w) => w.first)
        .filter(Boolean)
        .slice(0, 2),
    [words?.text],
  );

  const say = (key: string) => {
    setSaid(t(key));
    window.setTimeout(() => setSaid(null), 2200);
  };

  /** The words as a picture, handed to the phone's share sheet. Drawn on the tap. */
  async function share() {
    if (!words || !item || item.kind === "own") return;
    try {
      const [{ renderVerseCard }, { shareImage }, { cardFileName }] = await Promise.all([
        import("@/lib/share/drawVerseCard"),
        import("@/lib/share/shareImage"),
        import("@/lib/share/verseCard"),
      ]);
      // A quote goes out with the place it stands at, as "Who said it" sends one (components/quotes/WhoSaidIt.tsx).
      const where = item.kind === "quote" ? [item.cite.work, item.cite.place].filter(Boolean).join(", ") : "";
      const picture = await renderVerseCard(
        item.kind === "quote" ? { text: words.text, reference: words.name, note: t("whoSaidIt.card.closeNote", { where }) } : { text: words.text, reference: words.name },
      );
      if (!picture) return say("today.verse.couldNotMakePicture");
      const outcome = await shareImage(picture, cardFileName(words.name), item.kind === "quote" ? `${words.text}\n${[words.name, where].filter(Boolean).join(", ")}` : words.name);
      if (outcome === "saved") say("today.verse.pictureSaved");
      if (outcome === "full") say("bible.downloads.failedSpace");
      if (outcome === "failed") say("today.verse.couldNotMakePicture");
    } catch {
      say("today.verse.couldNotMakePicture");
    }
  }

  // Nothing kept and nothing chosen: nothing here. The way in is a row among the reader's own on You, Learn by
  // heart, which opens the same sheet (2.1, round 12 item 19, his yes of 2026-12-20: "a large card, mostly empty"
  // became a row like Your books; components/mobile/YouMobile.tsx).
  if (!item) return null;

  const href = item.kind === "verse" ? `/bible/${item.book}/${item.chapter}#v${item.verse}` : item.kind === "quote" ? item.cite.href : null;
  const name = words?.name ?? (item.kind === "verse" ? item.label : "");
  // A quote's words and its author are English, as the edition prints them; a verse and the reader's own run as they are written.
  const english = item.kind === "quote" ? ({ lang: "en", dir: "ltr" } as const) : null;
  // On a computer the card has its room from the start, and its words, cross and name come into it together.
  const coming = wide && !words && status !== "missing";
  const inside: ReactNode = (
    <>
      <span aria-hidden className="inline-flex text-paper">
        <Cross size={24} />
      </span>
      {wide ? null : (
        <span id="you-verse-title" className="mt-2 block font-sans text-detail font-semibold leading-snug text-paper/60">
          {t(chosen ? "learn.learning" : "you.verse.title")}
        </span>
      )}
      {words ? (
        <span
          className={cn("line-clamp-6 font-serif text-paper", wide ? "mt-5 text-title-sm leading-[1.5]" : "mt-[11px] text-body leading-[1.47]")}
          {...(english ?? { dir: "auto" })}
        >
          {words.text}
        </span>
      ) : (
        <span className="mt-[11px] block font-sans text-detail text-paper/50">{status === "missing" ? t("saved.openToRead") : t("common.loading")}</span>
      )}
      <span className="mt-[11px] inline-flex items-center gap-1 font-sans text-detail font-semibold text-paper/70" {...(english ?? {})}>
        {name}
        {href ? <ChevronLeft size={12} aria-hidden className="-scale-x-100 opacity-60 rtl:scale-x-100" /> : null}
      </span>
      {item.kind === "quote" ? (
        <span lang="en" dir="ltr" className="mt-0.5 block font-sans text-caption text-paper/55">
          {[item.cite.work, item.cite.place].filter(Boolean).join(", ")}
        </span>
      ) : null}
    </>
  );

  return (
    <section ref={card} data-you-verse={item.kind} aria-labelledby={wide ? "life-verse" : "you-verse-title"} className={className}>
      <div className={cn("ui-card p-0 relative overflow-hidden text-center", wide && "h-full min-h-[300px]")}>
        <div className={cn("relative", wide && "flex h-full min-h-[inherit] flex-col")}>
          {href ? (
            <Link href={href} className={cn("tap-press px-[22px] pb-1 pt-5", wide ? "flex flex-1 flex-col items-center justify-center px-8" : "block", coming && "[&>*]:invisible")}>
              {inside}
            </Link>
          ) : (
            <div className={cn("px-[22px] pb-1 pt-5", wide && "flex flex-1 flex-col items-center justify-center px-8")}>{inside}</div>
          )}
          {/* What is learned can be changed at any time. */}
          {wide ? null : (
            <p className="mt-1.5">
              <button type="button" data-learn-change="" onClick={learn.change} className={CHANGE}>
                {t("learn.change")}
              </button>
            </p>
          )}
          {/* Learn by heart and Share, one bar at the foot. */}
          <div className="you-verse-foot mt-2.5 flex border-t border-paper/[0.08]">
            <button type="button" data-you-learn="" disabled={!words} onClick={() => learn.practise(item)} className={HALF}>
              {tiles.length || coming ? (
                <span aria-hidden className={cn("inline-flex gap-0.5", coming && "invisible")} dir="auto">
                  {(coming ? ["A", "t"] : tiles).map((letter, i) => (
                    <span key={i} className={TILE}>
                      {letter}
                    </span>
                  ))}
                </span>
              ) : null}
              {t("you.verse.learn")}
              {locked ? <PlusLock size={12} className="text-paper/55" /> : null}
            </button>
            {/* The reader's own words are not sent out as a picture in Purify's look (1.9). */}
            {item.kind !== "own" ? (
              <>
                <span aria-hidden className="my-3 w-px shrink-0 bg-paper/10" />
                <button type="button" data-you-share="" disabled={!words} onClick={() => void share()} className={HALF}>
                  <Share size={18} aria-hidden />
                  {t("common.share")}
                </button>
              </>
            ) : null}
          </div>
          {/* Its room only while it says something. Hidden with its padding, it stood 12px out of the card's foot,
              so the card could be scrolled inside: brought into view, Share rose 12px in it, and fell back under
              the finger when the line appeared (Gate 6c, 2026-11-17). */}
          <p role="status" className={cn("font-sans text-caption text-paper/60", said ? "px-4 pb-3" : "sr-only")}>
            {said ?? ""}
          </p>
        </div>
      </div>
      {learn.sheets}
    </section>
  );
}
