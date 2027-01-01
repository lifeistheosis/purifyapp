"use client";

import { startTransition, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Close } from "@/components/ui/icons/Close";
import type { ChapterCommentary, CommentaryNote } from "@/lib/bible/load";
import { noteWords } from "@/lib/bible/noteEnds";
import { paragraphsOf, previewParagraphs, readingMinutes } from "@/lib/bible/readability";
import { SaintIcon } from "./SaintIcon";
import { GlossedText } from "./GlossedText";
import { NoteBrief } from "./NoteBrief";
import { SourceLine } from "@/components/citations/SourceLine";
import { textDir } from "@/lib/i18n/textDir";
import { noteCite } from "@/lib/bible/commentaryWorks";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { lockBodyScroll, setOverlayOpen, unlockBodyScroll } from "@/lib/ui/overlay";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { useReducedMotion } from "@/lib/ui/motion";
import { showOpened } from "@/lib/ui/showOpened";
import { SHEET_RISE_MS, useDraggableSheet } from "@/lib/ui/useDraggableSheet";
import { drawnCounts, firstCards, whenFree } from "@/lib/bible/sheetCards";

/** Group a verse's notes by author, preserving first-appearance order. */
function groupByAuthor(notes: CommentaryNote[]): { author: string; items: CommentaryNote[] }[] {
  const order: string[] = [];
  const map = new Map<string, CommentaryNote[]>();
  for (const n of notes) {
    const arr = map.get(n.author);
    if (arr) arr.push(n);
    else {
      map.set(n.author, [n]);
      order.push(n.author);
    }
  }
  return order.map((author) => ({ author, items: map.get(author)! }));
}

/** The teaser fades out rather than stopping at a hard line. A mask, so it
 *  fades to whatever the card sits on, on every palette. How far up it fades
 *  is --teaser-fade, registered in app/globals.css so it can glide: the
 *  teaser's last 4.75rem, and nothing once the card is open. It eases away as
 *  the words open and comes back as they close, never at once (build 102
 *  note 3, the owner: "Clicking continue reading actually is very buggy in
 *  terms of it revealing the text and unrevealing the text"). */
const TEASER_FADE = "linear-gradient(to bottom, black calc(100% - var(--teaser-fade)), transparent)";
const FADE = "4.75rem";

/** How long the words take to open or close, on the house's curve. */
const GLIDE_MS = 360;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const FADE_GLIDE = `--teaser-fade ${GLIDE_MS}ms ${EASE}`;

/**
 * A note only this much taller than its teaser is shown whole, in rem: about
 * four lines of the serif. In build 102 Continue reading opened 92px on John
 * 1:16 (St John Chrysostom), which reads as a fault, not a door.
 */
const SHORT_REM = 6;

/** The words' box from one height to another, its fade with it. `done` once it is there; without one the box is let go to its own height. */
function glide(el: HTMLElement, from: number, to: number, done?: () => void): () => void {
  el.style.height = `${from}px`;
  void el.offsetHeight;
  el.style.transition = `height ${GLIDE_MS}ms ${EASE}, ${FADE_GLIDE}`;
  el.style.height = `${to}px`;
  let over = false;
  const stop = () => {
    over = true;
    el.removeEventListener("transitionend", onEnd);
    clearTimeout(guard);
  };
  const end = () => {
    if (over) return;
    stop();
    if (done) done();
    else {
      el.style.height = "";
      el.style.transition = "";
    }
  };
  const onEnd = (e: TransitionEvent) => {
    if (e.target === el && e.propertyName === "height") end();
  };
  el.addEventListener("transitionend", onEnd);
  const guard = setTimeout(end, GLIDE_MS + 60);
  return () => {
    if (!over) stop();
  };
}

/** How tall the teaser stands, in rem: about seven lines of the serif. It
 *  spans paragraphs on purpose. St. Gregory's first paragraph is usually his
 *  quotation of the verse itself, so a one-paragraph teaser only repeated the
 *  line the reader had just tapped. */
const TEASER_REM = 12.5;

