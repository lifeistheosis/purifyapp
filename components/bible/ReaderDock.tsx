"use client";

// The reader's dock (1.9): on a phone and a tablet, while anything is loaded
// in the app's one player, the chapter's pill and the player are one card.
//
// Until 1.9 the chapter's pill (MobileChapterPill) floated over the mini
// player (components/prayers/NowPlayingBar.tsx), two bars one over the
// other at the foot of the page for as long as anything played (bug 5 of
// the 1.9 walk through Plus). The owner's pick for Listening, "one bar while
// playing", of 2026-11-06: "B, but when you scroll, it turns into C"
// (docs/1.9-build/BRAINSTORM.md). So:
//
//  - B, at rest (the top of the chapter, or after a scroll up): one card in
//    two rows. The player above it, the cover, the title over how far it has
//    played, and Play or Pause; the chapter below it, its arrows and its
//    name, then who reads it (N35: the voice's name, and a tap chooses
//    another), Speed (a chapter read aloud only, as in Now Playing: a chant
//    is never sped up) and the sleep timer. Where this chapter has a reading
//    that is not the one loaded, Listen takes their place. A tap on the cover
//    or the title opens Now Playing, which holds everything else.
//  - C, while the reader reads on (lib/ui/scrollAway.ts) and in focus mode:
//    the card draws in to a small pill, the cover, Play or Pause, and the
//    time, and comes down to the foot with the tab bar. The chapter moves to
//    the top, between the round plates, which stay while it plays: a tap on
//    it opens the books sheet.
//
// The mini player steps aside for the reader on a phone and a tablet
// (lib/player/pagePlayer.ts, EVERYTHING), so one player shows for one
// voice. The card and its pill are one surface that draws in and comes
// back, as the mini player's do; the drawing is in app/globals.css ("The
// reader's dock"), keyed on the same attribute as the reader's other
// controls, so the two never disagree about whether the reader is away.

