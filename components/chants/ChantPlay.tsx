"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { clock, Transport, type Step } from "@/components/player/Transport";
import { VolumeControl } from "@/components/player/VolumeControl";
import { Expand } from "@/components/ui/icons/Expand";
import { Play } from "@/components/ui/icons/Play";
import { Repeat } from "@/components/ui/icons/Repeat";
import { Slider } from "@/components/ui/Slider";
import { cn } from "@/lib/cn";
import { useChantAvailability, type Availability } from "@/lib/chants/live";
import { chantTitleKey } from "@/lib/chants/names";
import { chantNeighbours, stepHref } from "@/lib/chants/neighbours";
import { playChant, useChantPlayback } from "@/lib/chants/play";
import { baseLanguage, shelfRows } from "@/lib/chants/shelves";
import type { ChantIndexRow, ChantIndexVariant, ChantLine, ChantTiming } from "@/lib/chants/types";
import { useWordsPrefs } from "@/lib/chants/wordsPrefs";
import { loadChantIndex } from "@/lib/player/chants";
import { openNowPlaying } from "@/lib/player/sheet";
import { pause, play, seek, setLoopMode, skipBy, usePersistentAudio } from "@/lib/prayers/persistentAudioStore";

import { ChantIcon, type IconCover } from "./ChantIcon";

/** How long a tap waits for the list of recordings before it is let go. */
const WAIT_MS = 5000;

/**
 * Playing one version of a chant from a button (1.7), in one place for the
 * hero, the slim bar and the version rows: whether it may play now (the live
 * list, lib/chants/live.ts), whether it is the one in the player, and one
 * toggle. A version that cannot play says why in words, never with a button
 * that does nothing.
 */
export function useChantPlay({
  slug,
  title,
  variant,
  lines,
  timing,
  cover,
  open = true,
}: {
  slug: string;
  title: string;
  variant: ChantIndexVariant;
  lines?: ChantLine[];
  /** The words' timing in hand: cleared words switched on carry their own (note 78). */
  timing?: ChantTiming;
  /** Its picture, for the player and the lock screen. */
  cover?: IconCover;
  /** Open Now Playing on its words when it starts. A chant's page, which
   *  sings along itself (1.8), does not. */
  open?: boolean;
}): { availability: Availability; loaded: boolean; playing: boolean; toggle: () => void } {
  const availabilityFor = useChantAvailability();
  const availability = availabilityFor(slug, variant);
  const { loaded, playing } = useChantPlayback(variant);
  const prefs = useWordsPrefs();

  const start = useCallback(
    () => playChant({ slug, title, variant, lines, timing, cover, prefs, open }),
    [cover, lines, open, prefs, slug, timing, title, variant],
  );
  // Tapped while the list of recordings is still being read (2.2): it plays as soon as the list says it may, so a Play
  // that looks ready answers the first tap. A tap the list kept waiting too long is let go.
  const wanted = useRef<number | null>(null);
  useEffect(() => {
    if (wanted.current === null || availability === "checking") return;
    const soon = performance.now() - wanted.current < WAIT_MS;
    wanted.current = null;
    if (soon && availability === "playable" && !loaded) start();
  }, [availability, loaded, start]);

  const toggle = useCallback(() => {
    if (playing) return pause();
    if (loaded) return play();
    if (availability === "checking") wanted.current = performance.now();
    if (availability === "playable") start();
  }, [availability, loaded, playing, start]);

  return { availability, loaded, playing, toggle };
}

/** A version that cannot play now, for a reason the reader should hear. */
export function isBlocked(availability: Availability): boolean {
  return availability === "offline" || availability === "unavailable" || availability === "pulled";
}

/**
 * Why a version cannot play, as the key of its words, or null when it can
 * (or is still being checked). No signal is "Plays with a connection"; a
 * signal with no recording to be had is "Not available now".
 */
export function availabilityKey(availability: Availability): "chants.needsConnection" | "chants.unavailable" | null {
  if (availability === "offline") return "chants.needsConnection";
  if (availability === "unavailable" || availability === "pulled") return "chants.unavailable";
  return null;
}

/**
 * The line a version that cannot play shows under its button. With
 * `reserve` its line is held open even while there is nothing to say, so a
 * reason that arrives late (the list of recordings is read over the network)
 * never pushes the page down under the reader's finger (1.7.1).
 */
