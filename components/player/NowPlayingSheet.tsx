"use client";

import Link from "next/link";
import { startTransition, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";

import { Reference } from "@/components/bible/Reference";
import { WordsViewSwitch } from "@/components/chants/ChantWords";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { More } from "@/components/ui/icons/More";
import { Repeat } from "@/components/ui/icons/Repeat";
import { Timer } from "@/components/ui/icons/Timer";
import { useAmbienceLeaving, useAmbienceSheet } from "@/lib/ambience/sheet";
import { usePlayerWords } from "@/lib/chants/play";
import { useWordsPrefs } from "@/lib/chants/wordsPrefs";
import { cn } from "@/lib/cn";
import { WORDS_BUILT_CLOSED, WORDS_SPANNED_NEAR, buildsLongWords, captionWordCount, verseOf } from "@/lib/player/captions";
import { useSungLines } from "@/lib/player/clock";
import { closeNowPlaying, primeNowPlayingView, setPlayerView, useNowPlayingSheet } from "@/lib/player/sheet";
import { useSleepTimer } from "@/lib/player/sleep";
import { nextSpeed, saveSpeed, speedText } from "@/lib/player/speed";
import { playingOf, readHref, shareHref } from "@/lib/player/steps";
import { seek, setLoopMode, setRate, usePersistentAudio, type LoopMode } from "@/lib/prayers/persistentAudioStore";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { focusablesIn, nextIndex } from "@/lib/ui/focusTrap";
import { lockBodyScroll, unlockBodyScroll } from "@/lib/ui/overlay";
import { usePullDown } from "@/lib/ui/pullDown";
import { AmbienceButton } from "./AmbienceButton";
import { GlideName } from "./GlideName";
import { LiveCaptions } from "./LiveCaptions";
import { BESIDE, SLIDE_MS, usePictureFlight } from "./pictureFlight";
import { PlayerMoreSheet } from "./PlayerMore";
import { PlayerTransport } from "./PlayerSteps";
import { PlayingPicture, pictureShape } from "./PlayingPicture";
import { SleepTimerSheet } from "./SleepTimerSheet";
import { SaveOffline, SaveOfflineNote } from "./SaveOffline";
import { OptionWord, PositionBar, optionClass } from "./Transport";

import "./now-playing.css";

/**
 * The full player: what is playing, on the whole screen, opened from the small player, a chant's page or the Bible's own
 * (1.7). Drawn anew for 2.2 (N49, Ven: "i want a better music player system also. what shows, how it shows it, the visual
 * aspect, etc", "so yes full revamp").
 *
 *   - THE PICTURE LEADS, whole and as large as the screen gives it: a chant's icon four by five, a book's saint a square.
 *     Under it what it is, which opens its page, and who sings or reads it; then where it is, five controls, and a row of
 *     choices. Nothing stands twice, and the top bar holds only the way out and what else the player does.
 *   - ONE PICTURE GOES WITH THE READER. It rises from the small player into its place, goes to the corner when Words is
 *     pressed, and goes back down as the player is put away (pictureFlight.ts).
 *   - WORDS is the first of the choices, lit while they show. The two stay apart, as he asked on 2026-10-27 ("Keep the two
 *     separate, as in John 1 without the lyrics and John 1 with the lyrics. Don't merge the two and add the photo"): with
 *     the words the picture is only the small one in their corner, with the name and "Verse 4 of 51", and a tap on it is
 *     the way back. The view chosen is kept on the device (lib/player/sheet.ts), and nothing under the middle moves for it.
 *   - IT IS PULLED AWAY by a finger from its top, its picture or its name, and follows it (lib/ui/pullDown.ts).
 *
 * What plays, the lock screen and what is saved are as they were. Everything his "add everything we left out" of 2026-10-28
 * brought is here: previous and next, back and on 15, Speed for the Bible alone (a chant is never sped up), the sleep timer,
 * and behind ••• Save for offline, Read and Share.
 *
 * On a wide screen it is a card beside the page; on a phone on its side the picture has one half (now-playing.css). Dark in
 * every look, as a player is.
 */
const LOOPS: LoopMode[] = ["off", "inf", 3, 7, 12];

/** What a finger pulls the player away by. */
const PULLED_BY = ".np-top, .np-art, .np-said";
/** A name of more letters than this is set a size down, so the picture keeps its room. */
const LONG_NAME = 26;
const still = () => document.documentElement.dataset.motion === "reduce";

export function NowPlayingSheet() {
  const { t, locale } = useTranslate();
  const audio = usePersistentAudio();
  const { open, view } = useNowPlayingSheet();
  // Built while anything is loaded, not when it is opened (build 98 note 8,
  // his word of 2026-11-15: "make the music player opening more smooth"). The
  // tap used to mount the whole screen, the large cover and its decoding
  // included, and slide it two frames later, so the slide began while the
  // phone was still building it. Now it stands built and drawn closed, out of
  // sight, out of reach and out of hearing, and a tap only slides it. Ready
  // once it has been drawn closed: opened before that, it slides then.
  const hasSrc = Boolean(audio.src);
  const [ready, setReady] = useState(false);
  const up = open && ready;
  // Up and still: the slide has ended. A long text's words are built only then.
  const [settled, setSettled] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const pictureRef = useRef<HTMLDivElement>(null);
  const smallRef = useRef<HTMLSpanElement>(null);
  // Put away by a link, to another page: the picture stays (pictureFlight.ts).
  const leavesRef = useRef(false);
  const [sleepMenu, setSleepMenu] = useState(false);
  const [moreMenu, setMoreMenu] = useState(false);
  const sleep = useSleepTimer();
  const ambienceSheet = useAmbienceSheet();
  // A sheet stands over the player: Escape is that sheet's.
  const covered = sleepMenu || moreMenu || (ambienceSheet.open && ambienceSheet.overPlayer);
  // The ambience closed over the player is still on the screen while its close
  // runs: the words wait for it to go (build 97 note 10, Updates 67).
  const ambienceLeaving = useAmbienceLeaving() && ambienceSheet.overPlayer;
  const hasWords = Boolean(audio.captions && audio.captions.length > 0);
  const words = hasWords && view === "words";
  // A chant whose words came with it and have their sound written out: the
  // chant page's own switch stands on the Words screen too (2026-12-03, the
  // owner: "allow the user to change the lyric mode on here").
  const chantWords = usePlayerWords(audio.src);
  const wordsView = useWordsPrefs().view;
  // A long text's words (a Father's work, a saint's life) are built once the
  // player is up, its slide has ended and the Words view is shown, and kept
  // for that text after; a chapter's and a chant's still stand built while
  // closed (note 8). Built closed, a work's were made and styled in its Listen
  // tap and in each turn of its parts: 28,657 elements, a 454ms task (Updates
  // 98m, build 98 note 2). Built on Cover, the view most open on, they cost
  // the first open a 258ms task for words not shown, and every open, close and
  // switch after it 120 to 230ms (CPU 1x, Updates 98n); now only the lines
  // near the one being read are drawn a word a span (WORDS_SPANNED_NEAR).
  const longWords = useMemo(() => captionWordCount(audio.captions) > WORDS_BUILT_CLOSED, [audio.captions]);
  const [wordsFor, setWordsFor] = useState<typeof audio.captions>(null);
  useEffect(() => {
    if (!longWords || !buildsLongWords({ up, settled, words }) || wordsFor === audio.captions) return;
    startTransition(() => setWordsFor(audio.captions));
  }, [longWords, up, settled, words, wordsFor, audio.captions]);
  const wordsBuilt = !longWords || wordsFor === audio.captions;
  // The one clock that lights the words and counts the verses
  // (lib/player/clock.ts), running while the player is open, and on while it
  // slides away (Updates 98o, build 98 note 8). Stopped at the close's tap, it
  // took every line to rest in the frame the slide began: the light went out,
  // a long text's words a span went to the top, and the words stood up to
  // 185px higher (the frame judge's "span 'that' jumped" on close, read before
  // as two words paired). Now the words leave as they stand, and go to rest
  // once the slide has ended and they are out of sight.
  const [clockOpen, setClockOpen] = useState(open);
  if (open && !clockOpen) setClockOpen(true);
  useEffect(() => {
    if (open || !clockOpen) return;
    const id = window.setTimeout(() => setClockOpen(false), still() ? 0 : SLIDE_MS + 60);
    return () => window.clearTimeout(id);
  }, [open, clockOpen]);
  const sung = useSungLines(audio.captions, audio.duration, clockOpen && hasWords);

  /* eslint-disable react-hooks/set-state-in-effect -- the sheet's own
     readiness and rest, driven by what is loaded and the store's open flag. */
  useEffect(() => {
    if (!hasSrc) {
      setReady(false);
      return;
    }
    // Built in the view it will open in, so opening changes nothing but its place.
    primeNowPlayingView();
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setReady(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [hasSrc]);
  useEffect(() => {
    if (open) return;
    setSleepMenu(false);
    setMoreMenu(false);
  }, [open]);
  useEffect(() => {
    if (!up) {
      setSettled(false);
      return;
    }
    if (still()) {
      // No slide to wait for: what comes once it is up comes two frames after
      // the sheet, so making it is not in the tap's frame (Updates 98h: the two
      // in one frame made a 66.7ms one at a phone's speed).
      let second = 0;
      const first = requestAnimationFrame(() => {
        second = requestAnimationFrame(() => setSettled(true));
      });
      return () => {
        cancelAnimationFrame(first);
        cancelAnimationFrame(second);
      };
    }
    // The panel's own transitionend settles it; this, if that never comes.
    const id = setTimeout(() => setSettled(true), SLIDE_MS + 240);
    return () => clearTimeout(id);
  }, [up]);
  /* eslint-enable react-hooks/set-state-in-effect */

  usePictureFlight({ here: hasSrc, up, words, plainRef: leavesRef, root: rootRef, panel: panelRef, picture: pictureRef, small: smallRef });
  const onPull = useCallback((pulled: boolean) => void rootRef.current?.toggleAttribute("data-pulled", pulled), []);
  usePullDown({ on: up && !covered, notWhere: BESIDE, panel: panelRef, holds: PULLED_BY, onPull, onAway: closeNowPlaying });
  // Large letters on a low screen: it is taller than the screen then, and a finger on it scrolls it (now-playing.css).
  useEffect(() => {
    const slab = panelRef.current;
    const face = slab?.firstElementChild;
    if (!hasSrc || !slab || !face || typeof ResizeObserver === "undefined") return;
    const sized = new ResizeObserver(() => slab.toggleAttribute("data-scrolls", slab.scrollHeight > slab.clientHeight + 1));
    sized.observe(slab);
    sized.observe(face);
    return () => sized.disconnect();
  }, [hasSrc]);

  // Out of reach while it slides down (inert hit-tests as nothing, so a tap
  // goes to the page it uncovers), and once down out of sight, reach and
  // hearing by the closed class's own visibility (app/globals.css). Nothing
  // of that kind changes at the tap: inert or pointer-events set or taken
  // away on the root restyles every element in the sheet, where visibility
  // alone is the browser's quick kind (Updates 98h, a Chrome trace of the
  // tap: 16ms of its 31 at a phone's speed). Set on the element itself, so
  // the slide down costs no second render.
  const wasUp = useRef(false);
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (up) {
      wasUp.current = true;
      return;
    }
    if (!wasUp.current) return;
    wasUp.current = false;
    root.removeAttribute("data-pulled");
    if (still()) return;
    root.inert = true;
    const id = window.setTimeout(() => (root.inert = false), SLIDE_MS + 60);
    return () => {
      window.clearTimeout(id);
      root.inert = false;
    };
  }, [up]);

  // Esc closes, unless a sheet stands over the player, and the page under it
  // does not scroll while it is open. The lock is the counted one every sheet
  // takes (lib/ui/overlay.ts), so a sheet over the player closing after it,
  // or before it, leaves the page as it found it.
  useEffect(() => {
    if (!open || covered) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeNowPlaying();
      const root = rootRef.current;
      if (e.key !== "Tab" || !root) return;
      // It is the screen: the keyboard goes round in it, and never into the page under it.
      const stops = focusablesIn(root).filter((el) => getComputedStyle(el).visibility === "visible");
      const to = stops[nextIndex(stops.length, stops.indexOf(document.activeElement as HTMLElement), e.shiftKey)];
      if (!to) return;
      e.preventDefault();
      to.focus({ preventScroll: !root.querySelector("[data-scrolls]") });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, covered]);
  // Opened by the keyboard, it takes the keyboard, and gives it back where it was. A finger leaves no ring on anything.
  useEffect(() => {
    const was = document.activeElement;
    if (!up || !(was instanceof HTMLElement) || !was.matches(":focus-visible")) return;
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      if (was.isConnected) was.focus({ preventScroll: true });
    };
  }, [up]);
  // The phone's back closes the player first, as it closes every sheet: the
  // player is no route of its own, so with nothing listening the back went to
  // the page under it, which changed while the player stayed (the owner,
  // 2026-10-19). A sheet over the player takes the back for itself.
  useAndroidBack(open && !covered, closeNowPlaying);
  useEffect(() => {
    if (!open) return;
    lockBodyScroll();
    return () => unlockBodyScroll();
  }, [open]);

  // Nothing loaded any more: nothing to show.
  useEffect(() => {
    if (open && !audio.src) closeNowPlaying();
  }, [open, audio.src]);

  if (!audio.src) return null;

  const name = audio.title ?? t("prayers.nowPlaying");
  const loopIndex = LOOPS.indexOf(audio.loopMode);
  const loopLabel =
    audio.loopMode === "off" ? t("common.off") : audio.loopMode === "inf" ? t("prayers.audio.loop") : `${audio.loopMode}×`;
  // "Verse 4 of 51" over a reading's words; who sings it over a chant's.
  const verse = verseOf(sung.lines, sung.current);
  const under = verse ? t("player.verseOf", { verse: verse.verse, total: verse.total }) : audio.artist;
  // What is playing, for its name, Speed and Share (lib/player/steps.ts). Its name opens a chapter at the verse being read.
  const playing = playingOf(audio.src);
  const readTo = readHref(playing, verse?.verse);
  const speed = speedText(audio.rate, locale);
  // The recording would not load: said where its time would move (PositionBar). Play tries again.
  const why = audio.failed ? t(navigator.onLine === false ? "chants.needsConnection" : "error.tryAgain") : null;
  const spoken = playing?.kind === "chapter";
  const options = [
    ...(hasWords ? [t("player.viewWords")] : []),
    t("player.option.loop"),
    ...(spoken ? [t("player.option.speed")] : []),
    t("player.option.ambience"),
    t("player.option.sleep"),
  ];
  const leaveFor = (href: string) => {
    leavesRef.current = window.location.pathname.replace(/\/$/, "") !== href.split("#")[0];
    closeNowPlaying();
  };

  return (
    // Closed, it stands built but unseen (app/globals.css, .now-playing-closed):
    // out of reach and out of hearing, and no dialog, so nothing reads it as up.
    <div
      ref={rootRef}
      data-now-playing=""
      data-up={up ? "" : undefined}
      data-settled={up && settled ? "" : undefined}
      className={cn("fixed inset-0 z-[70]", !up && "now-playing-closed")}
      role={up ? "dialog" : undefined}
      aria-modal={up ? true : undefined}
      aria-label={up ? t("prayers.nowPlaying") : undefined}
      aria-hidden={up ? undefined : true}
    >
      {/* On a wide screen the page stays in view, dimmed, beside the card: the house's own dim, every sheet's. */}
      <button type="button" tabIndex={-1} aria-label={t("common.close")} onClick={closeNowPlaying} className="np-scrim" />
      <div aria-hidden className="np-behind dark-island" />
      <div
        ref={panelRef}
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget && up) setSettled(true);
        }}
        className="np-panel dark-island no-scrollbar"
      >
        <div data-words={words ? "" : undefined} className="np-face" style={{ "--ratio": pictureShape(audio) } as CSSProperties}>
          <div className="np-top">
            <button ref={closeRef} type="button" onClick={closeNowPlaying} aria-label={t("common.close")} className="ui-icon">
              <ChevronDown size={26} />
            </button>
            {/* Over the words: what it is, small, and the way back to its picture. */}
            {hasWords ? (
              <button type="button" onClick={() => setPlayerView("cover")} aria-label={`${t("player.viewCover")}: ${name}`} className="np-head tap-press">
                <span ref={smallRef} className="np-small block overflow-hidden">
                  <PlayingPicture audio={audio} className="h-full w-full" />
                </span>
                <span className="np-head-words">
                  <GlideName text={name} className="text-ui font-semibold leading-tight text-ink" />
                  {under ? <span>{under}</span> : null}
                </span>
              </button>
            ) : (
              <span className="flex-1" />
            )}
            <button type="button" onClick={() => setMoreMenu(true)} aria-label={t("bible.moreActions")} aria-haspopup="dialog" className="ui-icon">
              <More size={22} />
            </button>
          </div>

          <div id="player-view-panel-cover" className="np-art">
            <div ref={pictureRef} className="np-picture overflow-hidden">
              <PlayingPicture audio={audio} large className="h-full w-full" />
            </div>
          </div>
          <div className="np-said">
            <div className="min-w-0">
              <h2 className="np-name" data-long={name.length > LONG_NAME ? "" : undefined}>
                {readTo ? (
                  <Link href={readTo} onClick={() => leaveFor(readTo)} aria-label={`${t("player.read")}: ${name}`} className="tap-press hit-44 block">
                    <Reference>{name}</Reference>
                    <ChevronRight size={20} className="rtl:-scale-x-100" />
                  </Link>
                ) : (
                  <Reference>{name}</Reference>
                )}
              </h2>
              {audio.artist ? <p className="ui-line np-by">{audio.artist}</p> : null}
            </div>
            <SaveOffline src={audio.src} className="-me-2.5" />
          </div>

          {hasWords ? (
            <div id="player-view-panel-words" className="np-words">
              {chantWords ? <WordsViewSwitch variant={chantWords} view={wordsView} /> : null}
              {wordsBuilt ? (
                <LiveCaptions
                  source={audio.captions!}
                  lines={sung.lines}
                  timed={sung.timed}
                  current={sung.current}
                  live
                  // Under a sheet over the player (the ambience, its ••• sheet) the
                  // lit words rest: each frame's glow restyled the line behind the
                  // sheet and held its rise to 36 frames in 1.5s on a phone's CPU
                  // (build 97 note 10, scripts/ambience-open-walk.mjs). Uncovered,
                  // they ease to the line being read, as on coming back from Cover;
                  // the ambience uncovers them once its close has run, not as it
                  // starts, or the glow held its fall to 26 frames (Updates 67).
                  active={up && words && !covered && !ambienceLeaving}
                  look="player"
                  rtl={audio.rtl}
                  spanNear={longWords ? WORDS_SPANNED_NEAR : undefined}
                  onSeek={seek}
                  className="np-lines"
                />
              ) : null}
            </div>
          ) : null}

          {/* The same under the picture and under the words: nothing here moves when one gives way to the other. */}
          <div className="np-foot">
            <SaveOfflineNote src={audio.src} />
            <PositionBar current={audio.currentTime} duration={audio.duration || audio.seconds} onSeek={(at) => seek(at)} why={why} />
            <PlayerTransport audio={audio} className="np-controls" />
            <div className="np-options" style={{ "--of": options.length, "--longest": longestWord(options) } as CSSProperties}>
              {hasWords ? (
                <button
                  type="button"
                  data-player-option="words"
                  aria-pressed={words}
                  onClick={() => setPlayerView(words ? "cover" : "words")}
                  className={optionClass(words)}
                >
                  <WordsGlyph />
                  <OptionWord>{t("player.viewWords")}</OptionWord>
                </button>
              ) : null}
              <button
                type="button"
                data-player-option="loop"
                onClick={() => setLoopMode(LOOPS[(loopIndex + 1) % LOOPS.length])}
                aria-label={`${t("prayers.audio.loop")}: ${loopLabel}`}
                className={optionClass(audio.loopMode !== "off")}
              >
                {typeof audio.loopMode === "number" ? (
                  <span aria-hidden className="np-figure">
                    {audio.loopMode}×
                  </span>
                ) : (
                  <Repeat />
                )}
                <OptionWord>{t("player.option.loop")}</OptionWord>
              </button>
              {/* Speed: the Bible read aloud alone. A sung chant is never sped up, so it has none (lib/player/speed.ts). */}
              {spoken ? (
                <button
                  type="button"
                  data-player-option="speed"
                  onClick={() => {
                    const next = nextSpeed(audio.rate);
                    saveSpeed(next);
                    setRate(next);
                  }}
                  aria-label={`${t("player.speed")}: ${speed}`}
                  className={optionClass(audio.rate !== 1)}
                >
                  <span aria-hidden className="np-figure">
                    {speed}
                  </span>
                  <OptionWord>{t("player.option.speed")}</OptionWord>
                </button>
              ) : null}
              <AmbienceButton variant="option" />
              <button
                type="button"
                data-player-option="sleep"
                onClick={() => setSleepMenu(true)}
                aria-label={t("player.sleep")}
                aria-haspopup="dialog"
                className={optionClass(sleep.kind !== "off")}
              >
                <Timer />
                <OptionWord>{t("player.option.sleep")}</OptionWord>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* •••: Save for offline, Read, the sleep timer, Ambience and Share, as a sheet over the player. */}
      <PlayerMoreSheet
        open={moreMenu}
        onClose={() => setMoreMenu(false)}
        title={name}
        src={audio.src}
        read={readTo}
        onRead={leaveFor}
        share={shareHref(playing)}
        onSleep={() => setSleepMenu(true)}
      />
      {/* The one timer for the voice, a chant and the ambience (lib/player/sleep.ts), as the reader's dock opens it. */}
      <SleepTimerSheet open={sleepMenu} onClose={() => setSleepMenu(false)} layer="over-player" />
    </div>
  );
}

/** How many letters the longest single word of the row has: what its size goes by where the phone's letters are large. */
const longestWord = (words: readonly string[]) => Math.max(...words.flatMap((said) => said.split(/[\s-]+/)).map((word) => word.length));

/** The words' mark: lines of them, the first the longest. */
function WordsGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden>
      <path d="M4 6h16M4 12h12M4 18h8" />
    </svg>
  );
}
