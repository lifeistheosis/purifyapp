"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";

import { hashFor } from "@/lib/nav/addressOpening";
import { onPartStep, stepTo, steppedThrough } from "@/lib/nav/partStep";
import { arrivalPlace, clearPosition, loadPosition, placeOfHash, savePosition, type WorkPlace } from "@/lib/reader/position";
import { addressOf } from "@/lib/reading/chapterLines";
import { keepWordsOnPage } from "@/lib/reading/lastWords";
import { recordProgress } from "@/lib/reading/progress";
import { takeQuoteLanding } from "@/lib/reading/quoteFocus";
import { turnLeaf } from "@/lib/reading/turnLeaf";
import type { SectionHead } from "@/lib/saints/parts";
import { PLACE_ROWS, elementOfPlace, paragraphAtReadingPlace, shareOfSection } from "@/lib/saints/paragraphInView";
import { addressNow } from "@/lib/saints/restoredPlaces";
import { sectionNow } from "@/lib/saints/workNow";
import { arrive, awaitArrival, isMovingInPage, movePage, movePageUntil } from "@/lib/ui/inPageMove";
import { inputSince, watchInput } from "@/lib/ui/lastInput";
import { returnToPart, type Row } from "@/lib/ui/returnPlace";
import { answersReturn, arrived, untilSettled } from "@/lib/ui/routeMotion";
import { watchOwnScroll } from "@/lib/ui/ownScroll";
import { showControls } from "@/lib/ui/scrollAway";
import { KEPT_AT, LIT_AT, beyondGlide, goToReadingPlace, placeIn, visibleBand } from "@/lib/ui/readingPlace";

/**
 * Which chapter of a long text is on the page, where a return lands, and the
 * place kept as the reader reads (1.8, round 6, the owner's pick A of r3-29
 * and his note 79). Shared by a Father's work (components/saints/
 * WritingReader.tsx) and a council's document (components/councils/
 * CouncilReader.tsx), which read one chapter at a time as the Bible does.
 *
 * Which chapter: the address's (#sN, #p-N-I, #at-1.1.1), else the kept place
 * (lib/reader/position.ts), else the first. It is an external store, so the
 * server's answer (the first chapter) and the device's need no effect
 * between them. An address naming a place wins and is remembered, so an
 * address that names something else (#source) leaves the chapter where it
 * is; with none, the chapter the text opened on, read once as it opens.
 */

/** An address that names a place in a text: a chapter, a paragraph, a place by the edition's numbers. */
export const PLACE_HASH = /^#(?:s\d+|p-\d+-\d+|at-\d+(?:\.\d+)*)$/;

const lastAddress = new Map<string, string>();
const opening = new Map<string, string>();

/**
 * The place asked for, read from the address of the page at `pathname`
 * (lib/nav/addressOpening.ts): while the page is rendered before the router
 * has written its address, the address the tap opened, never the address of
 * the page being left. Exported for its test.
 */
export function targetNow(owner: string, slug: string, pathname: string): string {
  const key = `${owner}/${slug}`;
  // An old link to a paragraph that stands on another number now opens it there (lib/saints/restoredPlaces.ts).
  const hash = addressNow(key, hashFor(pathname));
  if (PLACE_HASH.test(hash)) {
    lastAddress.set(key, hash);
    return hash;
  }
  const last = lastAddress.get(key);
  if (hash && last) return last;
  if (!opening.has(key)) {
    const pos = loadPosition(owner, slug);
    opening.set(key, pos ? `kept:${pos.sectionN}:${pos.paragraph}` : "first");
  }
  return opening.get(key)!;
}

/** The place the page is asked for: an address ("#s12"), the kept place ("kept:12:3"), or "first". */
export function useChapterTarget(owner: string, slug: string): string {
  const pathname = usePathname() ?? "";
  const steps = useCallback((cb: () => void) => onPartStep(pathname, cb), [pathname]);
  const target = useSyncExternalStore(steps, () => targetNow(owner, slug, pathname), () => "first");
  const key = `${owner}/${slug}`;
  // The text opened on, read afresh the next time it opens.
  useEffect(
    () => () => {
      lastAddress.delete(key);
      opening.delete(key);
    },
    [key],
  );
  return target;
}

