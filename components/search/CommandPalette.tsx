"use client";

// The one search, over whatever page the reader is on (N18).
//
// His word, of Android 122: "the universal search system is buggy and
// unoptimized. it needs a clean smooth redesign". Used on the build before it
// as a thumb does, with the keys up, its faults were these
// (docs/plans/update-notes/discover/README.md, "Search"): the field stood at
// the foot and rode the keys up and down; the first answer stood at five
// heights while one word was typed; the lists were made ready in the middle
// of the opening; and a reader who came back from an answer found the
// answers gone.
//
// HOW IT STANDS. The field is at the top, where the magnifier is, and stays
// there. Under it lie two layers: what the search shows at rest (./SearchRest
// .tsx), always drawn, and what was asked, answered (./SearchFound.tsx), over
// it. The keys come up over the foot of both, and nothing is laid out again:
// the screen keeps the height it had before them (stand, below).
//
// HOW IT OPENS. In the tap itself, and in one movement: the page's ground
// comes over the page, and the field comes out of the magnifier that was
// tapped, its own magnifier laid over that one (aim, below). It closes the
// same way back. Only opacity and one transform move. In the apps the whole
// screen is drawn once the app is at rest; and everywhere, as a finger comes
// down on a way in, it is laid out where it will stand, unseen and under the
// page (ready, below). So the tap has only to show it: on a phone six times
// slower than a desk the laying out alone was 60ms of an opening.
//
// HOW IT ANSWERS. The letter is drawn at once; its answers in a transition,
// which a next letter overtakes (React's startTransition). The lists are made
// ready between frames (lib/search/library.ts), in the apps ahead of the
// first opening.
//
// HOW IT IS LEFT. An answer's page comes over the search as over any page,
// its picture carried into it, and Back gives the answers back as they were.
//
// Opened by one event from anywhere (lib/search/open.ts), and by Ctrl+K or
// Cmd+K. Mounted once, in the root frame.

