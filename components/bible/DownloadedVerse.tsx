"use client";

import { useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState, type MutableRefObject, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { fathersCanOpen, fathersVerseOf, openFathers, railAnchor } from "@/lib/bible/fathersOpen";
import { readVerseAnnotation, useVerseAnnotation, writeVerseAnnotation } from "@/lib/bible/annotations";
import { appVerseOf, type CompareMap } from "@/lib/bible/compare";
import type { DownloadableBible } from "@/lib/bible/downloads/catalog";
import { readWordMarks, toggleWordRange, useWordMarks, wordMarksKey } from "@/lib/bible/downloads/wordMarks";
import { colorById, HIGHLIGHT_COLORS, highlightLabelNow, lastHighlightColor, rememberHighlightColor } from "@/lib/bible/highlightColors";
import { highlightVars } from "@/lib/bible/highlightPalette";
import { plainMeaning } from "@/lib/bible/plainMeaning";
import { answersPress, isSecondTap, isTap, isTouchContextMenu, LONG_PRESS_MS, SCROLL_SLOP_PX, TOUCH_ECHO_MS, type TapAt } from "@/lib/bible/verseGesture";
import { loadWebGreekVerse, webWordsGreek, webWordsThatOpen } from "@/lib/bible/webGreekWords";
import { useBookmarks } from "@/lib/bookmarks";
import { cn } from "@/lib/cn";
import { textDir, type TextDirection } from "@/lib/i18n/textDir";
import { openVerseNote } from "@/lib/journal/openVerseNote";
import { keepText, verseKey } from "@/lib/remember/schedule";
import { shareLink } from "@/lib/site";
import { copyText } from "@/lib/ui/copyText";
import { lastPageScrollAt, watchPageScroll } from "@/lib/ui/pageScroll";
import { softTick } from "@/lib/ui/softTick";
import type { UndoEntry } from "@/lib/ui/useUndo";
import { VerseContextMenu, type ContextMenuGroup } from "./VerseContextMenu";
import { VerseFocus, type StudyRow } from "./VerseFocus";
import { WordPopover } from "./WordPopover";

/** As the app's verse waits (components/bible/VerseRow.tsx): a click opens the window after this long, unless a second click makes it a double click. */
const CLICK_OPEN_MS = 300;
/** As the app's verse: how far a press may move and still be a click; past it, it marks the words it crosses. */
const MOUSE_DRAG_PX = 4;

/** The way from a verse's card to its Greek: which of its words open any, and to open one. */
export type WordGreek = { opens: () => ReadonlySet<number>; open: (word: number) => boolean };

/** How the verse wears its marks: the whole verse's colour, and the words marked with theirs. */
export type VerseLook = { verseColor: string | null; words: ReadonlySet<number>; wordColor: string | null };

/**
 * The Fathers on the page's chapter, for a Bible that carries them (2.0, the
 * World English Bible; his word of 2026-12-01: "make the commentaries be
 * attached to WEB also not just KJV"): the app's verses they comment on, whether
 * the rail stands beside the page, and how to open them on one verse.
 */
export type FathersOnPage = {
  verses: ReadonlySet<number>;
  rail: boolean;
  open: (appVerse: number, heading: string) => void;
};

/** A verse's mark where the Fathers comment on the app's verse it stands for. */
export type FathersMark = { verse: number; rail: boolean; /** The way the words beside it run: its touch square leans away from them. */ dir: TextDirection; open: () => void };

const gestureTime = () => (typeof performance !== "undefined" ? performance.now() : Date.now());

function wordIndexFromElement(el: Element | null): number | null {
  const node = el?.closest("[data-word-idx]") as HTMLElement | null;
  if (!node) return null;
  const idx = Number(node.dataset.wordIdx);
  return Number.isFinite(idx) ? idx : null;
}

/**
 * A verse of a Bible the reader downloaded, with the verse's own tools, one
 * for one with the app's own verse (2.0; his notes of 2026-11-29: "the
 * editorial tools dont actually work on here im not sure why", then "the
 * double click should and hold to drag to highlight system isnt the same?
 * ensure its 1:1 system with the rest").
 *
 * The gestures are VerseRow's: on a computer a click opens the window after
 * a moment, a double click highlights the whole verse in the colour used last
 * (and takes it off), offered back with Undo, a press drawn across words marks
 * those words, and a right click opens the verse's menu; on a phone a lone tap
 * does nothing, a double tap highlights, and a hold opens the window.
 *
 * What is kept where. The whole verse's highlight and its note are the app's
 * verse it stands for, through Compare's map (lib/bible/compare.ts,
 * appVerseOf), synced as the app's verse is, so they are lit in both Bibles.
 * The words marked are this Bible's words, kept on the device under its own
 * verse (lib/bible/downloads/wordMarks.ts), as is the whole of a verse the map
 * did not place. Copy, Share and Image take the verse as it stands here.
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
  map,
  onWordStudy,
  fathers = null,
  onQuickHighlight,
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
  /** The verse as the page draws it, given how it wears its marks, the way its Greek is opened, and its Fathers' mark. */
  children: (look: VerseLook, greekOpenerRef: MutableRefObject<WordGreek | null>, fathersMark: FathersMark | null) => ReactNode;
  /** The Greek stands beside it (the World English Bible): a word of the window's card opens its Greek. */
  greek?: boolean;
  /** The map of this Bible's verse numbers to the app's, which comes with the words (lib/bible/downloads/useShownBible.ts). */
  map: CompareMap | null;
  /**
   * The chapter has its Greek, drawn beside it or not (the World English Bible): with Interlinear off the
   * card reads its verse's as it rises (2.1, N60), and this opens every place a word stands.
   */
  onWordStudy?: (s: string, lemma?: string) => void;
  /** The Fathers on the page's chapter, where this Bible carries them (the World English Bible). */
  fathers?: FathersOnPage | null;
  /** A double click's highlight, offered back for a moment (the chapter's Undo bar). */
  onQuickHighlight?: (entry: UndoEntry) => void;
}) {
  const { t } = useTranslate();
  const router = useRouter();
  const target = map && typeof verse === "number" ? appVerseOf(map, book, pageChapter, chapter, verse) : null;
  // The app's verse, or nothing: a hook is called either way, with a place no verse has.
  const ann = useVerseAnnotation(book, target?.chapter ?? 0, target?.verse ?? 0);
  const marksKey = wordMarksKey(bible.id, book, chapter, verse);
  const [marks, setMarks] = useWordMarks(marksKey);
  const bookmarks = useBookmarks();

  // The whole verse: the app's verse's highlight, or (no verse of the app's) this one's own.
  const whole = target ? !!ann.highlighted : !!marks.whole;
  const verseColor = whole ? colorById(target ? ann.color : marks.color).id : null;
  const marked = whole || (marks.words?.length ?? 0) > 0;
  const colorNow = verseColor ?? (marks.words?.length ? colorById(marks.color).id : null);

  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [ctxAnchor, setCtxAnchor] = useState<{ x: number; y: number } | null>(null);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const [dragEnd, setDragEnd] = useState<number | null>(null);
  const [dragColor, setDragColor] = useState<string | null>(null);
  const dragStartRef = useRef<number | null>(null);
  const wordsRef = useRef<HTMLDivElement | null>(null);
  const greekOpenerRef = useRef<WordGreek | null>(null);
  // The words of the card that open their Greek: those wear the dotted line (2.1, N60).
  const [opens, setOpens] = useState<ReadonlySet<number> | null>(null);
  const [cardGreek, setCardGreek] = useState<Awaited<ReturnType<typeof loadWebGreekVerse>>>(null);
  const [word, setWord] = useState<{ at: number; index: number; rect: DOMRect; english: string } | null>(null);
  function openWindow() {
    setOpen(true);
    if (greek) return setOpens(greekOpenerRef.current?.opens() ?? null);
    if (cardGreek || !onWordStudy || typeof verse !== "number") return;
    void loadWebGreekVerse(book, chapter, verse).then((read) => {
      setCardGreek(read);
      setOpens(webWordsThatOpen(webWordsGreek(words, read?.greek)));
    });
  }
  // A word of the card tapped with no Greek drawn beside the verse: its sheet rises over the card, as the app's own verse's does.
  function openCardWord(idx: number, el: HTMLElement) {
    const at = webWordsGreek(words, cardGreek?.greek)[idx];
    if (at) setWord({ at: idx, index: at.greek, rect: el.getBoundingClientRect(), english: (el.textContent ?? "").replace(/[^\p{L}\p{N}'’-]/gu, "") });
  }
  const token = word ? cardGreek?.greek.tokens?.[word.index] : undefined;
  const clickOpenRef = useRef<number | null>(null);
  const pressTimerRef = useRef<number | null>(null);
  const pressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const touchAtRef = useRef(-Infinity);
  const touchStartRef = useRef<{ at: number; scrollY: number; lastScrollAt: number } | null>(null);
  const lastTapRef = useRef<TapAt | null>(null);
  // The hold opened the window: the finger's lift is the hold's, not a tap on the window's backdrop.
  const heldRef = useRef(false);

  useEffect(() => watchPageScroll(), []);
  useEffect(
    () => () => {
      if (clickOpenRef.current !== null) window.clearTimeout(clickOpenRef.current);
      if (pressTimerRef.current !== null) window.clearTimeout(pressTimerRef.current);
    },
    [],
  );

  const reference = verse === "" ? `${bookName} ${chapter}` : `${bookName} ${chapter}:${verse}`;
  // The Fathers on the app's verse this one stands for, through the same map
  // as its highlight and note: marked, and opened, as the app's verse is.
  const fathersAt = fathers ? fathersVerseOf(target, pageChapter, fathers.verses) : null;
  const fathersMark: FathersMark | null =
    fathers && fathersAt !== null ? { verse: fathersAt, rail: fathers.rail, dir: textDir(bible.textLang), open: () => fathers.open(fathersAt, reference) } : null;
  const link = shareLink(target ? `/bible/${book}/${target.chapter}#v${target.verse}` : `/bible/${book}/${pageChapter}`);

  async function copy(text: string) {
    if (!(await copyText(text))) return;
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }
  const copyQuote = () => copy(`"${words}", ${reference} (${bible.shortLabel})`);

  // The whole verse in a colour: an unmarked verse is highlighted in it; a marked one changes colour, its words with it.
  function applyColor(id: string) {
    if (marked) {
      if (whole) {
        if (target) ann.setColor(id);
        else setMarks({ ...readWordMarks(marksKey), color: id });
      }
      if (marks.words?.length) setMarks({ ...readWordMarks(marksKey), color: id });
    } else if (target) {
      keepText(verseKey(book, target.chapter, target.verse), words);
      ann.setHighlight(id);
    } else setMarks({ ...marks, whole: true, color: id });
    rememberHighlightColor(id);
  }
  // Every highlight on the verse, its words' too. A note stays.
  function removeHighlight() {
    if (target) ann.clearHighlight();
    setMarks({});
  }
  // The whole verse on or off, its words left as they are (as the app's verse toggles it).
  function toggleWhole() {
    if (whole) {
      if (target) ann.toggleHighlight();
      else setMarks({ ...readWordMarks(marksKey), whole: undefined });
      return;
    }
    const id = colorNow ?? lastHighlightColor();
    if (target) {
      keepText(verseKey(book, target.chapter, target.verse), words);
      ann.setHighlight(id);
    } else setMarks({ ...readWordMarks(marksKey), whole: true, color: id });
    rememberHighlightColor(id);
  }
  // A double click or a double tap: the whole verse in the colour used last, or off; offered back with Undo.
  function quickHighlight() {
    const before = target ? readVerseAnnotation(book, target.chapter, target.verse) : null;
    const marksBefore = readWordMarks(marksKey);
    const removing = whole;
    toggleWhole();
    softTick();
    onQuickHighlight?.({
      label: t(removing ? "bible.highlightRemoved" : "bible.highlightAdded"),
      restore: () => {
        if (target && before) writeVerseAnnotation(book, target.chapter, target.verse, before);
        setMarks(marksBefore);
      },
    });
  }

  // A press drawn across the words marks them, in the verse's colour or the one used last.
  function startDrag(idx: number) {
    setDragStart(idx);
    setDragEnd(idx);
    setDragColor(colorNow ?? lastHighlightColor());
    dragStartRef.current = idx;
  }
  useEffect(() => {
    if (dragStart === null) return;
    function onUp() {
      const start = dragStartRef.current;
      const end = dragEnd ?? start;
      if (start !== null && end !== null) setMarks(toggleWordRange(readWordMarks(marksKey), start, end, dragColor ?? lastHighlightColor()));
      setDragStart(null);
      setDragEnd(null);
      setDragColor(null);
      dragStartRef.current = null;
    }
    function onMove(e: MouseEvent) {
      const idx = wordIndexFromElement(document.elementFromPoint(e.clientX, e.clientY));
      if (idx !== null) setDragEnd(idx);
    }
    window.addEventListener("mouseup", onUp);
    window.addEventListener("mousemove", onMove);
    return () => {
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("mousemove", onMove);
    };
  }, [dragStart, dragEnd, dragColor, marksKey, setMarks]);

  function onMouseDown(e: React.MouseEvent) {
    if (e.button !== 0) return;
    if (gestureTime() - touchAtRef.current < TOUCH_ECHO_MS) return;
    if ((e.target as Element).closest("button, a")) return;
    const idx = wordIndexFromElement(e.target as Element);
    e.preventDefault(); // no text selection: a press across the words marks them
    const from = { x: e.clientX, y: e.clientY };
    let dragged = false;
    const onMove = (m: MouseEvent) => {
      if (dragged || idx === null) return;
      const there = wordIndexFromElement(document.elementFromPoint(m.clientX, m.clientY));
      if (Math.hypot(m.clientX - from.x, m.clientY - from.y) > MOUSE_DRAG_PX || (there !== null && there !== idx)) {
        dragged = true;
        startDrag(idx);
        if (there !== null) setDragEnd(there);
      }
    };
    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      if (dragged) return;
      if (clickOpenRef.current !== null) window.clearTimeout(clickOpenRef.current);
      clickOpenRef.current = window.setTimeout(() => {
        clickOpenRef.current = null;
        openWindow();
      }, CLICK_OPEN_MS);
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }
  function onDoubleClick(e: React.MouseEvent) {
    if ((e.target as Element).closest("button, a")) return;
    if (gestureTime() - touchAtRef.current < TOUCH_ECHO_MS) return;
    if (clickOpenRef.current !== null) {
      window.clearTimeout(clickOpenRef.current);
      clickOpenRef.current = null;
    }
    quickHighlight();
  }
  function onContextMenu(e: React.MouseEvent) {
    const pointerType = (e.nativeEvent as Partial<PointerEvent>).pointerType;
    if (isTouchContextMenu(typeof pointerType === "string" && pointerType ? pointerType : undefined, gestureTime() - touchAtRef.current)) {
      e.preventDefault();
      return;
    }
    const sel = window.getSelection();
    if (sel && !sel.isCollapsed) return;
    e.preventDefault();
    setCtxAnchor({ x: e.clientX, y: e.clientY });
  }

  function cancelPress() {
    if (pressTimerRef.current !== null) window.clearTimeout(pressTimerRef.current);
    pressTimerRef.current = null;
    pressOriginRef.current = null;
  }
  function onTouchStart(e: React.TouchEvent) {
    touchAtRef.current = gestureTime();
    touchStartRef.current = { at: touchAtRef.current, scrollY: window.scrollY, lastScrollAt: lastPageScrollAt() };
    const p = e.touches[0];
    if (!p) return;
    pressOriginRef.current = { x: p.clientX, y: p.clientY };
    if (pressTimerRef.current !== null) window.clearTimeout(pressTimerRef.current);
    pressTimerRef.current = window.setTimeout(() => {
      pressTimerRef.current = null;
      heldRef.current = true;
      openWindow();
      try {
        navigator.vibrate?.(15);
      } catch {
        /* no-op */
      }
    }, LONG_PRESS_MS);
  }
  function onTouchMove(e: React.TouchEvent) {
    const p = e.touches[0];
    const origin = pressOriginRef.current;
    if (!p || !origin) return;
    if (Math.abs(p.clientY - origin.y) > SCROLL_SLOP_PX || Math.abs(p.clientX - origin.x) > SCROLL_SLOP_PX * 2) cancelPress();
  }
  function onTouchEnd(e?: React.TouchEvent) {
    const quick = pressOriginRef.current !== null && pressTimerRef.current !== null;
    const start = touchStartRef.current;
    touchStartRef.current = null;
    touchAtRef.current = gestureTime();
    cancelPress();
    // A browser makes the lift a click on what is under it, the window's backdrop: not after a hold.
    if (heldRef.current) {
      heldRef.current = false;
      e?.preventDefault();
      lastTapRef.current = null;
      return;
    }
    const p = e?.changedTouches[0];
    const tapped =
      !!p &&
      !!start &&
      isTap({
        quick,
        startedAt: start.at,
        lastScrollAt: start.lastScrollAt,
        startScrollY: start.scrollY,
        endScrollY: window.scrollY,
        onControl: !!(e?.target as Element | null)?.closest("button, a"),
      });
    if (!tapped || !p) {
      lastTapRef.current = null;
      return;
    }
    const here: TapAt = { t: gestureTime(), x: p.clientX, y: p.clientY };
    if (isSecondTap(lastTapRef.current, here)) {
      lastTapRef.current = null;
      e?.preventDefault();
      quickHighlight();
      return;
    }
    // A lone tap: nothing, at once.
    lastTapRef.current = here;
  }

  // The words marked, with a drag's range shown as it is drawn (marked where it adds, unmarked where it takes away).
  const base = new Set(marks.words ?? []);
  let shown: Set<number> = base;
  if (dragStart !== null && dragEnd !== null) {
    const lo = Math.min(dragStart, dragEnd);
    const hi = Math.max(dragStart, dragEnd);
    let all = true;
    for (let i = lo; i <= hi; i++) if (!base.has(i)) all = false;
    shown = new Set<number>();
    for (const i of base) if (all ? i < lo || i > hi : true) shown.add(i);
    if (!all) for (let i = lo; i <= hi; i++) shown.add(i);
  }
  const look: VerseLook = { verseColor, words: shown, wordColor: dragColor ?? (marks.words?.length ? colorById(marks.color).id : null) };

  const locator = target ? { kind: "bible-verse" as const, book, chapter: target.chapter, verse: target.verse } : null;
  const saved = locator ? bookmarks.isBookmarked(locator) : false;
  function toggleBookmark() {
    if (!locator) return;
    // The words the reader saw, kept for Saved, as the app's own verse keeps its own.
    if (!saved) keepText(verseKey(book, locator.chapter, locator.verse), words);
    bookmarks.toggle({ ...locator, bookName, label: `${bookName} ${locator.chapter}:${locator.verse}` });
  }
  const openNote = target
    ? () => {
        setOpen(false);
        openVerseNote(router, { book, chapter: target.chapter, verse: target.verse, label: reference, note: ann.note });
      }
    : undefined;
  const study: StudyRow[] = [];
  if (locator) study.push({ key: "bookmark", label: saved ? t("study.saved.removeBookmark") : t("bible.bookmarkVerse"), onSelect: toggleBookmark });
  study.push({ key: "quote", label: t("bible.copyAsQuote"), onSelect: () => void copyQuote() });
  if (fathersMark && fathersCanOpen(fathersMark.rail)) {
    study.push({
      key: "commentary",
      label: t("bible.openCommentary"),
      onSelect: () => {
        setOpen(false);
        openFathers(fathersMark.verse, fathersMark.open);
      },
    });
  }

  // The verse's menu: VerseRow's, less the cross references, which belong to the app's own page (the
  // Fathers are carried across where this Bible has them).
  function menuGroups(): ContextMenuGroup[] {
    const groups: ContextMenuGroup[] = [
      [
        { label: copied ? t("common.copied") : t("bible.copyVerse"), onClick: () => void copy(words) },
        { label: t("bible.copyAsQuote"), onClick: () => void copyQuote() },
        { label: t("bible.copyReference"), onClick: () => void copy(reference) },
        { label: t("today.verse.copyLink"), onClick: () => void copy(link) },
      ],
      [
        { label: whole ? t("bible.removeHighlight") : t("bible.highlightVerse"), onClick: toggleWhole, destructive: whole },
        ...(openNote ? [{ label: ann.note ? t("bible.editNote") : t("bible.addNote"), onClick: openNote }] : []),
      ],
      HIGHLIGHT_COLORS.map((c) => ({
        label: highlightLabelNow(c.id, t),
        onClick: () => applyColor(c.id),
        lead: <span aria-hidden data-hl-color={c.id} style={highlightVars(c.id) as React.CSSProperties} className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--hl-swatch)]" />,
        checked: marked && colorNow === c.id,
      })),
    ];
    if (locator) groups.push([{ label: saved ? t("study.saved.removeBookmark") : t("bible.bookmarkVerse"), onClick: toggleBookmark, destructive: saved }]);
    if (fathersMark && fathersCanOpen(fathersMark.rail)) {
      groups.push([{ label: t("bible.openCommentary"), onClick: () => openFathers(fathersMark.verse, fathersMark.open) }]);
    }
    return groups;
  }

  return (
    <>
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions, jsx-a11y/click-events-have-key-events -- the verse's words: its window opens by keyboard from the chapter's own tools */}
      <div
        ref={wordsRef}
        data-downloaded-verse=""
        data-own-press=""
        // As VerseRow's: with a click of its own, a finger on a word stays the word's (2.1).
        onClick={answersPress}
        style={{ touchAction: "pan-y", WebkitTapHighlightColor: "transparent" }}
        className="cursor-pointer select-none"
        onMouseDown={onMouseDown}
        onDoubleClick={onDoubleClick}
        onContextMenu={onContextMenu}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => onTouchEnd()}
      >
        {children(look, greekOpenerRef, fathersMark)}
      </div>
      {open ? (
        <VerseFocus
          reference={reference}
          verseText={words}
          textLang={bible.textLang}
          edition={bible.shortLabel}
          link={link}
          anchor={wordsRef}
          highlight={{ color: verseColor, onPick: applyColor, onRemove: removeHighlight }}
          copied={copied}
          onCopy={() => void copy(`${words}\n${reference} (${bible.shortLabel})`)}
          onNote={openNote}
          onWord={
            greek
              ? (idx) => {
                  // A word with no Greek leaves the card as it is: it used to shut it and open nothing.
                  if (!opens?.has(idx)) return;
                  setOpen(false);
                  greekOpenerRef.current?.open(idx);
                }
              : opens?.size
                ? openCardWord
                : undefined
          }
          opens={opens}
          lit={word?.at ?? null}
          study={study}
          onClose={() => setOpen(false)}
        />
      ) : null}
      {word && token ? (
        <WordPopover
          token={token}
          entry={token.s ? (cardGreek?.strongs[token.s] ?? null) : null}
          plain={plainMeaning(cardGreek?.strongs[token.s ?? ""], token.s, `${book} ${chapter}:${verse}`, words)}
          anchorRect={word.rect}
          english={word.english}
          onClose={() => setWord(null)}
          onWordStudy={
            token.s && onWordStudy
              ? () => {
                  setWord(null);
                  onWordStudy(token.s!, cardGreek?.strongs[token.s!]?.l);
                }
              : undefined
          }
        />
      ) : null}
      {ctxAnchor ? <VerseContextMenu x={ctxAnchor.x} y={ctxAnchor.y} onClose={() => setCtxAnchor(null)} groups={menuGroups()} /> : null}
    </>
  );
}