/**
 * The chapter a target names, as far as it can be said before the text is
 * read: its number; the book's first for a book opened at its beginning; and
 * for a place by the edition's numbers (#at-1.1.1), which only the text can
 * turn into a chapter, the address itself.
 */
export function chapterNamed(target: string, first: number): string {
  if (target === "first") return String(first);
  const kept = /^kept:(\d+):\d+$/.exec(target);
  if (kept) return kept[1];
  const place = placeOfHash(target);
  return place ? String(place.sectionN) : target;
}

/**
 * Whether the text is asked for at its beginning: no address names a place in it, and none is kept past its first words.
 * There a book opens at its own page (components/reading/BookFront.tsx).
 */
export function atBeginning(target: string, first: number): boolean {
  return target === "first" || target === `kept:${first}:0`;
}

/** What stands over the chapter: the book's own page, its small cover, or nothing. */
export type Opening = "front" | "place" | null;

const openedOn = new Map<string, string>();

/** Exported for its test. */
export function openingNow(owner: string, slug: string, first: number, pathname: string): Opening {
  const key = `${owner}/${slug}`;
  const target = targetNow(owner, slug, pathname);
  if (!openedOn.has(key)) openedOn.set(key, target);
  if (atBeginning(target, first)) return "front";
  const opened = openedOn.get(key)!;
  return !atBeginning(opened, first) && chapterNamed(opened, first) === chapterNamed(target, first) ? "place" : null;
}

/**
 * What the book opened on, and so what stands over the words (1.9's cover; N24's own page):
 *
 *   front  opened at its beginning: the book's own page, and the text under it. A step back to it finds it there.
 *   place  opened where the reader left off, or by a link to a chapter: its cover, small, over that chapter, so the
 *          picture tapped on a shelf has somewhere to travel. True again whenever that chapter is the one on the page.
 *   null   any other chapter, which opens as a chapter does.
 *
 * It reads the address and the kept place, never the text: in the apps the text arrives after the page
 * (components/saints/LazyWritingReader.tsx), and the picture has to be there before it. `first` is the number of the
 * book's first chapter, which the page knows.
 */
export function useOpening(owner: string, slug: string, first: number): Opening {
  const pathname = usePathname() ?? "";
  const steps = useCallback((cb: () => void) => onPartStep(pathname, cb), [pathname]);
  const stands = useSyncExternalStore<Opening>(
    steps,
    () => openingNow(owner, slug, first, pathname),
    () => "front",
  );
  const key = `${owner}/${slug}`;
  // Read afresh the next time the book opens. The place it opened on goes too: this is on the page before the text, and a
  // reader who leaves before the text has come would otherwise leave it behind for the next visit.
  useEffect(
    () => () => {
      openedOn.delete(key);
      lastAddress.delete(key);
      opening.delete(key);
    },
    [key],
  );
  // A chapter asked for before the text has come (the apps): its outline is what the step arrives at, at its top; and Back
  // from there, the book's own page where the reader left it.
  const was = useRef(stands);
  useLayoutEffect(() => {
    const turned = was.current !== stands;
    was.current = stands;
    if (!turned || document.querySelector("[data-work-reader]")) return;
    if (!steppedThrough() || !returnToPart()) window.scrollTo({ top: 0, behavior: "instant" });
    arrive(CHAPTER_ARRIVED);
  }, [stands]);
  return stands;
}

/**
 * The chapter a target opens, and the paragraph it lands on (null: the
 * chapter's top). `findAt` answers a place by the edition's numbers.
 */