/**
 * One commentary. It opens as a few lines of the Father's own words rather
 * than a bare title row, so the sheet reads on arrival; "Continue reading"
 * then gives the reading budget (lib/bible/readability.ts), and once more
 * gives the rest. The height change is animated, not jumped.
 *
 * Depth: 0 the teaser, 1 the budget, 2 everything.
 */
function NoteCard({
  note,
  label,
  onGrow,
}: {
  note: CommentaryNote;
  /** The work, when the Father's header cannot name it for all his cards. */
  label?: string;
  /** Called when the card opens further, so the sheet can rise to full height. */
  onGrow: () => void;
}) {
  const { t } = useTranslate();
  const reduced = useReducedMotion();
  // His words, and where his sentence runs on into the next verse, the words that end it.
  const words = noteWords(note);
  const paragraphs = paragraphsOf(words);
  const { shown, hidden } = previewParagraphs(paragraphs);
  const minutes = readingMinutes(words);
  // Told briefly (2.0, NoteBrief): our plain words and his own lines lead, and
  // Continue reading opens the whole of his text in one step.
  const brief = note.digest && note.passages?.length ? { digest: note.digest, passages: note.passages } : null;

  const [depth, setDepth] = useState<0 | 1 | 2>(0);
  // Whether the teaser actually hides anything. Measured, because it depends
  // on the width of the phone and not only on the word count.
  const [clipped, setClipped] = useState(true);
  const cardRef = useRef<HTMLElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);
  // The words the button opens, named for it (lib/ui/showOpened.ts).
  const textId = useId();
  const fromHeight = useRef<number | null>(null);
  // Whether the budget itself overflows the teaser; when it does not, the
  // first tap can go straight to the whole note.
  const overflows = useRef(true);
  // Closing: the words stay as they are while the box closes over them, and
  // the card turns back to its teaser once it has. Its height as the card
  // left it is where the box closes to.
  const [closing, setClosing] = useState(false);
  const restHeight = useRef(0);
  const settle = useRef(false);
  const stopClose = useRef<(() => void) | null>(null);
  useEffect(() => () => stopClose.current?.(), []);

  useLayoutEffect(() => {
    if (depth !== 0) return;
    const el = textRef.current;
    if (!el) return;
    const over = el.scrollHeight - el.clientHeight;
    overflows.current = over > 1;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    setClipped(hidden > 0 || over > SHORT_REM * rem);
  }, [depth, hidden]);

  // Opening: the words are drawn at their new depth, and the box grows to
  // them from where it stood, the teaser's fade easing away as it goes. A
  // close that has run its course lets the box go to its own height here,
  // once the teaser is drawn, so nothing moves.
  useLayoutEffect(() => {
    const el = textRef.current;
    if (el && settle.current && !closing) {
      settle.current = false;
      el.style.height = "";
      el.style.transition = "";
      return;
    }
    const from = fromHeight.current;
    fromHeight.current = null;
    if (!el || from === null || reduced) return;
    const to = el.offsetHeight;
    if (Math.abs(to - from) < 2) return;
    return glide(el, from, to);
  }, [depth, closing, reduced]);

  const deeper = brief ? depth === 0 : depth === 0 ? clipped : depth === 1 && hidden > 0;
  const toggle = (button: HTMLElement) => {
    // A close is a moment long, and runs to its end.
    if (closing) return;
    const el = textRef.current;
    if (deeper) {
      if (depth === 0 && el) restHeight.current = el.offsetHeight;
      fromHeight.current = el?.offsetHeight ?? null;
      // The fade's glide is set before the card is drawn open, so the fade
      // eases away from the first frame instead of vanishing in it.
      if (el && !reduced) el.style.transition = FADE_GLIDE;
      // The sheet goes with the words as they open, both steps of them: the
      // second turns nothing to open, so nothing else would hear it.
      if (el) showOpened(el, { head: button, tapped: button.getBoundingClientRect().top });
      setDepth(!brief && depth === 0 && overflows.current ? 1 : 2);
      onGrow();
      return;
    }
    cardRef.current?.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" });
    if (!el || reduced) {
      setDepth(0);
      return;
    }
    // His words stay on the page while the box closes over them, the fade
    // coming back as it goes; the card turns back to its teaser at the end.
    setClosing(true);
    stopClose.current = glide(el, el.offsetHeight, brief ? 0 : restHeight.current, () => {
      stopClose.current = null;
      settle.current = true;
      setClosing(false);
      setDepth(0);
    });
  };

  const visible = brief ? (depth === 2 ? paragraphs : []) : depth === 2 ? paragraphs : shown;
  const teaser = !brief && depth === 0 && clipped;

  return (
    <article
      ref={cardRef}
      className="rounded-2xl bg-paper/[0.035] px-4 pb-1.5 pt-3.5 ring-1 ring-inset ring-paper/10"
    >
      {brief && !label ? null : (
        <div className="mb-2 flex items-baseline justify-between gap-3">
          <p lang="en" dir="ltr" className="min-w-0 truncate font-sans text-eyebrow italic text-paper/55">
            {label}
          </p>
          {/* Length before the tap, as on the desktop rail: a 40 minute homily
              on a phone deserves to be announced. Told briefly, it stands by
              the button that opens the whole. */}
          {brief ? null : (
            <span className="shrink-0 font-sans text-eyebrow tabular-nums text-paper/45">
              {t("bible.minRead", { minutes })}
            </span>
          )}
        </div>
      )}
      {brief ? (
        <NoteBrief digest={brief.digest} passages={brief.passages} size="sheet" />
      ) : note.digest ? (
        <p lang="en" dir="ltr" className="mb-3 font-sans text-caption leading-[1.6] text-paper/60">
          {note.digest}
        </p>
      ) : null}
      {/* The Father's words, in their English (build 90 note 4: left to right under Arabic and Urdu). */}
      <div
        ref={textRef}
        id={textId}
        lang="en"
        dir="ltr"
        // The edition's dashes stay in his words (checkMock allows them here by name; never in the app's own).
        data-mock-allow="emdash"
        data-mock-why="a Father's own words, as his edition prints them"
        className="overflow-hidden"
        style={
          brief
            ? undefined
            : ({
                maxHeight: teaser ? `${TEASER_REM}rem` : undefined,
                "--teaser-fade": teaser || closing ? FADE : "0px",
                maskImage: TEASER_FADE,
                WebkitMaskImage: TEASER_FADE,
              } as CSSProperties)
        }
      >
        {/* The room above his words is inside the box, so it closes with them. */}
        <div className={"space-y-2.5" + (brief && visible.length > 0 ? " pt-4" : "")}>
          {visible.map((para, i) => (
            <GlossedText key={i} text={para} className="font-serif text-ui leading-[1.62] text-paper/85" />
          ))}
        </div>
      </div>
      {brief || clipped || depth > 0 ? (
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={(e) => toggle(e.currentTarget)}
            aria-expanded={depth > 0 && !closing}
            aria-controls={textId}
            // Pulled to the words' start (-ms-1), so in Arabic it sits under their right edge and its arrow mirrors.
            className="-ms-1 mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-pill px-1 font-sans text-caption font-semibold text-premium-ink transition-opacity hover:opacity-80"
          >
            {deeper || closing ? t("bible.continueReading") : t("bible.showLess")}
            <svg
              aria-hidden
              viewBox="0 0 12 12"
              className={"h-3 w-3 transition-transform duration-300 " + (deeper || closing ? "" : "rotate-180")}
            >
              <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          {brief && (deeper || closing) ? (
            <span className="shrink-0 font-sans text-eyebrow tabular-nums text-paper/55">{t("bible.minRead", { minutes })}</span>
          ) : null}
        </div>
      ) : (
        <div className="h-2" />
      )}
      {/* Where the words stand (1.8): the place in the library's copy of the
          work, which it opens, or the note's own edition. */}
      <SourceLine cite={noteCite(note)} className="mb-2.5" />
    </article>
  );
}

