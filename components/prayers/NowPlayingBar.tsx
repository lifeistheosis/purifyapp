"use client";

// The small player (1.7; drawn anew for 2.2, N49): what is playing, in a slim
// solid bar just above the tab bar, from anywhere in the app. A tap opens the
// full player (components/player/NowPlayingSheet.tsx), and its picture goes up
// into it; the play button and the cross work in place.
//
// THE PICTURE IS WHOLE, and stands at the bar's edge, as tall as the bar: a
// chant's icon four by five, a book's saint a square. Until 2.2 it was a disc of
// 36px in a ring, which of an icon left a cheek. The ring, his pick of r3-05
// (B), is how far it has played, and it stands round the button now
// (components/player/PlayRing.tsx).
//
// It steps aside (1.8, r3-05: "make it so that when you scroll or you start
// doing other stuff, it kind of minimizes, but it's still there"). On a scroll
// down the card draws in to a smaller one over the tabs, with the picture, the
// name and Play, and it comes back on a scroll up and at the top of every page
// (lib/ui/scrollAway.ts). One picture is drawn for the two, and goes along. Play
// and Pause work on the smaller one without opening anything; a tap on its name
// opens the full player, as a tap on the card does. It draws in whether it plays
// or waits, and on a scroll only, never on a tap on the page. On the Bible's page,
// whose tab bar steps away as the reader reads on, it draws in with the page's own
// pill and comes down to the foot with the tab bar (app/globals.css,
// .now-playing-lift), and comes back with them. The room each page keeps at its
// foot follows it, the card's 56px or the smaller one's 40px (app/globals.css,
// --now-playing-h), so no page leaves anything under it in either state.
//
// lib/prayers/persistentAudioStore.ts keeps one HTMLAudioElement at module
// scope, outside the React tree, so playback survives navigation, and this
// bar subscribes to the same snapshot.
//
// Solid, with no blur: the Android web view drops frames under a blurred
// layer in the scroll path, which is why the bar it replaces lost its
// backdrop blur here.
//
// MOUNTED IN THE ROOT FRAME, not in (app)/layout.tsx. Today lives at
// app/page.tsx, OUTSIDE the (app) route group, so the app layout unmounts on
// every Today tap and a bar mounted there would blink out of existence
// exactly when a reader taps home. The root frame wraps both trees.
//
// Renders nothing at all when nothing is loaded, so it costs an empty
// component on every other surface.
//
// A PAGE WITH ITS OWN PLAYER (1.8, sheet r3-18): a chant's page docks its
// own controls over the tab bar, so while what this bar would show is one of
// that chant's recordings, the bar steps aside (lib/player/pagePlayer.ts):
// one player on the screen for one singing. It is back the moment the reader
// leaves the page, and anything else playing keeps it there.
//
// AMBIENCE (1.7, the owner's note 25 of 2026-10-16). The ambience plays on
// every screen until it is stopped, and until 1.7 nothing outside the
// reader's settings showed it or could stop it. So the bar shows it too:
// while a track and a sound play together, the sound's own mark stands
// between the title and Play; while only a sound plays, the bar is the
// sound's own, its name and a Stop, and a tap opens the ambience sheet. That
// bar draws in the same way: the sound's mark in the picture's place, its
// name, and Stop.

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { AmbienceIcon } from "@/components/player/AmbienceButton";
import { GlideName } from "@/components/player/GlideName";
import { PlayRing } from "@/components/player/PlayRing";
import { PlayingPicture, pictureShape } from "@/components/player/PlayingPicture";
import { Close } from "@/components/ui/icons/Close";
import { Stop } from "@/components/ui/icons/Stop";
import { getAmbienceTrack } from "@/lib/ambience/ambience";
import { stopAmbience, useAmbience } from "@/lib/ambience/player";
import { openAmbience } from "@/lib/ambience/sheet";
import { connectLockScreen } from "@/lib/player/lockScreen";
import { EVERYTHING, hostsEverything, playsOnPage, usePagePlayer } from "@/lib/player/pagePlayer";
import { openNowPlaying, useNowPlayingSheet } from "@/lib/player/sheet";
import { pause, play, unload, usePersistentAudio } from "@/lib/prayers/persistentAudioStore";
import { useGoesSoftly } from "@/lib/ui/goesSoftly";
import { noteFootMoved, watchScrollAway } from "@/lib/ui/scrollAway";
import { cn } from "@/lib/cn";

