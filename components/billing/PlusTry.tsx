"use client";

// Purify Plus, try each feature: the owner's pick A of r3-07, "a live look"
// (locked 2026-10-30; boards/purify-master/variants/r3-07-plus-try.png, his
// notes 8 and 39 of build 80). Every tile of the Plus page opens that
// feature's own screen for a moment: the real one, working
// (lib/premium/plusTry.ts says what each shows and why). Since the update
// notes' N72 the tile grows into it and folds back into its place.
//
// Three pieces, for the three places the Plus page stands (the upgrade
// sheet, the apps' /pricing and the website's):
//
//   usePlusTry     which feature is being tried, Next, and the way back.
//   PlusTryHead    the feature's name, "Preview", and the way back to the
//                  list: in the sheet it is the sheet's own title bar.
//   PlusTryPage    the feature's screen in its window, a sound's minute, and
//                  under it what it does, what stays free (or the sound and
//                  its minute), and Next: the following one, without going back.
//
// The plans stay held at the foot the whole time: each place keeps its dock
// under the page. Each feature's screen is its own file (./plusTry), read the
// first time it is tried, so the Plus page costs nothing more until then.

import Link from "next/link";
import { createElement, useCallback, useEffect, useMemo, useRef, useState, type ComponentType, type ReactNode, type RefObject } from "react";
import { flushSync } from "react-dom";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Close } from "@/components/ui/icons/Close";
import { ClientErrorBoundary } from "@/components/ui/ClientErrorBoundary";
import { AMBIENCE_TRACKS, getAmbienceTrack } from "@/lib/ambience/ambience";
import { useAmbience } from "@/lib/ambience/player";
import { cn } from "@/lib/cn";
import { exported } from "@/lib/errors/exported";
import { useTapPart, type TapPart } from "@/lib/errors/useTapPart";
import { PLUS_PLACES } from "@/lib/premium/plusPlaces";
import { nextTryRow, trySoundOf } from "@/lib/premium/plusTry";
import { beginTry, endTrySound, useTrySound } from "@/lib/premium/plusTrySound";
import { plusRowsLedBy, rowsHere, type PlusRow } from "@/lib/premium/plusRows";
import { useDesktopApp } from "@/lib/desktop/useDesktopApp";
import { HOLD_MS, canMoveInPage, movePage, stuckOver, type MoveParts } from "@/lib/ui/inPageMove";

import { TryWindow } from "./plusTry/TryKit";

/**
 * What every feature's screen is given: its row (its name, its words), and
 * whether the reader has the feature already (Your plan's posters, build 89
 * note 12): a preview then never shows a lock or counts a minute.
 */
export type TryProps = { row: PlusRow; owned?: boolean };

type TryScreen = TapPart<ComponentType<TryProps>>;

/** A feature's screen: its file is read the first time it is tried, and kept. */
const screen = (file: () => Promise<{ default: ComponentType<TryProps> }>): TryScreen => ({
  load: () => file().then((m) => exported(m, "default")),
  here: null,
});

/** Each feature's screen, by its row's id: every one of the fifteen (his note 39; Compare joined in 1.9). */
const PREVIEWS: Readonly<Record<string, TryScreen>> = {
  "word-study": screen(() => import("./plusTry/TryWordStudy")),
  "reading-modes": screen(() => import("./plusTry/TryReadingModes")),
  "cross-refs": screen(() => import("./plusTry/TryCrossRefs")),
  journal: screen(() => import("./plusTry/TryJournal")),
  offline: screen(() => import("./plusTry/TryOffline")),
  ambience: screen(() => import("./plusTry/TryAmbience")),
  compare: screen(() => import("./plusTry/TryCompare")),
  plans: screen(() => import("./plusTry/TryPlans")),
  remember: screen(() => import("./plusTry/TryRemember")),
  florilegium: screen(() => import("./plusTry/TryFlorilegium")),
  sync: screen(() => import("./plusTry/TrySync")),
  "immersive-history": screen(() => import("./plusTry/TryHistory")),
  profile: screen(() => import("./plusTry/TryProfile")),
  "supporter-mark": screen(() => import("./plusTry/TryMark")),
  "discord-frames": screen(() => import("./plusTry/TryDiscord")),
};