export function chapterOf(
  target: string,
  sections: readonly { n: number }[],
  findAt?: (at: string) => { n: number; i: number } | null,
): { n: number; paragraph: number | null } {
  const has = (n: number) => sections.some((s) => s.n === n);
  const first = sections[0]?.n ?? 1;
  const kept = /^kept:(\d+):(\d+)$/.exec(target);
  if (kept) return has(Number(kept[1])) ? { n: Number(kept[1]), paragraph: Number(kept[2]) } : { n: first, paragraph: null };
  const at = /^#at-(\d+(?:\.\d+)*)$/.exec(target);
  if (at) {
    const found = findAt?.(at[1]) ?? null;
    return found ? { n: found.n, paragraph: found.i } : { n: first, paragraph: null };
  }
  const place = placeOfHash(target);
  if (place && has(place.sectionN)) return { n: place.sectionN, paragraph: place.paragraph };
  return { n: first, paragraph: null };
}

/** A step to another chapter is awaited by this key, until its landing stands it at its top (useLanding). */
export const CHAPTER_ARRIVED = "work-chapter";

/** Another chapter of the book on the screen: part `n` of it, or the chapter that begins at paragraph `i` of that part. */
export type GoToChapter = (n: number, i?: number, across?: boolean) => void;

/**
 * Another chapter, by its address: the leaf turns, and the way back returns (N24; lib/reading/turnLeaf.ts). On to what
 * follows and back to what came before, as a book's leaf does: Start reading, the pill's arrows, the way on at a
 * chapter's end and a computer's pager all take this one step. From the contents, a sheet over the page, the two
 * cross-fade (`across`): the leaf is under the sheet, and turns for no one.
 *
 * The screen as it stood is held until the chapter stands at its top (useLanding says so), or a chapter inside a part at its
 * place. Until 1.9 it was a cut: the chapter changed at once, its words came a fifth of a second later, and its landing
 * scrolled it to its top a frame after it was drawn, so a council's "Next: Canon I" jumped 270px over a blank (Updates 18's
 * walk).
 */
export function useGoToChapter(): GoToChapter {
  return useCallback((n, i, across = false) => {
    const hash = addressOf(n, i);
    // The chapter on the screen: nothing to turn (a hash set again changes nothing).
    if (window.location.hash === hash) return;
    const step = () => stepTo(hash, rowSeen);
    const ready = awaitArrival(CHAPTER_ARRIVED);
    if (across) movePageUntil(step, ready);
    else turnLeaf(n < (sectionNow() ?? n) ? "back" : "on", step, ready);
  }, []);
}

/** What the reader is at, as the way back finds it again (lib/ui/returnPlace.ts): the paragraph over the reading line. */
function rowSeen(): Row | null {
  const place = paragraphAtReadingPlace();
  const el = place && elementOfPlace(place);
  return el ? { selector: `[data-place="${place.sectionN}:${place.paragraph}"]`, top: el.getBoundingClientRect().top } : null;
}

/** How long after a step back the page stands where it is going to: what is seen then is the reader's place. */
const BACK_MS = 700;

/** The room over a chapter's name that stands inside a part, under what floats at the top. */
const OVER_A_CHAPTER = 20;

/**
 * A chapter inside a part is brought to the top of what is seen, with the name the edition sets over it, as a chapter of its
 * own begins: one asked for from the contents (`chapter`), or one an address names. Any other place, to the reader's line.
 */
function bringTo(el: HTMLElement, { smooth, chapter = false }: { smooth: boolean; chapter?: boolean }): void {
  const opens = el.closest<HTMLElement>("[data-division]") ?? (chapter ? el : null);
  if (!opens) {
    goToReadingPlace(el, { smooth });
    return;
  }
  const band = visibleBand();
  // The round buttons over the page count though they have stepped away: under the contents they have, and are back at once.
  const plates = document.querySelector<HTMLElement>("[data-plates]");
  const top = Math.max(band.top, plates ? plates.offsetTop + plates.offsetHeight : 0);
  goToReadingPlace(opens, { smooth, align: "top", band, into: placeIn(band, LIT_AT) - top - OVER_A_CHAPTER });
  showControls();
}

