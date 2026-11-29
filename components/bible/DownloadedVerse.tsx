"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MutableRefObject, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useVerseAnnotation } from "@/lib/bible/annotations";
import { appVerseOf, loadCompareMap, type CompareMap } from "@/lib/bible/compare";
import type { DownloadableBible } from "@/lib/bible/downloads/catalog";
import { colorById, rememberHighlightColor } from "@/lib/bible/highlightColors";
import { LONG_PRESS_MS, SCROLL_SLOP_PX, TOUCH_ECHO_MS } from "@/lib/bible/verseGesture";
import { useBookmarks } from "@/lib/bookmarks";
import { openVerseNote } from "@/lib/journal/openVerseNote";
import { keepText, verseKey } from "@/lib/remember/schedule";
import { shareLink } from "@/lib/site";
import { copyText } from "@/lib/ui/copyText";
import { VerseFocus, type StudyRow } from "./VerseFocus";

/**
 * A verse of a Bible the reader downloaded, with the verse's own tools (2.0;
 * his note of 2026-11-29 on the World English Bible, "the editorial tools dont
 * actually work on here im not sure why", and his yes to the fix). Until 2.0
 * these Bibles were words alone: their verses are numbered as their editions
 * number them, and a highlight or a note is kept on the app's verse.
 *
 * A click (a hold on a phone) opens the same window as the app's own Bible.
 * Copy, Share and Image take the verse as it stands here: its words, its
 * number and its Bible's name. Highlight, Note and Study's Bookmark are the
 * app's verse it stands for, through Compare's map (lib/bible/compare.ts,
 * appVerseOf), so a highlight made here is lit in the app's Bible and one made
 * there is lit here. A verse the map did not place surely keeps Copy, Share
 * and Image only. The World English Bible's Greek, beside it, opens from a
 * word of the window's card, at that word on the page (components/bible/WebVerse.tsx).
 */