/**
 * A downloaded verse's words as the app's verse draws them: each word its own
 * (data-word-idx, so a press drawn across them marks them), the words marked
 * tinted and joined, the whole verse's highlight under them all.
 */
export function MarkedWords({ label, words, look, mark = null }: { label: number | string; words: string; look: VerseLook; mark?: FathersMark | null }) {
  const list = words.trim().split(/\s+/);
  const tint = look.wordColor ? { ...(highlightVars(look.wordColor) as React.CSSProperties), backgroundColor: "var(--hl-word)" } : undefined;
  const inner = list.map((w, i) => {
    const me = look.words.has(i);
    const prev = i > 0 && look.words.has(i - 1);
    const next = i < list.length - 1 && look.words.has(i + 1);
    return (
      <Fragment key={i}>
        <span
          data-word-idx={i}
          data-hl-color={me && look.wordColor ? look.wordColor : undefined}
          className={cn("transition-colors", me && !prev && "rounded-l-[3px] pl-[1px] -ml-[1px]", me && !next && "rounded-r-[3px] pr-[1px] -mr-[1px]")}
          style={me ? tint : undefined}
        >
          {w}
        </span>
        {i < list.length - 1 ? (
          <span data-hl-color={me && next && look.wordColor ? look.wordColor : undefined} style={me && next ? tint : undefined}>
            {" "}
          </span>
        ) : null}
      </Fragment>
    );
  });
  return (
    <p data-verse-words="" className="indent-0 min-w-0">
      <VerseLabel label={label} mark={mark} />
      {look.verseColor ? (
        <span data-hl-color={look.verseColor} style={highlightVars(look.verseColor)} className="box-decoration-clone rounded-[6px] bg-[var(--hl-verse)]">
          {inner}
        </span>
      ) : (
        inner
      )}
    </p>
  );
}