export function AvailabilityLine({
  availability,
  className,
  reserve = false,
}: {
  availability: Availability;
  className?: string;
  reserve?: boolean;
}) {
  const { t } = useTranslate();
  const key = availabilityKey(availability);
  if (!key && !reserve) return null;
  return (
    <p aria-live="polite" className={cn("min-h-[1lh] font-sans text-caption text-paper/55", className)}>
      {key ? t(key) : null}
    </p>
  );
}

/**
 * Previous and next on the chant card: the chant before and after on its
 * shelf (2.1, his "yes play straight through" of 2026-12-12; lib/chants/
 * shelves.ts), opened and playing (lib/chants/neighbours.ts; his word of
 * 2026-11-30, "music player options (replay etc skip)"). Nothing at either
 * end of the shelf, and nothing until the list is read: the places are kept.
 */
function useChantSteps(slug: string, language: string): { previous: Step; next: Step } {
  const { t } = useTranslate();
  const [rows, setRows] = useState<ChantIndexRow[] | null>(null);
  useEffect(() => {
    let alive = true;
    void loadChantIndex().then((r) => {
      if (alive && r) setRows(r);
    });
    return () => {
      alive = false;
    };
  }, []);
  return useMemo(() => {
    if (!rows) return { previous: null, next: null };
    const { previous, next } = chantNeighbours(shelfRows(rows, slug), slug);
    const step = (row: ChantIndexRow | null, key: "player.previous" | "player.next"): Step =>
      row ? { label: t(key, { name: t(chantTitleKey(row.key)) }), href: stepHref(row.slug, baseLanguage(language)) } : null;
    return { previous: step(previous, "player.previous"), next: step(next, "player.next") };
  }, [language, rows, slug, t]);
}

/** The dock's line while nothing moves it: the whole of it, or a half either side of the words that say why. */
function StillLine() {
  return <span aria-hidden className="h-[3px] min-w-2 flex-1 rounded-full bg-line" />;
}

/**
 * A chant's own player on its page, at the foot over the tab bar (1.8, sheet r3-18, the owner's pick of 2026-10-31: "I
 * want the player to be at the bottom, like how A has it"), for the version the page shows. Its place and its size are
 * chant-page.css's.
 *
 * Before the chant is begun it is one button, Play, with how long the chant is; a version that cannot play says why on it,
 * never a button that does nothing. Begun (2.2, N49), it grows into the player: where the chant is and how far it has to
 * go, then back 15, Play and forward 15 between the chant before and the chant after, the controls the full player wears
 * (components/player/Transport.tsx), the full player at one end and repeat at the other. Play stands at the exact middle:
 * the two ends are one width. A computer's bar has the whole of it from the start, across the window's foot, with what it
 * plays at its head (his choice B, 2026-12-12).
 *
 * Every part is drawn at its full size in the first frame (the owner's note 61), and a recording that was started and
 * would not load says so in the line's middle, the line parting to either side of the words, so nothing moves when it does.
 */