/**
 * As a chapter opens, the place is kept as the Bible keeps its verse (note
 * 68; arrivalPlace): the paragraph an address lands on, or the reader's own
 * paragraph when the address names the chapter they are in, or the
 * chapter's top. A paragraph past the first is stood at the reading place
 * and the rest of the chapter steps back for two seconds (globals.css,
 * data-place-focus), smooth on the motion switch, or cross-faded into place
 * when it is more than two screens down (beyondGlide); a chapter's top is the
 * top of the page. A reader who has already started on their own is left where
 * they are (lib/ui/lastInput.ts): in the apps the text lands a moment after
 * the page opens. A landing that moves the page waits until the page has
 * arrived (1.9): the book opens on its cover, and then goes to the place.
 *
 * A step back is no landing (2.1). The reader comes back to what they left, a
 * canon in the contents or the foot of the chapter before, where it stood
 * under their finger (lib/nav/partStep.ts, lib/ui/returnPlace.ts), and what
 * they see there is the place that is kept. Until then Back from a second
 * chapter stood at the top of the first.
 */
export function useLanding(
  owner: string,
  slug: string,
  target: string,
  at: { n: number; paragraph: number | null },
  openedAt?: number,
): void {
  // A step to a chapter's top lands in the frame the chapter is drawn in,
  // before the screen is drawn, and says so: the step is pictured
  // (useGoToChapter), and the picture of the screen as it stood is held until
  // then. Its words are in the picture already, so their own entrance
  // (page-open-after, a fifth of a second late) is set at its end: on top of
  // the move it would bring them in twice, over a blank. The first landing,
  // as the work opens, is the effect's below.
  const landed = useRef<string | null>(null);
  /** The target a step brought in, under its picture: nothing in it has to be pointed at after. */
  const stepped = useRef<string | null>(null);
  /** The target a step back brought in: the reader is where they were, and is not landed. */
  const cameBack = useRef<string | null>(null);
  useLayoutEffect(() => {
    const was = landed.current;
    landed.current = target;
    stepped.current = isMovingInPage() ? target : null;
    const back = was !== null && was !== target && steppedThrough();
    cameBack.current = back ? target : null;
    if (was === null || was === target) return;
    if (back) {
      returnToPart();
      // The chapter comes back as it was, whole: its words do not come in a second time.
      for (const words of document.querySelectorAll(".page-open-after")) for (const a of words.getAnimations()) a.finish();
      // And the app's own Back may let go of the picture it holds (lib/ui/routeMotion.ts, returnBy).
      arrived();
    } else if (PLACE_HASH.test(target)) {
      const saved = loadPosition(owner, slug);
      const place = arrivalPlace(saved ? { sectionN: saved.sectionN, paragraph: saved.paragraph } : null, { sectionN: at.n, paragraph: target.startsWith("#s") ? null : at.paragraph });
      const top = !place || place.paragraph <= 0;
      if (top) window.scrollTo({ top: 0, behavior: "instant" });
      if (isMovingInPage()) {
        // A chapter inside a part stands at its place in the picture that arrives, and nothing glides to it after.
        const el = top ? null : elementOfPlace(place);
        if (el) bringTo(el, { smooth: false, chapter: true });
        for (const words of document.querySelectorAll(".page-open-after")) for (const a of words.getAnimations()) a.finish();
      }
    }
    arrive(CHAPTER_ARRIVED);
    // Only a new address lands; the reader's own reading never does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, owner, slug]);

  // Back inside the book is pictured as Back anywhere is: the picture of the chapter being left is held until the one behind it
  // is drawn, which the layout effect above says.
  useEffect(() => answersReturn(), []);

  // When the text opened: once for a text, and not anew at each step in it. A step back brings the browser's own place
  // with it, and a reader who has touched the page is left there; asked anew, nobody had touched it since, and Back from
  // the next chapter stood at the top (a council's document, and a Father's work on the website; 2026-12-28).
  const since = useRef<{ text: string; at: number } | null>(null);
  useEffect(() => {
    if (cameBack.current === target) {
      const seen = setTimeout(() => {
        const place = overTheText() ? null : paragraphAtReadingPlace();
        if (place && !place.past) savePosition(owner, slug, place.sectionN, place.paragraph);
      }, BACK_MS);
      return () => clearTimeout(seen);
    }
    const text = `${owner}/${slug}`;
    if (since.current?.text !== text) since.current = { text, at: openedAt ?? performance.now() };
    const opened = since.current.at;
    watchInput();
    const saved = loadPosition(owner, slug);
    const savedPlace: WorkPlace | null = saved ? { sectionN: saved.sectionN, paragraph: saved.paragraph } : null;
    const byAddress = PLACE_HASH.test(target);
    const place: WorkPlace = target.startsWith("#s")
      ? arrivalPlace(savedPlace, { sectionN: at.n, paragraph: null })!
      : { sectionN: at.n, paragraph: at.paragraph ?? 0 };
    // An address is kept at once: the glide to it is not the reader's scroll.
    if (byAddress) savePosition(owner, slug, place.sectionN, place.paragraph);
    let timer: ReturnType<typeof setTimeout> | null = null;
    let wait: ReturnType<typeof setTimeout> | null = null;
    let frame = 0;
    let gone = false;
    const land = () => {
      wait = null;
      frame = requestAnimationFrame(() => {
        if (!byAddress && inputSince(opened)) return;
        const el = place.paragraph > 0 ? elementOfPlace(place) : null;
        if (!el || el.id === `s${place.sectionN}`) {
          // A page opened to light a quotation is brought to the words as it is drawn (components/reading/QuoteFocus.tsx); a step to the top after would be a second landing.
          if (takeQuoteLanding(window.location.pathname)) return;
          window.scrollTo({ top: 0, behavior: "instant" });
          return;
        }
        const focus = () => {
          // A chapter chosen from the contents, or the edition's heading over one: it stands at the top, and nothing round it steps back.
          if (gone || el.dataset.division === "heading" || stepped.current === target) return;
          const root = document.documentElement;
          el.setAttribute("data-focus", "true");
          root.setAttribute("data-place-focus", "");
          timer = setTimeout(() => {
            el.removeAttribute("data-focus");
            root.removeAttribute("data-place-focus");
          }, 2000);
        };
        // A place more than two screens down is not glided to: no raster keeps
        // up, and the screen stood empty mid-glide (Morals on Job, Book 5,
        // paragraph 131: 265 to 415ms). The page cross-fades into it as a
        // pager's Next does (lib/ui/readingPlace.ts, beyondGlide).
        if (beyondGlide(el)) {
          movePage(() => {
            bringTo(el, { smooth: false });
            focus();
          });
          return;
        }
        bringTo(el, { smooth: true });
        focus();
      });
    };
    // A landing that moves the page waits for the page to have arrived (1.9,
    // lib/ui/routeMotion.ts, untilSettled): the book opens on its cover, which
    // a tile's picture is still travelling to, and then goes down to the
    // reader's paragraph. A chapter's top moves nothing and does not wait; nor
    // does a page that was not pictured arriving (motion off, a chapter
    // turned inside the book).
    const settle = place.paragraph > 0 ? untilSettled() : 0;
    if (settle > 0) wait = setTimeout(land, settle);
    else land();
    return () => {
      gone = true;
      if (wait) clearTimeout(wait);
      cancelAnimationFrame(frame);
      if (timer) clearTimeout(timer);
      document.documentElement.removeAttribute("data-place-focus");
    };
    // Only a new address or a new chapter lands; the reader's own reading never does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, owner, slug]);
}

/** Still on the book's own page, over the text: a look down its contents has read none of it, and keeps no place. */
function overTheText(): boolean {
  if (!document.querySelector("[data-book-front]")) return false;
  const words = document.querySelector<HTMLElement>(PLACE_ROWS);
  return !words || words.getBoundingClientRect().top > placeIn(visibleBand(), KEPT_AT);
}

/** How long the page stands still before the words at the reading line are kept for the Library's open book. */
const WORDS_MS = 400;

/**
 * Keep the place as the reader reads: the paragraph over the reading line,
 * written only for the reader's own scroll (a finger and its fling, a wheel,
 * a key, the scroll bar), at most once each 750ms, and the last one never
 * lost (it lands on a timer, as the page is hidden, or as the text goes).
 * Read past the end of the text's last paragraph and the place is let go, so
 * the next visit starts at the beginning. A Father's work writes the reading
 * room's progress with it (lib/reading/progress.ts), under `progressKey`.
 */
export function useKeepPlace(
  owner: string,
  slug: string,
  sections: readonly { n: number }[],
  progressKey: string | null,
  /** The chapter's name, for the Continue rows (lib/saints/parts.ts). */
  pillOf?: (n: number) => SectionHead["pill"] | undefined,
): void {
  useEffect(() => {
    const of = sections.length;
    let lastWrite = 0;
    let pending: WorkPlace | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let words: ReturnType<typeof setTimeout> | null = null;
    let frame = 0;
    let own = false;
    let written = "";
    // Read past the end in this visit: the last paragraph is not kept again by a look back at it.
    let ended = false;

    function write(p: WorkPlace) {
      lastWrite = Date.now();
      pending = null;
      written = `${p.sectionN}:${p.paragraph}`;
      savePosition(owner, slug, p.sectionN, p.paragraph);
      const i = sections.findIndex((x) => x.n === p.sectionN);
      // How far through the whole work, for the reading room's bar: a one-section work read a
      // few lines is a few lines in, not its one section reached (the review of 2026-12-03).
      const within = shareOfSection(p.sectionN, p.paragraph);
      if (progressKey && i >= 0) recordProgress(progressKey, { n: p.sectionN, i, of, pill: pillOf?.(p.sectionN), f: within === null ? undefined : (i + within) / of });
      // The words themselves once the page stands still, so nothing is measured while it scrolls (N24, lib/reading/lastWords.ts).
      if (progressKey) {
        if (words) clearTimeout(words);
        words = setTimeout(() => keepWordsOnPage(progressKey, p), WORDS_MS);
      }
    }
    function persist(p: WorkPlace) {
      if (`${p.sectionN}:${p.paragraph}` === written && pending === null) return;
      pending = p;
      if (Date.now() - lastWrite >= 750) write(p);
      else if (!timer) {
        timer = setTimeout(() => {
          timer = null;
          if (pending) write(pending);
        }, 750);
      }
    }
    function flush() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      if (pending) write(pending);
    }
    function onFrame() {
      frame = 0;
      if (!own) return;
      own = false;
      if (overTheText()) return;
      const place = paragraphAtReadingPlace();
      if (!place) return;
      if (place.past) {
        // Finished: the next visit starts at the beginning, and the book is read. Once per visit: a
        // phone's foot answers every frame of the bounce at the end.
        if (ended) return;
        ended = true;
        if (timer) clearTimeout(timer);
        timer = null;
        pending = null;
        written = "past";
        clearPosition(owner, slug);
        const last = sections[of - 1];
        if (progressKey && last) recordProgress(progressKey, { n: last.n, i: of - 1, of, pill: pillOf?.(last.n) }, true);
        return;
      }
      // A look back at the last paragraph just read past keeps no place there, or the book would open at
      // its end again (2026-12-03); a step back above it is reading again, and is kept.
      if (ended && place.last) return;
      ended = false;
      persist({ sectionN: place.sectionN, paragraph: place.paragraph });
    }
    function onScroll(isOwn: boolean) {
      if (isOwn) own = true;
      if (!frame) frame = requestAnimationFrame(onFrame);
    }
    function onHide() {
      if (document.visibilityState === "hidden") flush();
    }
    const stop = watchOwnScroll(onScroll);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      stop();
      cancelAnimationFrame(frame);
      if (words) clearTimeout(words);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHide);
      // The reader's last place, if its write was still waiting.
      flush();
    };
  }, [owner, slug, sections, progressKey, pillOf]);
}