import Link from "next/link";
import { useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { AmbienceButton } from "@/components/player/AmbienceButton";
import { CoverArt } from "@/components/player/CoverArt";
import { GlideName } from "@/components/player/GlideName";
import { SleepTimerSheet } from "@/components/player/SleepTimerSheet";
import { SpeedSheet } from "@/components/player/SpeedSheet";
import { clock } from "@/components/player/Transport";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { Headphones } from "@/components/ui/icons/Headphones";
import { Pause } from "@/components/ui/icons/Pause";
import { Play } from "@/components/ui/icons/Play";
import { Timer } from "@/components/ui/icons/Timer";
import { Voice } from "@/components/ui/icons/Voice";
import { cn } from "@/lib/cn";
import { textDir } from "@/lib/i18n/textDir";
import { noteCarryFrom } from "@/lib/player/carry";
import { openNowPlaying } from "@/lib/player/sheet";
import { minutesLeft, useSleepTimer } from "@/lib/player/sleep";
import { SPEEDS, speedText } from "@/lib/player/speed";
import { playingOf } from "@/lib/player/steps";
import { pause, play, usePersistentAudio } from "@/lib/prayers/persistentAudioStore";
import { emWidth } from "@/lib/reading/coverText";
import { noteFootMoved } from "@/lib/ui/scrollAway";
import { useVoiceName } from "@/lib/voices/reads";
import { openVoices } from "@/lib/voices/sheet";

/**
 * A step through the text from the dock's row: a link (a chapter of the
 * Bible) or a turn of the page's own parts (a work's chapter, a council's
 * section, a study's part). None at either end.
 */
export type DockStep = { href: string } | { onGo: () => void } | null;

/** The class on <html> while the dock stands at the reader's foot (app/globals.css). */
export const DOCK_CLASS = "has-reader-dock";
/** The card at rest, its two rows, and the least it is (globals.css, .reader-dock). */
const CARD_PX = 112;
/** The card's height where its rows make it taller (globals.css, registered as not inherited). */
const CARD_H = "--reader-dock-card-h";
/** The pill's height (globals.css, .reader-dock). */
const PILL_PX = 52;
/** The ground the card and the pill each stand on: solid, the palette's own panel, its shadow and fine edge. */
const DOCK_GROUND = "bg-card shadow-float ring-1 ring-inset ring-line";
/** The page's foot, which keeps the card's room: a reader's page, and a page with a text's own pill. */
const FOOT_ROOM = ".safe-pb-reader, html.has-text-pill .safe-pb";

/**
 * The dock for every text read aloud on a phone and a tablet (1.9, build 98
 * note 2): the Bible's chapter (MobileChapterPill), a work's chapter and a
 * council's section (components/saints/MobileWorkPill.tsx), a life, a study's
 * part and an event (components/reading/TextPill.tsx). The row under the
 * player is the text's own: its arrows where it has parts to turn, and its
 * name, a chapter's with its number; where the name opens the text's
 * contents (onPick) it stands at the top while the card is drawn in, as the
 * chapter does.
 */
export function ReaderDock({
  name,
  number,
  nameLang,
  prev,
  next,
  prevLabel,
  nextLabel,
  pickLabel,
  covered,
  onPick,
  listenHere,
  onListen,
  turns = Boolean(prev || next),
}: {
  /** The text's name in the row: a book's in the reader's language, a part's, a life's. */
  name: string;
  /** A chapter's number, after its book's name. */
  number?: number;
  /** The name's language where it is not the reader's (an English part name). */
  nameLang?: string;
  prev: DockStep;
  next: DockStep;
  prevLabel: string;
  nextLabel: string;
  /** "Pick a chapter, currently John 1". With onPick. */
  pickLabel?: string;
  /** Something stands over the reader (lib/ui/overlay.ts): the dock steps aside, as the pill does. */
  covered: boolean;
  /** Opens the text's contents (the books sheet, a work's contents). A text with none shows its name alone. */
  onPick?: () => void;
  /**
   * Listen in Speed's place: the text shown may be read aloud and is not the
   * one loaded (the pill's own rule, decided by the pill that holds the dock).
   */
  listenHere: boolean;
  /** Starts this text's reading. */
  onListen: () => Promise<unknown> | void;
  /**
   * The arrows stand in the row as they stand in the pill at rest: a work's
   * pill always draws its two, dimmed at the ends (On the Incarnation, one
   * section, "Part 1" between two dim arrows), so its dock does too. By
   * default where there is a step either way.
   */
  turns?: boolean;
}) {
  const { t, locale } = useTranslate();
  const audio = usePersistentAudio();
  const sleep = useSleepTimer();
  const [sleepOpen, setSleepOpen] = useState(false);
  const [speedOpen, setSpeedOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // The page makes room for the card at its foot, the way out of focus
  // stands over the pill, and the reader's plates stay while it plays
  // (app/globals.css, keyed on the class). Before the first paint, so no
  // frame shows the card over a page that has not made room; the scroll
  // watchers are told, so the page settling is not read as the reader.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add(DOCK_CLASS);
    noteFootMoved();
    return () => {
      root.classList.remove(DOCK_CLASS);
      noteFootMoved();
    };
  }, []);

  // The card is as tall as its own rows, and never less than CARD_PX: a long
  // name sends the chapter's controls down a line, and larger letters make
  // each row taller. So nothing in it can fall out of it, whatever is known
  // here. The two that stand for it are told its height: its box, whose
  // ground takes it from there, and the page's foot, which keeps the card's
  // room (globals.css, --reader-dock-room). Written only past CARD_PX, and
  // never on <html>: a value there is every element's, and writing it
  // restyled the whole page as the dock arrived (Updates 98l, a work's
  // Listen tap).
  useLayoutEffect(() => {
    const card = cardRef.current;
    const surface = surfaceRef.current;
    if (!card || !surface) return;
    let held: HTMLElement[] = [];
    const measure = () => {
      // As laid out: drawn in to its pill it is the same card, only drawn smaller, and a name that changes meanwhile counts.
      const px = Math.max(CARD_PX, card.offsetHeight);
      // The card's ground shrinks onto the pill by this much in height (globals.css, .reader-dock).
      surface.style.setProperty("--reader-dock-sy", (PILL_PX / px).toFixed(4));
      const want = px === CARD_PX ? [] : [surface, ...document.querySelectorAll<HTMLElement>(FOOT_ROOM)];
      for (const el of held) if (!want.includes(el)) el.style.removeProperty(CARD_H);
      for (const el of want) if (el.style.getPropertyValue(CARD_H) !== `${px}px`) el.style.setProperty(CARD_H, `${px}px`);
      held = want;
    };
    const clear = () => {
      for (const el of held) el.style.removeProperty(CARD_H);
      held = [];
    };
    measure();
    if (typeof ResizeObserver === "undefined") return clear;
    const observer = new ResizeObserver(measure);
    observer.observe(card);
    return () => {
      observer.disconnect();
      clear();
    };
  }, []);

  // The pill's own width over the card's, which the card's ground shrinks by
  // (a scale, which the compositor draws: globals.css, .reader-dock). The time
  // sets the pill's width and the window the card's.
  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    const face = pillRef.current;
    if (!surface || !face) return;
    const measure = () => {
      const card = surface.getBoundingClientRect().width;
      if (card > 0) surface.style.setProperty("--reader-dock-sx", (Math.ceil(face.getBoundingClientRect().width) / card).toFixed(4));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(face);
    observer.observe(surface);
    return () => observer.disconnect();
  }, []);

  // The chapter's number, a word of the name's own run.
  const after = number === undefined ? "" : ` ${number}`;
  // The name's longest word, with the number that follows it: how large the name may be drawn and keep its words whole.
  const widest = { "--word": (Math.max(...name.split(/\s+/).map((word) => emWidth(word, "sans"))) * 1.06 + emWidth(after, "sans")).toFixed(2) } as CSSProperties;
  const played = audio.duration > 0 ? Math.min(1, Math.max(0, audio.currentTime / audio.duration)) : 0;
  const trackName = audio.title ?? t("prayers.nowPlaying");
  const openLabel = `${t("prayers.nowPlaying")}: ${audio.title ?? ""}`;
  // Now Playing carries the tapped cover up into its own (lib/player/carry.ts), as from the mini player.
  const openFromCover = (e: MouseEvent<HTMLElement>) => {
    noteCarryFrom(e.currentTarget.querySelector("img"));
    openNowPlaying();
  };
  const toggle = () => (audio.playing ? pause() : play());
  const toggleLabel = audio.playing ? t("prayers.pause") : t("prayers.play");
  // Speed is a chapter read aloud's alone, as in Now Playing (lib/player/speed.ts).
  const speedShown = playingOf(audio.src)?.kind === "chapter";
  const voice = useVoiceName(audio.src);
  const speed = speedText(audio.rate, locale);
  const longestSpeed = SPEEDS.map((s) => speedText(s, locale)).reduce((a, b) => (b.length > a.length ? b : a));
  const total = audio.duration > 0 ? `/ ${clock(audio.duration)}` : null;
  const timerMinutes = sleep.kind === "minutes" ? minutesLeft(sleep) : null;
  const timerLabel =
    sleep.kind === "minutes"
      ? `${t("player.sleep")}: ${t("player.sleepIn", { count: timerMinutes ?? 0 })}`
      : sleep.kind === "end"
        ? `${t("player.sleep")}: ${t("player.sleepEnd")}`
        : t("player.sleep");

  const listenNow = async () => {
    setBusy(true);
    await onListen();
    setBusy(false);
  };

  return (
    <>
      <div
        data-reader-dock
        // What stands at the foot of the screen (lib/ui/readingPlace.ts): the
        // verse being read aloud stands clear of the card, or of its pill.
        data-screen-edge="bottom"
        role="group"
        aria-label={t("prayers.nowPlaying")}
        // Out of reach and out of hearing while something stands over it.
        aria-hidden={covered || undefined}
        className={cn(
          "md:hidden native-md-flex pointer-events-none fixed inset-x-0 z-40 flex justify-center px-3.5 motion-safe:transition-opacity motion-safe:duration-200",
          covered && "opacity-0",
        )}
        // Over the tab bar and today's readings' bar, clear of the home
        // indicator, with the pill's 12px under it. The mini player is never
        // on this screen with it, so its room is not counted.
        style={{
          bottom: "calc(var(--tab-bar-h) + var(--readings-flow-h, 0px) + env(safe-area-inset-bottom, 0px) + 12px)",
        }}
      >
        {/* The tabs' ground, up behind the card: no words show between the two (N38, and the same for a reading). */}
        <div aria-hidden className="reader-dock-seat" />
        <div className="relative flex w-full max-w-md justify-center">
          {/* The box, with no ground of its own and no taps of its own: the card's
              ground, the card and the pill on its own ground stand at its foot. */}
          <div ref={surfaceRef} data-covered={covered ? "" : undefined} className="reader-dock pointer-events-none relative">
            <div aria-hidden className={cn("reader-dock-ground absolute inset-x-0 bottom-0", DOCK_GROUND)} />
            <div ref={cardRef} className="reader-dock-card absolute inset-x-0 bottom-0 flex min-h-[112px] flex-col overflow-hidden rounded-[24px] px-3.5 pb-px pt-3">
              {/* The player: the cover, the title over how far it has
                  played, the sound's own button, where the pill had it a
                  moment ago, and Play or Pause. */}
              <div className="flex min-h-[46px] shrink-0 items-center gap-3">
                <button
                  type="button"
                  onClick={openFromCover}
                  aria-label={openLabel}
                  className="tap-press flex min-h-[46px] min-w-0 flex-1 items-center gap-3 self-stretch text-start"
                >
                  <CoverArt src={audio.art} fallback={audio.artFallback} size={46} className="size-[46px] shrink-0 rounded-[11px]" />
                  <span className="min-w-0 flex-1">
                    <GlideName text={trackName} />
                    <span aria-hidden className="mt-2 block h-[3px] overflow-hidden rounded-full bg-paper/15">
                      <span
                        className="block h-full origin-left rounded-full bg-ink rtl:origin-right"
                        style={{ transform: `scaleX(${played})` }}
                      />
                    </span>
                  </span>
                </button>
                <AmbienceButton variant="bar" />
                <button
                  type="button"
                  onClick={toggle}
                  aria-label={toggleLabel}
                  className="tap-press grid size-[44px] shrink-0 place-items-center rounded-full bg-accent text-on"
                >
                  {audio.playing ? <Pause size={18} /> : <Play size={18} centered />}
                </button>
              </div>
              <span aria-hidden className="-mx-3.5 mt-2.5 h-px shrink-0 bg-paper/[0.08]" />
              {/* The chapter: its arrows and its name, then Speed or Listen,
                  then the sleep timer. */}
              {/* A book's name is shown whole (the gate's confirm run,
                  2026-11-12: "1 Corinthians" and twelve more ended in an
                  ellipsis beside Listen). When it and the controls do not
                  fit on one line, the controls go down a line and the card
                  grows with it. The two lines stand a finger apart (44px
                  from one to the next), so neither's buttons reach into the
                  other's. The first arrow and the timer stand under the
                  cover's edge and Play's, each with its own 8px round it. */}
              <div className="reader-dock-row -mx-2 mt-1.5 flex min-h-8 shrink-0 flex-wrap items-center justify-between gap-x-2 gap-y-2.5 font-sans text-ui">
                <span className="flex min-w-0 max-w-full items-center">
                  {turns ? <DockArrow target={prev} label={prevLabel} back /> : null}
                  {onPick ? (
                    <button
                      type="button"
                      aria-haspopup="dialog"
                      onClick={onPick}
                      aria-label={pickLabel}
                      className="reader-dock-name tap-press hit-44 flex min-h-8 min-w-0 items-center px-1 text-start font-semibold leading-tight text-ink"
                      style={widest}
                    >
                      {/* One run of words: the number follows the name's last word, on whichever line that stands. */}
                      <span className="min-w-0">
                        <span lang={nameLang} dir={textDir(nameLang)} className="min-w-0 [overflow-wrap:anywhere]">{name}</span>
                        {number !== undefined ? <span className="tabular-nums">{after}</span> : null}
                      </span>
                    </button>
                  ) : (
                    // A text with no parts to turn: its name alone, in the chapter's place.
                    <span lang={nameLang} dir={textDir(nameLang)} className="reader-dock-name flex min-h-8 min-w-0 items-center px-1 text-start font-semibold leading-tight text-ink [overflow-wrap:anywhere]" style={widest}>
                      {name}
                    </span>
                  )}
                  {turns ? <DockArrow target={next} label={nextLabel} back={false} /> : null}
                </span>
                <span className="ms-auto flex max-w-full shrink-0 flex-wrap items-center justify-end gap-x-2 gap-y-2.5">
                {listenHere ? (
                  <button
                    type="button"
                    onClick={listenNow}
                    className="tap-press hit-44 flex min-h-8 shrink-0 items-center gap-1.5 rounded-pill px-2 font-semibold text-ink"
                  >
                    <Headphones size={16} className={cn("shrink-0", busy && "motion-safe:animate-pulse")} />
                    {t("readAloud.listen")}
                  </button>
                ) : speedShown ? (
                  <>
                    {voice ? (
                      <button
                        type="button"
                        data-voice-door=""
                        onClick={() => openVoices()}
                        aria-haspopup="dialog"
                        aria-label={`${t("voices.title")}: ${voice}`}
                        className="tap-press hit-44 flex min-h-8 shrink-0 items-center gap-1.5 rounded-pill px-2 text-ink"
                      >
                        <Voice size={17} className="shrink-0" />
                        <bdi>{voice}</bdi>
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => setSpeedOpen(true)}
                      aria-haspopup="dialog"
                      aria-label={`${t("player.speed")}: ${speed}`}
                      className={cn(
                        "tap-press hit-44 grid min-h-8 shrink-0 place-items-center rounded-pill px-2 tabular-nums *:[grid-area:1/1]",
                        audio.rate === 1 ? "text-paper/60" : "text-ink",
                      )}
                    >
                      {/* The room of the longest speed, at every speed: as wide as "1×", the button went down a line at
                          "1.25×" on a small phone, away from the thumb that had pressed it. */}
                      <span aria-hidden className="invisible font-semibold">{longestSpeed}</span>
                      <span className={cn(audio.rate !== 1 && "font-semibold")}>{speed}</span>
                    </button>
                  </>
                ) : null}
                <button
                  type="button"
                  onClick={() => setSleepOpen(true)}
                  aria-haspopup="dialog"
                  aria-label={timerLabel}
                  className={cn(
                    "tap-press hit-44 flex min-h-8 shrink-0 items-center gap-1.5 rounded-pill px-2",
                    sleep.kind === "off" ? "text-paper/60" : "text-ink",
                  )}
                >
                  <Timer size={16} className="shrink-0" />
                  {timerMinutes !== null ? (
                    <span aria-hidden className="tabular-nums">
                      {t("today.minRead", { count: timerMinutes })}
                    </span>
                  ) : null}
                </button>
                </span>
              </div>
            </div>

            {/* The pill: the cover, Play or Pause, and the time. */}
            <div
              ref={pillRef}
              className={cn("reader-dock-pill absolute bottom-0 left-1/2 flex h-[52px] w-max -translate-x-1/2 items-center gap-2.5 rounded-[26px] pe-4 ps-1.5", DOCK_GROUND)}
            >
              <button
                type="button"
                onClick={openFromCover}
                aria-label={openLabel}
                className="tap-press hit-44 shrink-0 rounded-full"
              >
                <CoverArt src={audio.art} fallback={audio.artFallback} size={40} className="size-10 rounded-full" />
              </button>
              <button
                type="button"
                onClick={toggle}
                aria-label={toggleLabel}
                className="tap-press hit-44 grid size-10 shrink-0 place-items-center rounded-full bg-accent text-on"
              >
                {audio.playing ? <Pause size={16} /> : <Play size={16} centered />}
              </button>
              <span aria-hidden className="flex items-baseline gap-1 font-sans text-detail tabular-nums text-ink">
                <span>{clock(audio.currentTime)}</span>
                {total ? <span className="text-paper/55">{total}</span> : null}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* The chapter at the top while the reader reads on, between the
          plates: a tap opens the books sheet. Reader chrome, so focus mode
          puts it away with the plates. */}
      {onPick ? (
      <div
        data-reader-chrome
        data-dock-title
        className="md:hidden native-md-flex pointer-events-none fixed inset-x-0 top-0 z-30 flex justify-center"
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        {/* Centred in the plates' own row, the same height and the same 2px down, so the name stands on one line with the
            way back and the dots (2.1, N2: in a row of 52px it stood 8px above them). Where a long name takes a third line
            (Russian at 320: "1-е Фессалоникийцам" and four more) the title hangs down from the row's top, never up past it. */}
        <div className="flex h-[var(--plates-row-h)] min-w-0 max-w-[calc(100%-8rem)] items-center-safe pt-[2px]">
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={onPick}
            aria-label={pickLabel}
            className="reader-dock-title tap-press hit-44 pointer-events-auto flex min-h-10 min-w-0 items-center gap-1.5 rounded-pill px-3.5 py-1 text-center font-sans text-ui font-semibold leading-tight"
            style={widest}
          >
            {/* Shown whole: a long name takes a second line (the gate's confirm run, 2026-11-12). */}
            <span className="min-w-0">
              <span lang={nameLang} dir={textDir(nameLang)} className="min-w-0 [overflow-wrap:anywhere]">{name}</span>
              {number !== undefined ? <span className="tabular-nums">{after}</span> : null}
            </span>
            <ChevronDown size={14} className="shrink-0 text-paper/60" />
          </button>
        </div>
      </div>
      ) : null}

      <SleepTimerSheet open={sleepOpen} onClose={() => setSleepOpen(false)} />
      <SpeedSheet open={speedOpen} onClose={() => setSpeedOpen(false)} />
    </>
  );
}

/** A step back or forward through the text, in the dock's second row: the canon's chapters, a work's, a council's sections, a study's parts. */
function DockArrow({ target, label, back }: { target: DockStep; label: string; back: boolean }) {
  const glyph = <ChevronLeft size={18} className={back ? "rtl:-scale-x-100" : "-scale-x-100 rtl:scale-x-100"} />;
  if (!target) {
    return (
      <span aria-hidden className="inline-flex size-8 shrink-0 items-center justify-center text-paper/25">
        {glyph}
      </span>
    );
  }
  const className = "hit-44 inline-flex size-8 shrink-0 items-center justify-center text-paper/85 hover:text-ink";
  if ("onGo" in target) {
    return (
      <button type="button" onClick={target.onGo} aria-label={label} className={className}>
        {glyph}
      </button>
    );
  }
  return (
    <Link href={target.href} aria-label={label} className={className}>
      {glyph}
    </Link>
  );
}
