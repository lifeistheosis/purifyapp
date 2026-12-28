"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { clock, Transport, type Step } from "@/components/player/Transport";
import { VolumeControl } from "@/components/player/VolumeControl";
import { Pause } from "@/components/ui/icons/Pause";
import { Play } from "@/components/ui/icons/Play";
import { Repeat } from "@/components/ui/icons/Repeat";
import { Slider } from "@/components/ui/Slider";
import { cn } from "@/lib/cn";
import { useChantAvailability, type Availability } from "@/lib/chants/live";
import { ChantCover } from "./ChantCover";
import { playChant, useChantPlayback } from "@/lib/chants/play";
import type { ChantIndexVariant, ChantLine, ChantTiming } from "@/lib/chants/types";
import { useWordsPrefs } from "@/lib/chants/wordsPrefs";
import { chantNeighbours, stepHref } from "@/lib/chants/neighbours";
import { baseLanguage, shelfRows } from "@/lib/chants/shelves";
import { chantTitleKey } from "@/lib/chants/names";
import type { ChantIndexRow } from "@/lib/chants/types";
import { loadChantIndex } from "@/lib/player/chants";
import { pause, play, seek, setLoopMode, skipBy, usePersistentAudio } from "@/lib/prayers/persistentAudioStore";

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
  coverSrc,
  open = true,
}: {
  slug: string;
  title: string;
  variant: ChantIndexVariant;
  lines?: ChantLine[];
  /** The words' timing in hand: cleared words switched on carry their own (note 78). */
  timing?: ChantTiming;
  coverSrc?: string;
  /** Open Now Playing on its words when it starts. A chant's page, which
   *  sings along itself (1.8), does not. */
  open?: boolean;
}): { availability: Availability; loaded: boolean; playing: boolean; toggle: () => void } {
  const availabilityFor = useChantAvailability();
  const availability = availabilityFor(slug, variant);
  const { loaded, playing } = useChantPlayback(variant);
  const prefs = useWordsPrefs();

  const toggle = useCallback(() => {
    if (playing) return pause();
    if (loaded) return play();
    if (availability !== "playable") return;
    playChant({ slug, title, variant, lines, timing, coverSrc, prefs, open });
  }, [availability, coverSrc, lines, loaded, open, playing, prefs, slug, timing, title, variant]);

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
 * The white Play pill (Pause while this version sounds). Disabled, and
 * marked busy, for the moment the live list is being read.
 */
export function PlayPill({
  playing,
  availability,
  onToggle,
  size = "lg",
  className,
}: {
  playing: boolean;
  availability: Availability;
  onToggle: () => void;
  size?: "lg" | "sm";
  className?: string;
}) {
  const { t } = useTranslate();
  const can = playing || availability === "playable";
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={!can}
      aria-busy={availability === "checking" || undefined}
      className={cn(
        "tap-press inline-flex shrink-0 items-center justify-center gap-2 rounded-pill bg-paper font-sans font-semibold text-night motion-safe:transition-opacity disabled:opacity-40",
        size === "lg" ? "h-12 min-w-[132px] px-6 text-ui" : "hit-44 h-9 px-4 text-detail",
        className,
      )}
    >
      {/* Centred on its own box (the house's Play, `centered`): a play mark
          points right in every language, and a nudge to the right stayed
          on the right in Arabic (gate-run-1.md, the chants' icons). */}
      {playing ? <Pause size={size === "lg" ? 18 : 15} /> : <Play size={size === "lg" ? 18 : 15} centered />}
      {playing ? t("prayers.pause") : t("prayers.play")}
    </button>
  );
}

/**
 * A chant's own player on its page, docked at the foot over the tab bar (1.8,
 * sheet r3-18, the owner's pick of 2026-10-31: "I want the player to be at
 * the bottom, like how A has it"; A's ChantDock): where the recording is and
 * how far it has to go, then back 15, Play and forward 15, the controls Now
 * Playing wears (components/player/Transport.tsx), for the version the page
 * shows. Its place is app/globals.css, .chant-dock: over the tab bar, and
 * over the mini player and Today's readings bar when they show.
 *
 * Every part is drawn at its full size in the first frame (the owner's note
 * 61): before the version plays the line is still and shows its length, the
 * skips are dim, and Play waits dim while the list of recordings is read,
 * then lights where it is. A version that cannot play says why in the
 * line's middle, between the two times and level with them, the line parting
 * to either side of the words, so nothing moves when it does; so does a
 * recording that was started and would not load (1.9). The words lay over the
 * line at the panel's own edge until 2026-12-28 (the checker of 122).
 */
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
  return <span aria-hidden className="h-[3px] min-w-2 flex-1 rounded-full bg-paper/15" />;
}