/**
 * The commentary mark's dot is the same red on every palette (his pick, "keep
 * red", 2026-11-09), as on the app's verse (components/bible/VerseRow.tsx).
 */
const KEEP_RED = {
  // What Focus takes away (./focus.css).
  "data-fathers-dot": "",
  "data-mock-allow": "palette",
  "data-mock-why": "the commentary mark stays red on every palette: his pick, keep red (2026-11-09, the photo page's 11)",
} as const;

/**
 * A downloaded verse's number. Where the Fathers comment on the app's verse it
 * stands for, it is marked as the app's verse is (components/bible/VerseRow.tsx):
 * red, with its dot; on the website's wide screen a link to the rail beside the
 * text, on a phone and on a tablet in the apps a button that opens the sheet,
 * its touch square beside the mark (hit-44-lead). Where the rail is not beside
 * the page, a computer shows the plain number: there is nowhere for it to lead.
 */
export function VerseLabel({ label, mark = null }: { label: number | string; mark?: FathersMark | null }) {
  const { t, locale } = useTranslate();
  if (label === "") return null;
  const plain = "me-1.5 align-super font-sans text-eyebrow font-medium tracking-[0.05em] text-quiet";
  if (!mark) return <sup className={plain}>{label}</sup>;
  const named = t("bible.openCommentaryOnVerse", { verse: String(label) });
  const face = (hover: boolean) => (
    <span dir="ltr" className="inline-flex items-baseline">
      <sup className={cn("font-sans text-eyebrow font-semibold tracking-[0.05em]", hover && "group-hover/cmt:underline underline-offset-2")}>{label}</sup>
      <span
        aria-hidden
        className={cn("ms-[2px] inline-block h-[5px] w-[5px] rounded-full bg-old-red/75", hover && "group-hover/cmt:bg-old-red transition-colors")}
        {...KEEP_RED}
      />
    </span>
  );
  return (
    <span className="inline-flex items-baseline me-1.5 align-super" data-fathers-mark={mark.verse}>
      {mark.rail ? (
        <a
          href={`#${railAnchor(mark.verse)}`}
          className="hidden lg:inline-flex native-md-hidden group/cmt items-baseline text-comment hover:text-comment-hover transition-colors"
          lang={locale}
          dir={textDir(locale)}
          aria-label={named}
          title={t("bible.openCommentary")}
        >
          {face(true)}
        </a>
      ) : (
        <sup className="hidden lg:inline native-md-hidden font-sans text-eyebrow font-medium tracking-[0.05em] text-quiet">{label}</sup>
      )}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          mark.open();
        }}
        className={cn("lg:hidden native-md-inline-flex group/cmt inline-flex items-baseline text-comment active:text-comment-hover transition-colors touch-manipulation hit-44 hit-44-lead", mark.dir === "rtl" ? "hit-44-rtl" : "hit-44-ltr")}
        lang={locale}
        dir={textDir(locale)}
        aria-label={named}
      >
        {face(false)}
      </button>
    </span>
  );
}