/** A Father and his commentaries on this verse. When they all come from one
 *  work, the header names it once instead of every card repeating it. */
function FatherBlock({
  author,
  items,
  drawn,
  onGrow,
}: {
  author: string;
  items: CommentaryNote[];
  /** How many of his cards are drawn yet (lib/bible/sheetCards.ts); his header counts them all. */
  drawn: number;
  onGrow: () => void;
}) {
  const { tn } = useTranslate();
  const works = new Set(items.map((n) => n.work));
  const shared = works.size === 1 ? items[0].work : null;
  return (
    <section>
      <div className="mb-2.5 flex items-center gap-2.5 px-0.5">
        <SaintIcon author={author} size="sm" />
        <div className="min-w-0 flex-1 leading-tight">
          <p lang="en" dir="ltr" className="truncate font-sans text-caption font-semibold text-paper/75">
            {author}
          </p>
          <p lang={shared ? "en" : undefined} dir={textDir(shared ? "en" : undefined)} className="truncate font-sans text-eyebrow italic text-paper/55">
            {shared ?? tn("bible.commentariesCount", items.length)}
          </p>
        </div>
      </div>
      <div className="space-y-2.5">
        {items.slice(0, drawn).map((n, i) => (
          <NoteCard key={i} note={n} label={shared ? undefined : n.work} onGrow={onGrow} />
        ))}
      </div>
    </section>
  );
}