/**
 * Read a feature's screen before it is shown, so Try it and Next show it
 * whole (Gate 2.0 on /pricing/: the window waited, then the screen replaced
 * it at once and the words under it jumped 121px). Never fails: a screen
 * whose file does not come is asked for again by the waiting window.
 */
export function readTryScreen(id: string): Promise<void> {
  const it = PREVIEWS[id];
  if (!it || it.here) return Promise.resolve();
  return it.load().then(
    (came) => {
      it.here = came;
    },
    () => {},
  );
}

/**
 * A feature's screen, or its window waiting while the file is read. One that
 * does not come, or fails, takes only itself (components/ui/openedByTap.tsx):
 * a line says so, and `onGone` puts back what stood there before.
 */
function FeatureScreen({ of, onGone, ...props }: TryProps & { of: TryScreen; onGone: () => void }) {
  const came = useTapPart(of, true, onGone);
  if (!came) return <TryWindow loading />;
  return (
    <ClientErrorBoundary fallback={null} asked onError={onGone}>
      {createElement(came, props)}
    </ClientErrorBoundary>
  );
}

/** The rows that can be tried: for the tests, which hold it to every row of the list. */
export const TRY_PREVIEW_IDS: readonly string[] = Object.keys(PREVIEWS);

export type PlusTry = {
  /** The row being tried, or null for the list. */
  row: PlusRow | null;
  /** The row Next leads to, or null at the end of the list. */
  next: PlusRow | null;
  /** Try a row: call it from the tap itself, so a sound may start. `from` is the tile that was tapped: it grows into the screen. */
  start: (id: string, from?: HTMLElement | null) => void;
  /** Back to the list, at the row that was tried. */
  back: () => void;
};

/**
 * Which feature is being tried, for a place that holds the list itself (the
 * apps' screen, the website's /pricing). The sheet holds its own in its
 * provider, so it can let go of the sound the moment it closes.
 *
 * `list` is the element the rows stand in: back puts the tried row in view.
 */
export function usePlusTry(lead: string | null | undefined, list: RefObject<HTMLElement | null>, owned = false): PlusTry {
  const [id, setId] = useState<string | null>(null);
  const tried = useRef<string | null>(null);
  // The list and a feature's screen are two pages of one. A tile grows into the screen's window and folds back into its
  // place, as a card's picture is carried into the page it opens; Next cross-fades (lib/ui/inPageMove.ts). The screen is
  // read first so it comes whole (HOLD_MS at the most).
  const start = useCallback((next: string, from?: HTMLElement | null) => {
    void Promise.race([readTryScreen(next), new Promise((resolve) => setTimeout(resolve, HOLD_MS))]).then(() =>
      moveToTry(from, () => {
        if (!owned) beginTry(next);
        tried.current = next;
        setId(next);
      }),
    );
  }, [owned]);
  const back = useCallback(() => {
    endTrySound();
    const was = tried.current;
    tried.current = null;
    moveFromTry(list, was, () => setId(null));
  }, [list]);
  // Leaving the screen ends the sound with it.
  useEffect(() => () => endTrySound(), []);
  return useTryRows(lead, id, start, back);
}

/** The screen's window, which a tile grows into. */
const tryWindow = () => document.querySelector<HTMLElement>("[data-plus-try] [data-plus-try-window]");

/**
 * What stands over the page while a tile grows or folds: the bars at its head (in a sheet, the sheet's own alone: the page's
 * are under the dimmed page, and would come up bright over it) and the plans at its foot, each in its own picture, so the tile
 * passes under them.
 */
const standing = (from: Element | null): Element[] => {
  const sheet = from?.closest(".ui-sheet");
  const head = sheet ? [sheet.firstElementChild].filter((el) => el !== null) : stuckOver(from);
  return [...head, ...(sheet ?? document).querySelectorAll("[data-plans-dock]")].filter((el) => !from?.contains(el));
};

/** What is around the tile gives way at once: over the page's own ground (the paywall's, Dark's in every look), and in a sheet, which stands over another page, across it. */
const around = (from: Element): Pick<MoveParts, "rest" | "ground"> => {
  const page = from.closest(".ui-sheet") ? null : from.closest(".dark-island");
  return page ? { rest: "through", ground: getComputedStyle(page).backgroundColor } : { rest: "quick" };
};

/** The change that opens a feature's screen: out of its tile where one was tapped, and across from another feature's screen. */
export function moveToTry(from: HTMLElement | null | undefined, open: () => void): void {
  if (!from || !canMoveInPage()) return movePage(open);
  movePage(open, { grows: [from], glides: standing(from), into: tryWindow, ...around(from) });
}