export function ChantDock({
  slug,
  variant,
  play: chant,
  begun,
  onBegin,
  label,
  now,
}: {
  /** The chant, for previous and next. */
  slug: string;
  variant: ChantIndexVariant;
  play: ReturnType<typeof useChantPlay>;
  /** It has been played on this page: the button is the player now. */
  begun: boolean;
  /** Play, the first time. */
  onBegin: () => void;
  /** What it plays, for assistive technology: the chant's name and the version's. */
  label: string;
  /** What is playing, as a computer's bar says it at its head: the icon, the name, who sings it. */
  now: { cover?: IconCover; title: string; by: string };
}) {
  const { t } = useTranslate();
  const audio = usePersistentAudio();
  const { loaded } = chant;
  const current = loaded ? audio.currentTime : 0;
  const duration = loaded && audio.duration > 0 ? audio.duration : variant.audio.durationSec;
  // How far it has to go, as Now Playing's line says it.
  const left = `-${clock(Math.max(0, duration - current))}`;
  const cannot = loaded ? null : availabilityKey(chant.availability);
  // A recording that would not load, after the player's own tries
  // (lib/prayers/persistentAudioStore.ts): said in the same place, and Play
  // stays lit, since a tap on it loads the recording afresh.
  const stuck = loaded && audio.failed ? (typeof navigator !== "undefined" && navigator.onLine === false ? "chants.needsConnection" : "error.tryAgain") : null;
  const why = cannot ?? stuck;
  const steps = useChantSteps(slug, variant.language);
  // Repeat: this chant again and again, the player's own loop (Now Playing's Loop).
  const looping = loaded && audio.loopMode !== "off";
  return (
    <div
      role="region"
      aria-label={label}
      data-chant-control="dock"
      // What stands at the foot of the screen (lib/ui/readingPlace.ts).
      data-screen-edge="bottom"
      className="chant-dock"
    >
      {begun ? null : (
        // Lit while the list of recordings is read: a tap is kept until it is (useChantPlay).
        <button type="button" onClick={onBegin} disabled={Boolean(cannot)} className="ui-full chant-begin">
          {cannot ? (
            t(cannot)
          ) : (
            <>
              <Play size={20} centered />
              {t("prayers.play")}
              <span aria-hidden className="tabular-nums">
                {clock(duration)}
              </span>
            </>
          )}
        </button>
      )}
      <div className="chant-player">
        {/* Its ground is a part of its own, so the button can open into it (lib/chants/fold.ts). */}
        <span aria-hidden className="dock-ground" />
        {/* Heard once: the region's own name already says what plays. */}
        <div aria-hidden className="dock-now">
          <ChantIcon cover={now.cover} size="tile" className="aspect-[4/5] w-10 shrink-0 rounded-[8px]" />
          <span className="min-w-0">
            <span className="block text-ui font-semibold leading-[1.3] text-ink">{now.title}</span>
            <span className="ui-caption block">{now.by}</span>
          </span>
        </div>
        {/* Where it is, its two times at the line's ends, in a box 44px tall for a thumb. First in the order a keyboard and
            a screen reader meet it, as a phone draws it over the controls. */}
        <div className="dock-line">
          <span className="text-end">
            <bdi dir="ltr">{clock(current)}</bdi>
          </span>
          <div className="flex h-11 min-w-0 flex-1 items-center">
            {loaded && !why ? (
              <Slider
                value={current}
                max={duration > 0 ? duration : 0}
                step={5}
                onChange={(at) => seek(at)}
                label={t("player.position")}
                valueText={`${clock(current)} / ${clock(duration)}`}
                className="min-w-0 flex-1"
              />
            ) : (
              // The same line, still: nothing is playing here to move it.
              <StillLine />
            )}
            {/* Why it cannot play, in the line's own middle. A long one takes a second row of the box, never more room. */}
            <span aria-live="polite" className={cn("text-center leading-[15px]", why && "line-clamp-2 min-w-0 px-2")}>
              {why ? t(why) : null}
            </span>
            {why ? <StillLine /> : null}
          </div>
          <span>
            <bdi dir="ltr">{left}</bdi>
          </span>
        </div>
        <Transport
          playing={chant.playing}
          onToggle={chant.toggle}
          onSkip={skipBy}
          canPlay={loaded || !cannot}
          canSkip={loaded}
          busy={chant.availability === "checking"}
          size="var(--dock-play)"
          steps={steps}
          className="dock-mid"
        />
        <div className="dock-end">
          <button
            type="button"
            onClick={() => setLoopMode(looping ? "off" : "inf")}
            disabled={!loaded}
            aria-pressed={looping}
            aria-label={t("prayers.audio.loop")}
            className={cn("ui-icon tap-press relative disabled:opacity-35", !looping && "text-quiet")}
          >
            <Repeat size={20} />
            {/* On: a dot under the mark, as a music player says it. */}
            <span aria-hidden className={cn("absolute bottom-1 h-1 w-1 rounded-full bg-ink", looping ? "opacity-100" : "opacity-0")} />
          </button>
          <VolumeControl className="shrink-0" />
        </div>
        {/* The whole player, over the page (components/player/NowPlayingSheet.tsx). */}
        <button
          type="button"
          onClick={() => openNowPlaying()}
          disabled={!loaded}
          aria-label={`${t("prayers.nowPlaying")}: ${now.title}`}
          className="dock-open ui-icon tap-press disabled:opacity-35"
        >
          <Expand size={20} />
        </button>
      </div>
    </div>
  );
}