/**
 * Mobile-only bottom sheet with the patristic commentary on one verse. Desktop
 * keeps the sticky right rail (StudyRail).
 *
 * It follows the finger (lib/ui/useDraggableSheet.ts): long commentary opens
 * to 60% of the screen and pulls up to full height; the header drags either
 * way, the body pulls down from its top, a flick down closes it, and the
 * backdrop dims and blurs in step instead of arriving at once.
 *
 * Portaled to <body> like components/ui/Sheet.tsx, so no page stacking
 * context can put the tab bar over it (commit 5ee95ed3).
 */
export function MobileCommentarySheet({
  bookName,
  chapter,
  verse,
  heading = null,
  commentary,
  onClose,
}: {
  bookName: string;
  chapter: number;
  verse: number | null;
  /** The verse as the reader tapped it, where that is not the app's number: the World English Bible's (2.0). */
  heading?: string | null;
  commentary: ChapterCommentary;
  onClose: () => void;
}) {
  const { t, tn } = useTranslate();
  const reduced = useReducedMotion();
  const { mounted, panelRef, scrimRef, bodyRef, grab, expand } = useDraggableSheet({
    open: verse !== null,
    onClose,
    reduced,
  });
  const closeRef = useRef<HTMLButtonElement | null>(null);

  // Keep showing the last verse while the sheet slides away, rather than
  // emptying it mid-exit.
  const [lastVerse, setLastVerse] = useState<number | null>(verse);
  if (verse !== null && verse !== lastVerse) setLastVerse(verse);
  const shownVerse = verse ?? lastVerse;
  const [lastHeading, setLastHeading] = useState<string | null>(heading);
  if (verse !== null && heading !== lastHeading) setLastHeading(heading);

  // It rises with the cards a screen can show, and the rest are drawn once it
  // has risen, a screen's worth at a time, each a transition once the last is
  // drawn and the phone is free (lib/bible/sheetCards.ts, build 102 note 4).
  const total = verse !== null ? (commentary[String(verse)]?.length ?? 0) : 0;
  const [grown, setGrown] = useState<{ verse: number; limit: number } | null>(null);
  useEffect(() => {
    if (verse === null) return;
    const risen = window.setTimeout(() => startTransition(() => setGrown({ verse, limit: 2 * firstCards(window.innerHeight) })), SHEET_RISE_MS);
    return () => window.clearTimeout(risen);
  }, [verse]);
  useEffect(() => {
    if (!grown || grown.verse !== verse || grown.limit >= total) return;
    return whenFree(() => startTransition(() => setGrown({ verse: grown.verse, limit: grown.limit + firstCards(window.innerHeight) })));
  }, [grown, verse, total]);

  // Lock body scroll while open, and flag the global overlay so other
  // floating UI (the PWA install banner) steps aside.
  useEffect(() => {
    if (!mounted) return;
    lockBodyScroll();
    setOverlayOpen(true);
    return () => {
      unlockBodyScroll();
      setOverlayOpen(false);
    };
  }, [mounted]);

  useEffect(() => {
    if (!mounted) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mounted, onClose]);

  useEffect(() => {
    if (verse !== null) closeRef.current?.focus({ preventScroll: true });
  }, [verse]);

  // Android hardware back closes the sheet rather than leaving the chapter.
  // `mounted` rather than `verse !== null`, so the listener stays live for the
  // whole close animation.
  useAndroidBack(mounted, onClose);

  // Gone: the next opening rises with its first cards again.
  if (!mounted && grown !== null) setGrown(null);

  if (!mounted || typeof document === "undefined") return null;

  const notes = shownVerse !== null ? commentary[String(shownVerse)] ?? [] : [];
  const fathers = groupByAuthor(notes);
  const drawn = drawnCounts(fathers, grown !== null && grown.verse === shownVerse ? grown.limit : firstCards(window.innerHeight));
  const titleId = "commentary-sheet-title";

  return createPortal(
    // native-md-block: a tablet in the apps opens the Fathers here, as a
    // phone does, rather than in a rail beside the text (1.7), and the panel
    // takes the text column's width there (data-sheet-panel, globals.css).
    <div className="lg:hidden native-md-block fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      {/* Backdrop. Its opacity and blur are driven by the sheet's position. */}
      <button
        ref={scrimRef}
        type="button"
        tabIndex={-1}
        aria-label={t("bible.closeCommentary")}
        onClick={onClose}
        className="absolute inset-0 bg-night/60"
        style={{ opacity: 0 }}
      />
      <div
        ref={panelRef}
        data-sheet-panel="wide"
        className="absolute inset-x-0 bottom-0 flex max-h-[92dvh] flex-col rounded-t-[28px] border-t border-paper/15 bg-night shadow-[0_-12px_40px_rgba(0,0,0,0.32)] will-change-transform"
      >
        {/* The whole top of the sheet is the handle. touch-none stops the
            browser claiming the gesture before the pointer handlers see it. */}
        <div className="cursor-grab touch-none select-none active:cursor-grabbing" {...grab}>
          <div className="flex justify-center pb-1.5 pt-3">
            <span aria-hidden className="block h-1.5 w-11 rounded-full bg-paper/25" />
          </div>
          <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-1">
            <div className="min-w-0">
              <p className="font-sans text-caption font-semibold text-paper/55">
                {t("bible.patristicCommentary")}
              </p>
              {/* The verse alone names the sheet; its count stands beside it, said in words to a screen
                  reader. Inside the name, "John 1:1" and its 27 read as "John 1:127" (2.1, the minimalist
                  batch, 11). */}
              <p className="mt-0.5 flex min-w-0 items-center gap-2">
                <span id={titleId} className="truncate font-heading font-semibold text-body text-paper">
                  {lastHeading ?? `${bookName} ${chapter}:${shownVerse}`}
                </span>
                {notes.length > 0 ? (
                  <span data-commentary-count="" className="shrink-0 rounded-full bg-paper/10 px-1.5 py-0.5 font-sans text-eyebrow font-semibold tabular-nums text-paper/55">
                    <span aria-hidden>{notes.length}</span>
                    <span className="sr-only">{tn("bible.commentariesCount", notes.length)}</span>
                  </span>
                ) : null}
              </p>
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label={t("common.close")}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-paper/65 transition-colors hover:bg-paper/[0.06] hover:text-paper"
            >
              <Close size={16} />
            </button>
          </div>
        </div>
        <div aria-hidden className="h-px bg-paper/10" />

        {/* Scroll body. The bottom padding clears the home indicator, or the
            last line of a Father sits under it (Android beta, 2026-07-14). */}
        <div
          ref={bodyRef}
          className="flex-1 space-y-6 overflow-y-auto overscroll-contain px-4 pt-4"
          style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 2rem)" }}
        >
          {notes.length === 0 ? (
            <p className="py-10 text-center font-sans text-detail text-paper/55">{t("bible.noCommentaryVerse")}</p>
          ) : (
            fathers.map((g, i) =>
              drawn[i] > 0 ? <FatherBlock key={i} author={g.author} items={g.items} drawn={drawn[i]} onGrow={expand} /> : null,
            )
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