export function NowPlayingBar() {
  const { t } = useTranslate();
  const { src, title, artist, art, artFallback, icon, playing, currentTime, duration } = usePersistentAudio();
  const { open } = useNowPlayingSheet();
  const ambience = useAmbience();
  const sound = getAmbienceTrack(ambience.playing ?? ambience.loading);
  const ownPlayer = usePagePlayer();

  // Whether the bar paints: a track loaded, with neither Now Playing nor the
  // page's own player showing it, or a sound playing on its own, unless the
  // page is the player for everything (the Bible reader's dock on a phone,
  // 1.9), whose pill carries the sound's own button.
  const soundOnly = !src && Boolean(sound);
  // A page that is the player for everything (the reader's dock) does not
  // take the bar away: it stays mounted, unseen under the page's class
  // (lib/player/pagePlayer.ts, HOSTS_CLASS), so a page switch to or from it
  // pictures the dock and the bar as one surface changing form (build 98
  // note 14). A chant's page that plays its own recording still takes it.
  const ownOnly = hostsEverything(ownPlayer) ? ownPlayer.filter((p) => p !== EVERYTHING) : ownPlayer;
  // Now Playing open does not take the bar away either (build 98 note 8,
  // Updates 98h): the bar leaving took the page's room at its foot with it
  // (has-now-playing on <html>, whose --now-playing-h every element inherits),
  // and giving it back on the close, and each restyled the whole page, 27 to
  // 52ms of the tap's frame at a phone's speed and the most of the close's.
  // It stays where it is, under the sheet, out of reach (`under`).
  const visible = (Boolean(src) && !playsOnPage(src, ownOnly)) || soundOnly;

  // The lock screen and the notification's controls (1.8), in the apps only.
  // Here because this bar is mounted once for the whole app (RootFrame). The
  // shade names a sound in the reader's words, read when it is named (1.9).
  const words = useRef(t);
  useEffect(() => {
    words.current = t;
  }, [t]);
  useEffect(() => connectLockScreen((key) => words.current(key)), []);

  if (!visible) return null;

  if (soundOnly && sound) {
    const name = t(sound.labelKey);
    const label = t("ambience.playingAria", { sound: name });
    return (
      <MiniPlayer
        picture={
          <span className="grid h-full w-full place-items-center bg-fill text-ink">
            <AmbienceIcon icon={sound.icon} size={22} />
          </span>
        }
        shape={0.8}
        card={
          <>
            <button type="button" onClick={() => openAmbience()} aria-haspopup="dialog" aria-label={label} className={OPENS}>
              <CardWords name={name} under={t("ambience.title")} />
            </button>
            <button type="button" onClick={() => stopAmbience()} aria-label={t("ambience.stop")} className="tap-press hit-44 grid size-10 shrink-0 place-items-center rounded-full text-ink">
              <Stop size={16} />
            </button>
          </>
        }
        pill={
          <>
            <button type="button" onClick={() => openAmbience()} aria-haspopup="dialog" aria-label={label} className={OPENS}>
              <PillName>{name}</PillName>
            </button>
            <button type="button" onClick={() => stopAmbience()} aria-label={t("ambience.stop")} className="tap-press hit-44 grid size-8 shrink-0 place-items-center rounded-full text-ink">
              <Stop size={14} />
            </button>
          </>
        }
      />
    );
  }

  const name = title ?? t("prayers.nowPlaying");
  const openLabel = `${t("prayers.nowPlaying")}: ${title ?? ""}`;
  const ring = {
    played: duration > 0 ? currentTime / duration : 0,
    playing,
    onToggle: () => (playing ? pause() : play()),
    label: playing ? t("prayers.pause") : t("prayers.play"),
  };

  return (
    <MiniPlayer
      under={open}
      picture={<PlayingPicture audio={{ art, artFallback, icon }} className="h-full w-full" />}
      shape={pictureShape({ icon })}
      card={
        <>
          <button type="button" onClick={() => openNowPlaying()} aria-label={openLabel} className={OPENS}>
            <CardWords name={name} under={artist} />
          </button>

          {/* A sound under the track: its own mark on the quiet ground, so Pause stays the first thing seen. A tap opens its sheet. */}
          {ambience.playing && sound ? (
            <button
              type="button"
              onClick={() => openAmbience()}
              aria-haspopup="dialog"
              aria-label={t("ambience.playingAria", { sound: t(sound.labelKey) })}
              className="tap-press hit-44 grid size-9 shrink-0 place-items-center rounded-full bg-fill text-ink"
            >
              <AmbienceIcon icon={sound.icon} size={18} />
            </button>
          ) : null}

          <PlayRing {...ring} size="card" />

          <button type="button" onClick={() => unload()} aria-label={t("prayers.dismissPlayer")} className="tap-press hit-44 grid size-8 shrink-0 place-items-center rounded-full text-quiet hover:text-ink">
            <Close size={18} />
          </button>
        </>
      }
      pill={
        <>
          <button type="button" onClick={() => openNowPlaying()} aria-label={openLabel} className={OPENS}>
            <PillName>{name}</PillName>
          </button>
          <PlayRing {...ring} size="pill" />
        </>
      }
    />
  );
}