import { usePathname } from "next/navigation";
import { startTransition, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { flushSync } from "react-dom";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { TOP_BACK, TOP_ICON } from "@/components/nav/topPlate";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { isNativeClient } from "@/lib/platform/native";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { answerTo, type Asked } from "@/lib/search/answer";
import { hurryLibrary, noLibrary, readLibrary, readyLibrary, subscribeLibrary, warmLibrary, warmMeanings } from "@/lib/search/library";
import { SEARCH_OPEN_EVENT, openerOf, placeOf, wordsOf } from "@/lib/search/open";
import { EVERYTHING, askOf, placeForPath, turnFor, type DoorId, type Turn } from "@/lib/search/places";
import { clearWords, readWords, rememberWords } from "@/lib/search/recent";
import { reportSearchMiss } from "@/lib/search/reportMiss";
import { focusablesIn, nextIndex } from "@/lib/ui/focusTrap";
import { prefersReducedMotion } from "@/lib/ui/motion";
import { isOverlayOpen, lockBodyScroll, setOverlayOpen, unlockBodyScroll } from "@/lib/ui/overlay";
import { inBrowserStep, isReturning, samePage } from "@/lib/ui/routeMotion";

import { SearchField } from "./SearchField";
import { SearchFound } from "./SearchFound";
import { SearchRest } from "./SearchRest";
import { plainTap, type Go } from "./SearchRows";
import "./search.css";

/* ── Read apart, so that no page carries them ─────────────────────────────── */

/** What only the Bible's own parser knows of the words (lib/search/references.ts): it carries the Bible's book list. */
type References = typeof import("@/lib/search/references");
let references: References | null = null;
async function readReferences(): Promise<References | null> {
  // Without it the search still finds everything its lists hold.
  references ??= await import("@/lib/search/references").catch(() => null);
  return references;
}

/** The day at rest (./SearchDay.tsx): it carries the calendar. */
type DayView = typeof import("./SearchDay");
let dayView: DayView | null = null;
async function readDay(): Promise<DayView | null> {
  // Without it its room stays empty.
  dayView ??= await import("./SearchDay").catch(() => null);
  return dayView;
}

/* ── The connection, and the hand ─────────────────────────────────────────── */

function subscribeOnline(onChange: () => void): () => void {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}
const readOnline = () => navigator.onLine !== false;
const serverOnline = () => true;

/** A mouse: the first answer is chosen as it comes, and Enter opens it. */
const MOUSE = "(hover: hover) and (pointer: fine)";
const byMouse = () => window.matchMedia(MOUSE).matches;
/** Where the search is a window in the middle of the screen and not the screen itself (./search.css). */
const WINDOWED = "(min-width: 768px) and (min-height: 600px)";

/* ── Opening and closing ──────────────────────────────────────────────────── */

/** As long as it takes to go (./search.css), and a little. */
const LEAVES_MS = 280;
/** In the apps, how long after the start it is drawn ahead. */
const AHEAD_MS = 3200;

/**
 * As tall as the screen without the keys. On Android the page is as tall as
 * what the keys leave, frame by frame as they slide (lib/ui/viewport.ts), and
 * a screen that followed them was laid out at each step.
 */
function stand(root: HTMLElement): void {
  root.style.height = `${window.innerHeight}px`;
}

/** The place a way in names, before it has asked for anything. */
const placeNamedBy = (way: Element): string | undefined => way.getAttribute("data-search-door") || way.getAttribute("data-search-place") || undefined;

/**
 * Laid out where it will stand, its lists at their top and its field at the
 * magnifier, and nothing of it seen: what is not open is clear, and lies
 * under the page (./search.css).
 */
function lay(screen: HTMLElement, from: Element | null): void {
  screen.hidden = false;
  stand(screen);
  for (const list of screen.querySelectorAll("[data-search-scroll]")) list.scrollTop = 0;
  aim(screen, from);
  // Put where it starts without moving there, and read, so that it is seen to start from there.
  screen.dataset.still = "";
  void screen.offsetWidth;
  delete screen.dataset.still;
}

/**
 * Where the field comes out of and goes back into: its own magnifier laid
 * over the one that was tapped. A button's magnifier opens into the field,
 * which is cut at its own two ends as it comes (`glass`); a field at rest
 * travels whole (`door`). With nothing to come out of, or from too far, the
 * screen only fades in.
 */
function aim(root: HTMLElement, from: Element | null): void {
  const slot = root.querySelector<HTMLElement>(".search-slot");
  const run = slot?.firstElementChild;
  const mine = run?.querySelector(".search-glass");
  const glass = from?.isConnected ? from.querySelector("svg") : null;
  let way = "none";
  if (slot && run && mine && from && glass && !window.matchMedia(WINDOWED).matches) {
    const there = glass.getBoundingClientRect();
    const rest = slot.getBoundingClientRect();
    const now = run.getBoundingClientRect();
    const own = mine.getBoundingClientRect();
    const x = there.left + there.width / 2 - (own.left - now.left + own.width / 2 + rest.left);
    const y = there.top + there.height / 2 - (rest.top + rest.height / 2);
    if (there.width && Math.abs(y) < window.innerHeight * 0.4) {
      way = from.getBoundingClientRect().width > 120 ? "door" : "glass";
      slot.style.setProperty("--run-x", `${Math.round(x)}px`);
      slot.style.setProperty("--run-y", `${Math.round(y)}px`);
    }
  }
  root.dataset.run = way;
}

const REST: Asked = { words: "", turn: EVERYTHING };

export function CommandPalette() {
  const path = usePathname() ?? "";
  const { t, tn, locale } = useTranslate();
  // Drawn, though it may not be seen: the apps draw it ahead.
  const [drawn, setDrawn] = useState(false);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  // The page an answer was chosen over: the search is seen there and nowhere else, until Back.
  const [left, setLeft] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [asked, setAsked] = useState<Asked>(REST);
  // What the answers on the screen answer: as they go, the last ones go with them.
  const [last, setLast] = useState<Asked>(REST);
  const [recent, setRecent] = useState<readonly string[]>([]);
  const [chosen, setChosen] = useState(-1);
  const [refs, setRefs] = useState<References | null>(references);
  const [day, setDay] = useState<DayView | null>(dayView);
  const root = useRef<HTMLDivElement | null>(null);
  const input = useRef<HTMLInputElement | null>(null);
  const from = useRef<Element | null>(null);
  const going = useRef<number | undefined>(undefined);
  /** It lies ready for the way in a finger is on, turned to its place. */
  const lies = useRef<{ way: Element; turn: Turn } | null>(null);
  const online = useSyncExternalStore(subscribeOnline, readOnline, serverOnline);
  const { library, away } = useSyncExternalStore(subscribeLibrary, readLibrary, noLibrary);

  // The page under it changed. One that an answer opened hides it in the very drawing that brings the page, so the
  // switch takes its picture of the two (lib/ui/routeMotion.ts); Back to the page it was left on gives it back; the
  // same page reached another way is only the page.
  const [seen, setSeen] = useState(path);
  if (seen !== path) {
    setSeen(path);
    if (open && left !== null && samePage(left, path) && !isReturning() && !inBrowserStep()) {
      setOpen(false);
      setLeft(null);
    }
  }
  const shown = open && (left === null || samePage(left, path));
  // What it covers: once it begins to leave, the page is the reader's again.
  const covering = shown && !closing;

  const gone = useCallback(() => {
    window.clearTimeout(going.current);
    if (root.current) delete root.current.dataset.at;
    setOpen(false);
    setClosing(false);
    setLeft(null);
    setQuery("");
    setAsked(REST);
    setLast(REST);
  }, []);

  const close = useCallback(() => {
    const screen = root.current;
    input.current?.blur();
    if (!screen || prefersReducedMotion()) {
      gone();
      return;
    }
    aim(screen, from.current);
    screen.dataset.at = "leaving";
    setClosing(true);
    window.clearTimeout(going.current);
    going.current = window.setTimeout(gone, LEAVES_MS);
    // A keyboard goes back to where it was.
    if (document.documentElement.dataset.input === "keyboard" && from.current instanceof HTMLElement) from.current.focus({ preventScroll: true });
  }, [gone]);

  /** As it is when nothing was typed yet, turned to a place. */
  const begin = useCallback((turn: Turn, words = "") => {
    setDrawn(true);
    setRecent((was) => {
      const now = readWords();
      return now.join("\n") === was.join("\n") ? was : now;
    });
    setQuery(words);
    setAsked({ words: words.trim(), turn });
    setChosen(byMouse() ? 0 : -1);
  }, []);

  /** A finger comes down on a way in: all that the opening needs is drawn and laid out before it is lifted. */
  const ready = useCallback(
    (way: Element) => {
      // Up already, on its way out, or left behind an answer's page: the tap itself sees to it.
      if (root.current?.dataset.at) return;
      const turn = turnFor(placeNamedBy(way) ?? placeForPath(window.location.pathname));
      flushSync(() => begin(turn));
      if (!root.current) return;
      lay(root.current, way);
      lies.current = { way, turn };
    },
    [begin],
  );
  /** It was no tap: the finger was lifted elsewhere, or the page moved under it. */
  const unready = useCallback(() => {
    if (!lies.current) return;
    lies.current = null;
    if (root.current) root.current.hidden = true;
    setAsked(REST);
    setLast(REST);
  }, []);

  const show = useCallback(
    (place?: string, words = "", opener: Element | null = null) => {
      window.clearTimeout(going.current);
      const turn = turnFor(place ?? placeForPath(window.location.pathname));
      const laid = lies.current;
      lies.current = null;
      from.current = opener;
      if (root.current && !root.current.hidden && laid && laid.way === opener && laid.turn.door === turn.door && laid.turn.kind === turn.kind && !words) {
        // The focus inside the tap: a phone raises its keys only for that.
        root.current.dataset.at = "open";
        input.current?.focus({ preventScroll: true });
        // The rest of the app hears of it behind the first frame: the tab bar, the page's scroll, Back. Out of a sheet,
        // which closes with the tap, at once: the tab bar does not come back between the two.
        if (isOverlayOpen()) setOpen(true);
        else window.requestAnimationFrame(() => window.setTimeout(() => setOpen(true), 0));
        return;
      }
      // Left behind an answer's page, it comes as from anywhere.
      if (root.current?.hidden) delete root.current.dataset.at;
      hurryLibrary();
      // Drawn inside the tap that asked, so that the field can take the focus in it.
      flushSync(() => {
        begin(turn, words);
        setLeft(null);
        setClosing(false);
        setOpen(true);
      });
      const screen = root.current;
      if (!screen) return;
      lay(screen, opener);
      screen.dataset.at = "open";
      input.current?.focus({ preventScroll: true });
    },
    [begin],
  );

  useEffect(() => {
    let waits = 0;
    const onOpen = (e: Event) => show(placeOf(e), wordsOf(e), openerOf(e));
    const onDown = (e: PointerEvent) => {
      const way = e.target instanceof Element ? e.target.closest("[data-search-door], [data-search-opener]") : null;
      if (!way || e.button) return;
      window.clearTimeout(waits);
      // The lists too are on their way before the finger is lifted.
      hurryLibrary();
      void warmLibrary().catch(() => {});
      ready(way);
    };
    const onLift = () => {
      if (!lies.current) return;
      window.clearTimeout(waits);
      waits = window.setTimeout(unready, 500);
    };
    window.addEventListener(SEARCH_OPEN_EVENT, onOpen);
    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointerup", onLift, { passive: true });
    document.addEventListener("pointercancel", onLift, { passive: true });
    return () => {
      window.clearTimeout(waits);
      window.removeEventListener(SEARCH_OPEN_EVENT, onOpen);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onLift);
      document.removeEventListener("pointercancel", onLift);
    };
  }, [show, ready, unready]);

  // Cmd+K or Ctrl+K, on any screen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k") return;
      e.preventDefault();
      if (covering) close();
      else show();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [covering, close, show]);

  // In the apps it is drawn ahead, once the app is at rest: everything it shows is on the phone. On the website its
  // pictures would be asked for by every visitor, so there it is drawn by the first opening.
  useEffect(() => {
    if (!isNativeClient()) return;
    let over = false;
    const wait = window.setTimeout(() => {
      const idle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 1));
      idle(() => {
        void Promise.all([readDay(), readReferences(), warmLibrary().catch(() => null)]).then(([view, parser]) => {
          if (over) return;
          startTransition(() => {
            setDay(view);
            setRefs(parser);
            setRecent(readWords());
            setDrawn(true);
          });
          warmMeanings();
        });
      });
    }, AHEAD_MS);
    return () => {
      over = true;
      window.clearTimeout(wait);
    };
  }, []);

  // Gone with the page it was left on, it begins anew.
  useLayoutEffect(() => {
    if (!open && root.current) delete root.current.dataset.at;
  }, [open]);

  /* ── While it is up ───────────────────────────────────────────────────── */

  // Before it is drawn, so that a page coming back under it finds it covered. The page holds still, and the tab bar and
  // the players step aside (lib/ui/overlay.ts); they come back as it begins to leave, not after it has gone.
  useLayoutEffect(() => {
    if (!covering) return;
    setOverlayOpen(true);
    lockBodyScroll();
    return () => {
      setOverlayOpen(false);
      unlockBodyScroll();
    };
  }, [covering]);
  // Android's Back leaves the search, not the page under it.
  useAndroidBack(covering, close);

  useEffect(() => {
    if (!shown) return;
    const screen = root.current;
    let wide = window.innerWidth;
    let waits = 0;
    const onSize = () => {
      if (!screen) return;
      window.clearTimeout(waits);
      if (window.innerWidth !== wide || window.innerHeight > screen.offsetHeight) {
        wide = window.innerWidth;
        stand(screen);
        return;
      }
      // Shorter, and not by the keys.
      waits = window.setTimeout(() => {
        if (document.activeElement !== input.current) stand(screen);
      }, 600);
    };
    window.addEventListener("resize", onSize);
    return () => {
      window.clearTimeout(waits);
      window.removeEventListener("resize", onSize);
    };
  }, [shown]);

  const meanings = asked.turn.kind === "dictionary";
  // In the apps the lists are on the phone, so they are made ready once the screen is drawn ahead, and the first letter is
  // answered at once; on the website when it opens.
  const wanted = shown || (drawn && isNativeClient());
  useEffect(() => {
    if (!wanted) return;
    void readyLibrary({ t, tn }, meanings);
    // `online`: lists that could not be read are read when the signal is back.
  }, [wanted, online, t, tn, meanings]);
  useEffect(() => {
    if (!shown || (refs && day)) return;
    let alive = true;
    void readReferences().then((parser) => alive && parser && startTransition(() => setRefs(parser)));
    void readDay().then((view) => alive && view && setDay(view));
    return () => {
      alive = false;
    };
  }, [shown, refs, day]);

  /* ── The answers ──────────────────────────────────────────────────────── */

  const ask = useCallback((next: (was: Asked) => Asked) => {
    startTransition(() => {
      setAsked(next);
      setChosen(byMouse() ? 0 : -1);
    });
  }, []);
  const onType = useCallback(
    (words: string) => {
      setQuery(words);
      ask((was) => (was.words === words.trim() ? was : { ...was, words: words.trim() }));
    },
    [ask],
  );
  const onTurn = useCallback((turn: Turn) => ask((was) => ({ ...was, turn })), [ask]);
  const onDoor = useCallback((door: DoorId) => onTurn({ door, kind: null }), [onTurn]);
  const onWords = useCallback(
    (words: string) => {
      input.current?.blur();
      rememberWords(words);
      onType(words);
    },
    [onType],
  );
  const onClear = useCallback(() => {
    clearWords();
    setRecent([]);
  }, []);
  const onDrag = useCallback(() => {
    if (document.activeElement === input.current) input.current?.blur();
  }, []);

  const found = asked.words !== "" || asked.turn.door !== "all";
  if (found && last !== asked) setLast(asked);
  const over = found ? asked : last;
  const answers = useMemo(() => {
    if (!library || (over.words === "" && over.turn.door === "all")) return null;
    // The dictionary's words come once, with their meanings: these came after them, and pushed the list down by a line
    // a word (Gate 6c).
    if (over.turn.kind === "dictionary" && !library.meanings) return null;
    const parsed = refs && over.words ? { lead: refs.referenceItems(over.words, t, tn), boost: refs.bookSlugsIn(over.words, t).map((slug) => `book-${slug}`) } : {};
    return answerTo(library, over, parsed);
  }, [library, over, refs, t, tn]);

  // The searches that found nothing (admin A11, lib/search/reportMiss.ts): the words alone, once they have settled.
  const missed = shown && asked.words !== "" && answers !== null && (answers.how === "nothing" || answers.how === "near");
  useEffect(() => {
    if (!missed) return;
    const settle = window.setTimeout(() => reportSearchMiss(asked.words, locale), 1500);
    return () => window.clearTimeout(settle);
  }, [missed, asked.words, locale]);

  /* ── Choosing ─────────────────────────────────────────────────────────── */

  const typed = query.trim();
  const onGo = useCallback<Go>(
    (href, event) => {
      if (!plainTap(event)) return;
      if (typed) setRecent(rememberWords(typed));
      // The link opens its page, and the search is gone with the page it was over; on the same page it only goes.
      if (samePage(new URL(href, window.location.href).pathname, window.location.pathname)) close();
      else setLeft(window.location.pathname);
    },
    [typed, close],
  );

  const pick = (at: number) => root.current?.querySelector<HTMLAnchorElement>(`[data-idx="${at}"]`);
  const onSubmit = () => {
    if (!typed) return;
    setRecent(rememberWords(typed));
    if (!byMouse()) return;
    // Enter, on a computer: the answer to the words as they stand now.
    if (asked.words !== typed) flushSync(() => setAsked({ ...asked, words: typed }));
    pick(asked.words === typed ? Math.max(chosen, 0) : 0)?.click();
  };
  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (e.key === "Tab" && root.current) {
      // Nothing behind it is reached while it is up (aria-modal).
      const stops = focusablesIn(root.current);
      const at = stops.indexOf(document.activeElement as HTMLElement);
      if (at < 0 || (e.shiftKey ? at === 0 : at === stops.length - 1)) {
        e.preventDefault();
        stops[nextIndex(stops.length, at, e.shiftKey)]?.focus();
      }
      return;
    }
    if ((e.key === "ArrowDown" || e.key === "ArrowUp") && document.activeElement === input.current && answers?.rows.length) {
      e.preventDefault();
      const next = Math.min(Math.max(chosen + (e.key === "ArrowDown" ? 1 : -1), 0), answers.rows.length - 1);
      if (!pick(next)) return;
      setChosen(next);
      pick(next)?.scrollIntoView({ block: "nearest" });
    }
  };

  if (!drawn) return null;
  return (
    // Escape and Tab are the screen's own, and the arrows choose a row from its field.
    <div
      ref={root}
      data-search-screen=""
      data-found={found ? "" : undefined}
      // A dialog while it is open, and nothing while it waits: it is drawn ahead, so every page holds it.
      role={shown ? "dialog" : undefined}
      aria-modal={shown ? true : undefined}
      aria-label={shown ? t("search.ariaLabel") : undefined}
      hidden={!shown}
      onKeyDown={onKeyDown}
      className="search-screen"
    >
      <button type="button" aria-hidden tabIndex={-1} onClick={close} className="search-shade" />
      <div className="search-card">
        <div className="search-ground" />
        <div className="search-sheet">
          <SearchRest recent={recent} day={day?.SearchDay ?? null} shown={shown} online={online} onTurn={onDoor} onWords={onWords} onClear={onClear} onGo={onGo} onDrag={onDrag} />
          {over.words !== "" || over.turn.door !== "all" ? (
            <SearchFound
              asked={over}
              answers={answers}
              recent={recent}
              day={day?.SearchDay ?? null}
              shown={shown}
              online={online}
              away={away}
              chosen={chosen}
              onTurn={onTurn}
              onDoor={onDoor}
              onWords={onWords}
              onClear={onClear}
              onGo={onGo}
              onDrag={onDrag}
            />
          ) : null}
        </div>
        <div data-search-top="" className="search-bar">
          <button type="button" onClick={close} aria-label={t("common.close")} className={`${TOP_BACK} search-back`}>
            <ChevronLeft {...TOP_ICON} className="rtl:-scale-x-100" />
          </button>
          <div className="search-slot">
            <div className="search-run">
              <SearchField
                value={query}
                onChange={onType}
                onSubmit={onSubmit}
                placeholder={t(askOf(asked.turn))}
                label={t("search.ariaLabel")}
                inputRef={input}
                className="h-11 w-full"
              />
            </div>
          </div>
          <kbd aria-hidden className="search-esc hidden pointer-fine:block">
            {t("search.escKey")}
          </kbd>
        </div>
      </div>
    </div>
  );
}