/** The way back: the list again, at the row that was tried, its screen folding into the row's own tile. */
export function moveFromTry(list: RefObject<HTMLElement | null>, was: string | null, close: () => void): void {
  const tile = () => (was ? (list.current?.querySelector<HTMLElement>(`[data-plus-feature="${CSS.escape(was)}"]`) ?? null) : null);
  if (!canMoveInPage()) {
    close();
    if (was) bringRowBack(list, was);
    return;
  }
  const from = tryWindow();
  movePage(
    () => {
      // Drawn now, so the row is put back in view in the same change.
      flushSync(close);
      tile()?.scrollIntoView({ block: "center" });
    },
    from ? { grows: [from], glides: standing(from), into: () => tile()?.firstElementChild, ...around(from) } : {},
  );
}

/** The row being tried and the one after it, in the order the list shows them. */
export function useTryRows(lead: string | null | undefined, id: string | null, start: PlusTry["start"], back: () => void): PlusTry {
  const desktopApp = useDesktopApp();
  const rows = useMemo(() => rowsHere(plusRowsLedBy(lead), { desktopApp }), [lead, desktopApp]);
  const row = id ? (rows.find((r) => r.id === id) ?? null) : null;
  const next = row ? nextTryRow(rows, row.id) : null;
  return { row, next, start, back };
}

/** After going back, the row that was tried stands in the middle of the view. */
export function bringRowBack(list: RefObject<HTMLElement | null>, id: string): void {
  if (typeof window === "undefined") return;
  // Two frames: the list is drawn again in the first.
  window.requestAnimationFrame(() =>
    window.requestAnimationFrame(() => {
      const row = list.current?.querySelector<HTMLElement>(`[data-plus-feature="${CSS.escape(id)}"]`);
      row?.scrollIntoView({ block: "center" });
    }),
  );
}

/**
 * The name of the part that is open, and the way out of it. In the sheet it stands in the sheet's own title bar, under the
 * handle that still drags it: the arrow back to the parts, the name with "Preview" under it, and the sheet's close. On the page
 * it is the page's own name, and what closes it is a close: the top bar's arrow is the one arrow on the screen, and it leaves
 * the page, so a second one beside it said the same and did another thing.
 *
 * The name is never cut: it takes the lines it needs (1.9 gave it two, when one line cut "Candlelight and Monastery reading" on
 * a phone), and has the whole width between the buttons, which keep to its first line.
 *
 * For a reader who has it (`owned`, their plan) it is no preview, and the name stands alone.
 */