/** What is playing, at the size a row's name has. */
const NAME = "font-sans text-ui font-semibold leading-tight text-ink";

/** The part of a face that opens what plays: the picture's place, which lies over it, and the words. */
const OPENS = "mini-player-opens tap-press hit-44 flex h-full min-w-0 flex-1 items-center text-start";

/** The card's two lines: what it is, and who sings or reads it. Whole: a long one glides along its line, as the dock's does (build 98 note 2). */
function CardWords({ name, under }: { name: string; under?: string | null }) {
  return (
    <span className="min-w-0 flex-1">
      <GlideName text={name} className={NAME} />
      {under ? <GlideName text={under} className="mt-0.5 font-sans text-caption text-quiet" /> : null}
    </span>
  );
}

/**
 * The room the page gives back when the card draws in: the card is 3.5rem
 * tall and the smaller one 2.5rem (app/globals.css, .mini-player), so 16px on
 * the web and in the apps alike.
 */
const ROOM_GIVEN_BACK = 16;

/**
 * The card and the smaller one it draws in to, its pill, as one surface
 * (app/globals.css, "The mini player draws in"), and the one picture that
 * stands in both. Mounted while something shows in it, so it opens as the card
 * each time it appears.
 */
function MiniPlayer({
  picture,
  shape,
  card,
  pill,
  under = false,
}: {
  picture: ReactNode;
  /** How wide the picture is for its height. */
  shape: number;
  card: ReactNode;
  pill: ReactNode;
  under?: boolean;
}) {
  const [drawn, setDrawn] = useState(false);
  // Whether the bars have come to the end of their way.
  const [rested, setRested] = useState(false);
  const settled = drawn && rested;
  const shellRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLDivElement>(null);
  // It rises in as it comes, and goes as gently (N38: the wind's own bar was there, and not there, in one frame).
  // Only as it comes: the reader's page sets it aside and brings it back in a move of its own.
  const [coming, setComing] = useState(true);
  useEffect(() => {
    const id = window.setTimeout(() => setComing(false), COMING_MS);
    return () => window.clearTimeout(id);
  }, []);
  const shellHere = useGoesSoftly(shellRef);

  // The floating reader elements (MobileChapterPill, MobileVerseToolbar,
  // MobileWorkPill) sit a fixed distance above the tab bar, which is 0 on the
  // web, so a track playing would bury the pill under this player. Flag the
  // player on <html> while it paints and globals.css lifts them clear via
  // --now-playing-h, and every page's foot makes room for it. Same shape as
  // CartFab's .has-cart-fab. Before the first paint, so no frame shows the
  // card over a page that has not made room.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.add("has-now-playing");
    noteFootMoved();
    return () => {
      root.classList.remove("has-now-playing");
      noteFootMoved();
    };
  }, []);

  // And the pill's room once it has drawn in. The page's foot moves with it,
  // which the scroll watchers are told, so the page settling to its new end
  // is not read as the reader scrolling back up. Except at the very end of a
  // page, where giving the room back would move the page under the reader's
  // eyes by what it gave: there the pill keeps the card's room (more than it
  // needs, never less) until it is a card again. At the end of the way, both
  // ways, never as it sets out: a scroll just after the foot has moved is
  // counted as the page's own, and what follows the finger would stop there.
  useLayoutEffect(() => {
    if (!settled) return;
    const root = document.documentElement;
    const left = root.scrollHeight - (window.scrollY + window.innerHeight);
    if (left < ROOM_GIVEN_BACK) return;
    root.classList.add("now-playing-drawn");
    noteFootMoved();
    return () => {
      root.classList.remove("now-playing-drawn");
      noteFootMoved();
    };
  }, [settled]);

  // Draws in on a scroll down, back on a scroll up and at a page's top. It
  // goes down with the bars whole, words and all, and turns into its pill in
  // one movement of its own once they are past half way, and back the same way
  // (lib/ui/followFinger.ts): drawn in by the finger, a thumb that stopped
  // held an empty plate (2.1, N22). Not while the keyboard is on one of its
  // controls: the one in hand would go.
  useEffect(
    () =>
      watchScrollAway(null, {
        half: (past) => {
          if (!keyboardOn(shellRef.current)) setDrawn(past);
        },
        rest: setRested,
      }),
    [],
  );

  // The pill's own width over the card's, which the card's ground shrinks
  // by as it draws in (a scale, which the compositor draws: app/globals.css),
  // and the way from the card's start to the pill's, which the picture goes.
  // The name sets the pill's width and the window the card's, so a new title,
  // a language, a font arriving or the window changing can change it.
  useLayoutEffect(() => {
    const surface = surfaceRef.current;
    const face = pillRef.current;
    if (!surface || !face) return;
    const measure = () => {
      const card = surface.offsetWidth;
      const pill = Math.ceil(face.getBoundingClientRect().width);
      if (!card) return;
      surface.style.setProperty("--mini-player-sx", (pill / card).toFixed(4));
      surface.style.setProperty("--mini-player-dx", `${((document.documentElement.dir === "rtl" ? -1 : 1) * (card - pill)) / 2}px`);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(face);
    observer.observe(surface);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={shellHere}
      // z-55 keeps it above the tab bar (z-50) so it is never covered, and
      // `now-playing-lift` moves it ABOVE the bar inside the native shell
      // (globals.css): both pinned to bottom-0 once hid the whole tab bar for
      // as long as the anthem played. On the web there is no tab bar and it
      // stays at the bottom with its own safe-area padding.
      className="now-playing-lift pointer-events-none fixed inset-x-0 bottom-0 z-[55] px-3 pb-[calc(env(safe-area-inset-bottom)+0.375rem)] md:pb-2"
      // What stands at the foot of the screen, which a page going to a place
      // keeps clear of (lib/ui/readingPlace.ts): the card, or the pill.
      data-screen-edge="bottom"
      data-mini-player=""
      data-drawn={drawn ? "" : undefined}
      // Under Now Playing: covered by it on a phone and out of hearing;
      // beside its panel on a wide screen, unseen (globals.css). Not inert:
      // setting that restyles all of the bar in the tap's frame, and the
      // sheet over it takes every tap.
      data-under-sheet={under ? "" : undefined}
      aria-hidden={under || undefined}
    >
      {/* What the card stands on: the page's words never run through the gap under it (N38). */}
      <div aria-hidden className={cn("mini-player-seat", coming && "mini-player-seat-comes")} />
      <div className={cn("relative mx-auto max-w-md", coming && "mini-player-comes")}>
        {/* The box, with no ground of its own: the card's ground, the card
            and the pill on its own ground stand at its foot (app/globals.css,
            "The card and its pill are one surface to the eye"). */}
        <div ref={surfaceRef} className="mini-player relative mx-auto" style={{ "--ratio": shape } as CSSProperties}>
          <div aria-hidden className={cn("mini-player-ground absolute inset-x-0 bottom-0", MINI_PLAYER_GROUND)} />
          <div
            inert={drawn}
            aria-hidden={drawn || undefined}
            className="mini-player-card absolute inset-x-0 bottom-0 flex h-14 items-center gap-3 rounded-[14px] pe-2"
          >
            {card}
          </div>
          <div
            ref={pillRef}
            inert={!drawn}
            aria-hidden={!drawn || undefined}
            className={cn("mini-player-pill absolute bottom-0 left-1/2 flex h-10 w-max -translate-x-1/2 items-center gap-2.5 rounded-[10px] pe-1", MINI_PLAYER_GROUND)}
          >
            {pill}
          </div>
          {/* One picture for the two. A finger goes through it to the button it lies on. */}
          <div aria-hidden data-small-picture="" className="mini-player-picture">
            {picture}
          </div>
        </div>
      </div>
    </div>
  );
}

/** How long the bar takes to come (app/globals.css, .mini-player-comes), and a little over. */
const COMING_MS = 320;

/** The ground the card and the pill each stand on: solid, the palette's own panel, its shadow and fine edge. */
const MINI_PLAYER_GROUND = "bg-card shadow-float ring-1 ring-inset ring-line";

/** Whether the keyboard's focus is on one of the player's own controls. */
function keyboardOn(shell: HTMLElement | null): boolean {
  const active = document.activeElement;
  if (!shell || !active || !shell.contains(active)) return false;
  try {
    return active.matches(":focus-visible");
  } catch {
    return false;
  }
}

/** The name on the smaller one: one line, as wide as the screen leaves beside the picture and the ring, and a longer one glides. */
function PillName({ children }: { children: string }) {
  return (
    <span className="block max-w-[calc(100vw-7.5rem)] sm:max-w-80">
      <GlideName text={children} className={NAME} />
    </span>
  );
}