export function ChantDock({
  slug,
  variant,
  play: chant,
  label,
  now,
  className,
}: {
  /** The chant, for previous and next. */
  slug: string;
  variant: ChantIndexVariant;
  play: ReturnType<typeof useChantPlay>;
  /** What it plays, for assistive technology: the chant's name and the version's. */
  label: string;
  /** What is playing, as the bar's first zone shows it on a computer: the cover, the name, who sings it. */
  now?: { cover?: { src: string; alt: string }; title: string; by: string };
  className?: string;
}) {
  const { t } = useTranslate();
  const audio = usePersistentAudio();
  const { loaded } = chant;
  const current = loaded ? audio.currentTime : 0;
  const duration = loaded && audio.duration > 0 ? audio.duration : variant.audio.durationSec;
  // How far it has to go, as Now Playing's line says it.
  const left = `-${clock(Math.max(0, duration - current))}`;
  // A recording that would not load, after the player's own tries
  // (lib/prayers/persistentAudioStore.ts): said in the same place, and Play
  // stays lit, since a tap on it loads the recording afresh.
  const stuck = loaded && audio.failed ? (typeof navigator !== "undefined" && navigator.onLine === false ? "chants.needsConnection" : "error.tryAgain") : null;
  // In the player and not failed, it plays or will: its line is the one to move, and there is nothing to say.
  const why = loaded && !stuck ? null : (availabilityKey(chant.availability) ?? stuck);
  const steps = useChantSteps(slug, variant.language);
  // Repeat: this chant again and again, the player's own loop (Now Playing's Loop).
  const looping = loaded && audio.loopMode !== "off";
  // One bar, three zones (2.1, his note of 2026-12-12: "usually, the play button would be in the
  // middle"): what is playing, the controls, the extras. The outer two are always one width, so
  // Play stands at the bar's exact middle on every screen. On a phone, the line runs across the
  // top and the controls under it; on a computer the bar spans the window's foot, as a music
  // app's does, with the line under the controls (app/globals.css, "The player's bar").
  return (
    <div
      role="region"
      aria-label={label}
      data-chant-control="dock"
      // What stands at the foot of the screen (lib/ui/readingPlace.ts).
      data-screen-edge="bottom"
      className={cn("chant-dock", className)}
    >
      {/* Heard once: the region's own name already says what plays. */}
      {now ? (
        <div aria-hidden className="dock-now flex min-w-0 items-center gap-3">
          <ChantCover cover={now.cover} size="thumb" className="w-12 shrink-0 rounded-[8px]" />
          <span className="min-w-0">
            <span className="block truncate font-sans text-[14px] font-semibold leading-[19px] text-paper">{now.title}</span>
            <span className="block truncate font-sans text-[13px] leading-[17px] text-paper/60">{now.by}</span>
          </span>
        </div>
      ) : null}
      {/* Where it is, its two times at the line's ends, in a box 44px tall for a thumb. First in the
          order a keyboard and a screen reader meet the bar, as a phone draws it over the controls
          (a computer places each zone by name, app/globals.css). */}
      <div className="dock-line flex min-w-0 items-center gap-2.5 font-sans text-[11.5px] tabular-nums leading-none text-paper/55">
        <span className="w-[38px] shrink-0 text-end">{clock(current)}</span>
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
          {/* Why it cannot play, in the line's own middle, never with a button that does nothing. A long
              one takes a second row of the box, never more room. */}
          <span aria-live="polite" className={cn("text-center leading-[14px] text-paper/70", why && "line-clamp-2 min-w-0 px-2")}>
            {why ? t(why) : null}
          </span>
          {why ? <StillLine /> : null}
        </div>
        <span className="w-[42px] shrink-0">{left}</span>
      </div>
      <Transport
        playing={chant.playing}
        onToggle={chant.toggle}
        onSkip={skipBy}
        canPlay={loaded || chant.availability === "playable"}
        canSkip={loaded}
        busy={chant.availability === "checking"}
        size="var(--dock-play)"
        steps={steps}
        className="dock-mid min-w-0"
      />
      <div className="dock-end flex items-center justify-end gap-1">
        <button
          type="button"
          onClick={() => setLoopMode(looping ? "off" : "inf")}
          disabled={!loaded}
          aria-pressed={looping}
          aria-label={t("prayers.audio.loop")}
          className={cn(
            "tap-press relative grid h-11 w-11 shrink-0 place-items-center rounded-full motion-safe:transition-colors disabled:opacity-35",
            looping ? "text-paper" : "text-paper/60 hover:text-paper",
          )}
        >
          <Repeat size={20} />
          {/* On: a dot under the mark, as a music player says it. */}
          <span aria-hidden className={cn("absolute bottom-1 h-1 w-1 rounded-full bg-paper", looping ? "opacity-100" : "opacity-0")} />
        </button>
        <VolumeControl className="shrink-0" />
      </div>
    </div>
  );
}