export function DownloadedVerse({
  bible,
  book,
  bookName,
  pageChapter,
  chapter,
  verse,
  words,
  children,
  greek = false,
}: {
  bible: DownloadableBible;
  book: string;
  bookName: string;
  /** The app's chapter the page is for. */
  pageChapter: number;
  /** The verse's chapter and number in its own Bible ("" for a line it does not number). */
  chapter: number;
  verse: number | "";
  words: string;
  /** The verse as the page draws it, given the colour it wears and the way its Greek is opened. */
  children: (highlight: string | null, greekOpenerRef: MutableRefObject<((word: number) => boolean) | null>) => ReactNode;
  /** The Greek stands beside it (the World English Bible): a word of the window's card opens its Greek. */
  greek?: boolean;
}) {
  const { t } = useTranslate();
  const router = useRouter();
  const map = useCompareMap(bible.id);
  const target = map && typeof verse === "number" ? appVerseOf(map, book, pageChapter, chapter, verse) : null;
  // The app's verse, or nothing: a hook is called either way, with a place no verse has.
  const ann = useVerseAnnotation(book, target?.chapter ?? 0, target?.verse ?? 0);
  const color = target && ann.highlighted ? colorById(ann.color).id : null;
  const bookmarks = useBookmarks();

  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wordsRef = useRef<HTMLDivElement | null>(null);
  const hold = useRef<{ timer: number; x: number; y: number } | null>(null);
  const touchedAt = useRef(-Infinity);
  // The hold opened the window: the finger's lift is the hold's, not a tap on the window's backdrop.
  const heldRef = useRef(false);
  const greekOpenerRef = useRef<((word: number) => boolean) | null>(null);

  const reference = verse === "" ? `${bookName} ${chapter}` : `${bookName} ${chapter}:${verse}`;
  const link = shareLink(target ? `/bible/${book}/${target.chapter}#v${target.verse}` : `/bible/${book}/${pageChapter}`);

  async function copy(text: string) {
    if (!(await copyText(text))) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  const locator = target ? ({ kind: "bible-verse" as const, book, chapter: target.chapter, verse: target.verse }) : null;
  const study: StudyRow[] = [];
  if (locator) {
    const saved = bookmarks.isBookmarked(locator);
    study.push({
      key: "bookmark",
      label: saved ? t("study.saved.removeBookmark") : t("bible.bookmarkVerse"),
      onSelect: () => {
        // The words the reader saw, kept for Saved, as the app's own verse keeps its own.
        if (!saved) keepText(verseKey(book, locator.chapter, locator.verse), words);
        // Saved under the app's verse, named as the app's Bible names it.
        bookmarks.toggle({ ...locator, bookName, label: `${bookName} ${locator.chapter}:${locator.verse}` });
      },
    });
  }
  study.push({ key: "quote", label: t("bible.copyAsQuote"), onSelect: () => void copy(`"${words}", ${reference} (${bible.shortLabel})`) });

  // A click opens the window, unless it ended a selection, or landed on a control of its own.
  function onClick(e: React.MouseEvent) {
    if (e.button !== 0 || performance.now() - touchedAt.current < TOUCH_ECHO_MS) return;
    if ((e.target as Element).closest("button, a")) return;
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) return;
    setOpen(true);
  }
  // A hold on a phone, as the app's own verse is held; a finger that moves is the page's.
  function onTouchStart(e: React.TouchEvent) {
    touchedAt.current = performance.now();
    if ((e.target as Element).closest("button, a")) return;
    const p = e.touches[0];
    const timer = window.setTimeout(() => {
      hold.current = null;
      heldRef.current = true;
      setOpen(true);
    }, LONG_PRESS_MS);
    hold.current = { timer, x: p.clientX, y: p.clientY };
  }
  function onTouchMove(e: React.TouchEvent) {
    const h = hold.current;
    const p = e.touches[0];
    if (h && Math.hypot(p.clientX - h.x, p.clientY - h.y) > SCROLL_SLOP_PX) endHold();
  }
  function endHold() {
    touchedAt.current = performance.now();
    if (hold.current) window.clearTimeout(hold.current.timer);
    hold.current = null;
  }
  useEffect(() => endHold, []);

  return (
    <>
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the verse's words; its window opens by keyboard from the chapter's own tools */}
      <div
        ref={wordsRef}
        data-downloaded-verse=""
        data-own-press=""
        style={{ touchAction: "pan-y" }}
        className="cursor-pointer"
        onClick={onClick}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={(e) => {
          // A browser makes the lift a click on what is under it, the window's backdrop: not after a hold.
          if (heldRef.current) e.preventDefault();
          heldRef.current = false;
          endHold();
        }}
        onTouchCancel={endHold}
        onContextMenu={(e) => {
          if (performance.now() - touchedAt.current < LONG_PRESS_MS + TOUCH_ECHO_MS) e.preventDefault();
        }}
      >
        {children(color, greekOpenerRef)}
      </div>
      {open ? (
        <VerseFocus
          reference={reference}
          verseText={words}
          edition={bible.shortLabel}
          link={link}
          anchor={wordsRef}
          highlight={
            target
              ? {
                  color,
                  onPick: (id) => {
                    if (ann.highlighted) ann.setColor(id);
                    else {
                      keepText(verseKey(book, target.chapter, target.verse), words);
                      ann.setHighlight(id);
                    }
                    rememberHighlightColor(id);
                  },
                  onRemove: () => ann.clearHighlight(),
                }
              : undefined
          }
          copied={copied}
          onCopy={() => void copy(`${words}\n${reference} (${bible.shortLabel})`)}
          onNote={
            target
              ? () => {
                  setOpen(false);
                  openVerseNote(router, { book, chapter: target.chapter, verse: target.verse, label: reference, note: ann.note });
                }
              : undefined
          }
          onWord={
            greek
              ? (idx) => {
                  setOpen(false);
                  greekOpenerRef.current?.(idx);
                }
              : undefined
          }
          study={study}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

/** A Bible's Compare map, loaded once it is asked for; null while it comes or where it cannot be had. */
function useCompareMap(id: DownloadableBible["id"]): CompareMap | null {
  const [map, setMap] = useState<CompareMap | null>(null);
  useEffect(() => {
    let live = true;
    void loadCompareMap(id).then((m) => {
      if (live) setMap(m);
    });
    return () => {
      live = false;
    };
  }, [id]);
  return map;
}