export function PlusTryHead({ name, onBack, onClose, owned = false }: { name: string; onBack: () => void; onClose?: () => void; owned?: boolean }) {
  const { t } = useTranslate();
  if (!onClose) {
    return (
      <div className="flex items-start gap-3 pb-4" data-plus-try-head="">
        <div className="min-w-0 flex-1 pt-1">
          <h1 className="text-balance text-[28px] leading-[1.15] text-ink">{name}</h1>
          {owned ? null : <p className="ui-line mt-1">{t("profile.previewing")}</p>}
        </div>
        <button type="button" onClick={onBack} aria-label={t("common.close")} className="tap-press ui-icon shrink-0 bg-fill text-ink">
          <Close size={18} />
        </button>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1.5 pb-2 pe-2 ps-1.5" data-plus-try-head="">
      <button type="button" onClick={onBack} aria-label={t("common.back")} className="tap-press ui-icon shrink-0">
        <ChevronLeft size={22} className="rtl:-scale-x-100" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="font-sans text-[17px] font-semibold leading-tight text-ink">{name}</p>
        {owned ? null : <span className="ui-caption mt-0.5 block leading-tight">{t("profile.previewing")}</span>}
      </div>
      <button type="button" aria-label={t("common.close")} onClick={onClose} className="ui-icon shrink-0 text-quiet hover:text-ink">
        <Close size={18} />
      </button>
    </div>
  );
}

/**
 * The feature's own screen, then (for a sound) its minute passing, then what
 * it does, what stays free, or the sound and its minute, and Next. `head` stands
 * above it where the place has no title bar of its own (the apps' screen).
 * A screen that does not come leads back to the list (`onGone`).
 *
 * `owned`, on the plan of a reader who has Plus (build 89 note 12, his word: "I want each one visualized, explained"): the
 * same screen with no lock and no minute, and under it the way to the real thing where it has a page (lib/premium/plusPlaces.ts).
 */
export function PlusTryPage({
  row,
  next,
  onNext,
  onGone,
  head,
  owned = false,
}: {
  row: PlusRow;
  next: PlusRow | null;
  onNext: (id: string) => void;
  onGone: () => void;
  head?: ReactNode;
  owned?: boolean;
}) {
  const { t } = useTranslate();
  const preview = PREVIEWS[row.id];
  const top = useRef<HTMLDivElement>(null);
  const sound = owned ? null : trySoundOf(row.id);
  const place = owned ? PLUS_PLACES[row.id] : undefined;

  // Each feature opens at its top, and so does the page around it.
  useEffect(() => {
    top.current?.scrollIntoView({ block: "start" });
  }, [row.id]);

  return (
    <div ref={top} data-plus-try={row.id} className="scroll-mt-[calc(env(safe-area-inset-top,0px)+0.75rem)] pb-1">
      {head}
      {preview ? <FeatureScreen key={row.id} of={preview} row={row} owned={owned} onGone={onGone} /> : null}
      {sound ? <TryMinute /> : null}
      <p className="ui-line mt-4 text-ink">{t(row.body)}</p>
      {sound ? (
        // The sound's line in the room of the longest: every sound's line stands in the same place,
        // unseen, so a name that takes two lines where Rain's took one grows nothing as it begins (the
        // strip's tile moved 13.3px under the finger at 390 as the sea began; Updates 28's walk).
        <p data-try-sound-line="" className="ui-caption mt-1.5 grid min-w-0">
          <span className="col-start-1 row-start-1">
            <SoundLine fallback={sound} />
          </span>
          <SoundLineRoom />
        </p>
      ) : row.keep && !owned ? (
        <p className="ui-caption mt-1.5">{t(row.keep)}</p>
      ) : null}
      {place ? (
        <Link href={place} data-plus-place={row.id} className="tap-press ui-full mt-5 w-full">
          {t("plusNew.open")}
        </Link>
      ) : null}
      {next ? (
        <button type="button" onClick={() => onNext(next.id)} data-plus-try-next={next.id} className={cn("tap-press ui-quiet w-full", place ? "mt-3" : "mt-4")}>
          {t("plus.try.next", { feature: t(next.name) })}
          <ChevronRight size={16} className="shrink-0 rtl:-scale-x-100" />
        </button>
      ) : null}
    </div>
  );
}

/** Every sound's line, unseen, in the one place: the room the line is given, the tallest of them. */
function SoundLineRoom() {
  const { t } = useTranslate();
  return (
    <>
      {AMBIENCE_TRACKS.map((track) => (
        <span key={track.id} aria-hidden className="invisible col-start-1 row-start-1">
          {t("plus.try.minute", { sound: t(track.labelKey) })}
        </span>
      ))}
    </>
  );
}

/** "Rain plays for a minute, then stops.", for the sound playing now; nothing once the minute is up. */
function SoundLine({ fallback }: { fallback: string }) {
  const { t } = useTranslate();
  const minute = useTrySound();
  const { playing } = useAmbience();
  if (minute.ended) return null;
  const track = getAmbienceTrack(playing ?? fallback);
  return track ? <>{t("plus.try.minute", { sound: t(track.labelKey) })}</> : null;
}

/**
 * The minute, passing: a thin line that fills white from the moment the
 * sound began, and stays full once it has stopped. With motion turned down
 * it stands still (globals.css, .plus-try-minute).
 */
function TryMinute() {
  const minute = useTrySound();
  const [now] = useState(() => Date.now());
  // Already some way in when drawn (a switch of sound, a page drawn again):
  // the line starts where the minute is, not at its beginning.
  const behind = minute.startedAt ? Math.max(0, now - minute.startedAt) : 0;
  return (
    <div aria-hidden className="plus-try-minute relative mt-3.5 h-0.5 overflow-hidden rounded-full bg-line">
      <span
        key={minute.startedAt}
        className={cn("plus-try-minute-fill absolute inset-0 origin-left rounded-full bg-ink rtl:origin-right", minute.ended && "is-ended")}
        style={{ animationDelay: `-${behind}ms` }}
      />
    </div>
  );
}
