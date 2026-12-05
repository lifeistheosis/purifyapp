"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import { PlusLock, PlusMark } from "@/components/billing/PlusMark";
import { UpgradeModalProvider, useUpgradeModal } from "@/components/billing/UpgradeModal";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Sheet } from "@/components/ui/Sheet";
import { Slider } from "@/components/ui/Slider";
import { Timer } from "@/components/ui/icons/Timer";
import { Volume } from "@/components/ui/icons/Volume";
import { AMBIENCE_STAGE_SIZE, AMBIENCE_TRACKS, getAmbienceTrack, stageSrc, type AmbienceId, type AmbienceTrack } from "@/lib/ambience/ambience";
import { DEFAULT_LEVEL, layerAmbience, setAmbienceBalance, setAmbienceLevel, setAmbienceVolume, useAmbience } from "@/lib/ambience/player";
import { closeAmbience, markAmbienceDrawn, useAmbienceSheet } from "@/lib/ambience/sheet";
import { warmAmbiencePhotosWhenIdle } from "@/lib/ambience/warmPhotos";
import { cn } from "@/lib/cn";
import { usePlusFeatures } from "@/lib/entitlements/usePlusFeatures";
import { isChosen, minutesLeft, setSleepTimer, useSleepTimer, type SleepChoice } from "@/lib/player/sleep";
import { getAudioSnapshot, subscribeAudio } from "@/lib/prayers/persistentAudioStore";
import { holdAtEnd } from "@/lib/ui/holdAtEnd";

import { AmbiencePhoto } from "./AmbiencePhoto";

/** The sleep timer's choices here: the ambience runs for an evening, not a track. */
const SLEEPS = [15, 30, 60];


/**
 * The ambience sheet (1.7, the owner's note 25 of 2026-10-16 and his "Yeah,
 * these are good"): the sounds as large tiles (tap to play, tap the one
 * playing to stop; while none plays, the last one the reader chose is
 * marked, 1.9; from 1.9 a second tile plays beside the first, a third taking
 * the place of the one that began first, and two playing each have a volume
 * of their own), and once one plays, its volume, its
 * balance against the reading voice while one plays, and the sleep timer
 * shared with everything that plays (lib/player/sleep.ts).
 *
 * Opened from the sound button by the chapter pager, Now Playing (over it),
 * the mini player and the reader's settings, and mounted once in the root
 * frame, so it opens over Today too. Ambience is Plus: a reader without it
 * sees every sound, each with the Plus mark's padlock and the mark beside
 * the title, and a tap opens the upgrade sheet named for ambience. That
 * sheet is this one's own: the root frame stands above the providers of the
 * app's screens (AppFrame, Today).
 */
export function AmbienceSheet() {
  return (
    <UpgradeModalProvider>
      <AmbienceSheetHost />
    </UpgradeModalProvider>
  );
}

/**
 * Mounted on every screen, so it asks nothing until it opens: the reader's
 * Plus answer, the sounds and the player are read by what the open sheet
 * draws (the title's mark and the content below), not here.
 */
function AmbienceSheetHost() {
  const { t } = useTranslate();
  const { open, overPlayer } = useAmbienceSheet();

  // The six photographs, decoded once the app is idle, so the sheet's first
  // rise has every one whole (lib/ambience/warmPhotos.ts, build 97 note 10).
  useEffect(() => warmAmbiencePhotosWhenIdle(), []);

  // A link out of the sheet (the upgrade sheet's plans) leaves it behind.
  const pathname = usePathname();
  const firstPath = useRef(pathname);
  useEffect(() => {
    if (pathname === firstPath.current) return;
    firstPath.current = pathname;
    closeAmbience();
  }, [pathname]);

  return (
    <Sheet
      open={open}
      onClose={closeAmbience}
      title={t("ambience.title")}
      desktop
      layer={overPlayer ? "over-player" : undefined}
      titleExtra={<TitleMark />}
      bodyClassName="pt-1"
      // On a computer, a wide deck rather than a phone's column (his word, 2026-11-30: "make the
      // music player have its own unique design on website pc ... its too veritical and less
      // horizontal"): the six sounds in one row, the controls side by side above them.
      panelClassName="lg:max-w-[880px]"
    >
      <AmbienceSheetContent overPlayer={overPlayer} />
    </Sheet>
  );
}

/** The Plus mark beside the title, for a reader without Plus. */
function TitleMark() {
  return usePlusFeatures() === false ? <PlusMark /> : null;
}

/** Whether the app's player holds a track: re-renders when that changes, not with its clock. */
function useHasTrack(): boolean {
  return useSyncExternalStore(subscribeAudio, () => getAudioSnapshot().src !== null, () => false);
}

function AmbienceSheetContent({ overPlayer }: { overPlayer: boolean }) {
  const { t, locale } = useTranslate();

  // Drawn while the house sheet keeps it, its close included: Now Playing's
  // words rest under it until it has gone (lib/ambience/sheet.ts, build 97 note 10).
  useLayoutEffect(() => {
    markAmbienceDrawn(true);
    return () => markAmbienceDrawn(false);
  }, []);
  const ambience = useAmbience();
  const plus = usePlusFeatures();
  const upgrade = useUpgradeModal();
  const hasTrack = useHasTrack();

  const locked = plus === false;
  const pct = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });

  const choose = (track: AmbienceTrack) => {
    if (locked) {
      upgrade.open("ambience", { overPlayer });
      return;
    }
    // A sound playing, or still loading, stops; any other joins it (1.9), and
    // is the one offered next time.
    void layerAmbience(track.id, { remember: true });
  };
  // While nothing plays, the reader's last sound is marked, to find it again.
  const quiet = ambience.layers.length === 0 && !ambience.loading;

  // What a playing sound adds: the stage, the volume, while two play each
  // one's own (on its half of the stage), the balance against a voice, and
  // the sleep timer. Not for a reader without Plus, whose sounds are a
  // preview's (its own sheet has its own).
  const playing = ambience.layers.length > 0 && !locked;
  // The sounds as the reader chose them: those playing, and beside them one
  // still loading. A third sound takes the first's place at once and plays a
  // breath later, once loaded (Updates 28's walk, 2026-11-13).
  const sounding =
    playing && ambience.loading && !ambience.layers.includes(ambience.loading) ? [...ambience.layers, ambience.loading] : ambience.layers;
  // The stage's two places, kept while a sound leaves, so it leaves as it came.
  const [slots, setSlots] = useState<readonly AmbienceId[]>([]);
  if (playing && sounding.length > 0 && (sounding[0] !== slots[0] || (sounding[1] ?? slots[1]) !== slots[1])) {
    setSlots(sounding.length > 1 ? sounding.slice(0, 2) : [sounding[0], ...(slots[1] && slots[1] !== sounding[0] ? [slots[1]] : [])]);
  }
  const two = playing && sounding.length > 1;
  const tilesRef = useHoldStill<HTMLDivElement>();

  // The sounds stand at the sheet's foot, where the thumb is, and what a
  // playing sound adds opens above them on the house glide: the sheet grows
  // from its top, so a tile never moves under the finger (build 95, note 11's
  // walk: they rose 213 to 240px as a sound began, folded into note 22).
  return (
    <>
      <Glide open={playing}>
        <div className="mb-4 space-y-4 lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:items-start lg:gap-x-8 lg:space-y-0">
          {/* The place the sound is: its photograph, wide, drifting slowly while it plays. */}
          <AmbienceStage slots={slots} two={two} ambience={ambience} pct={pct} />

          <div className="space-y-3.5">
            {/* The volume for all that plays. */}
            <div className="flex items-center gap-3">
              <Volume size={18} level={ambience.volume === 0 ? "off" : ambience.volume < 0.5 ? "low" : "high"} className="shrink-0 text-paper/60" aria-hidden />
              <Slider
                value={ambience.volume}
                max={1}
                step={0.05}
                onChange={setAmbienceVolume}
                label={t("ambience.volume")}
                valueText={pct.format(ambience.volume)}
                className="min-w-0 flex-1"
              />
            </div>

            {/* The balance, while the app's player holds a reading or a chant:
                how far the sound steps back while the voice speaks. */}
            {hasTrack ? (
              <div className="flex items-center gap-3">
                <span className="shrink-0 font-sans text-caption text-paper/70">{t("ambience.balanceVoice")}</span>
                <Slider
                  value={ambience.balance}
                  max={1}
                  step={0.05}
                  onChange={setAmbienceBalance}
                  label={t("ambience.balance")}
                  valueText={`${t("ambience.balanceSound")} ${pct.format(ambience.balance)}`}
                  className="min-w-0 flex-1"
                />
                <span className="shrink-0 font-sans text-caption text-paper/70">{t("ambience.balanceSound")}</span>
              </div>
            ) : null}

            <SleepChoices />
          </div>
        </div>
      </Glide>

      {/* One playing: a second tile plays beside it (1.9). */}
      <Glide open={playing && sounding.length === 1}>
        <p className="pb-3 font-sans text-caption text-paper/55">{t("ambience.layerHint")}</p>
      </Glide>

      {/* The six sounds: three by two on a phone, one row on a computer. */}
      <div ref={tilesRef} className="grid grid-cols-3 gap-2 lg:grid-cols-6">
        {AMBIENCE_TRACKS.map((track) => {
          const lit = ambience.layers.includes(track.id);
          const loading = ambience.loading === track.id;
          // A reader without Plus meets the lock, never a failure line in its
          // place: a preview's sound that failed is not theirs to retry here
          // (build 95, note 11).
          const failed = !locked && ambience.failed === track.id;
          const last = quiet && !locked && !failed && ambience.last === track.id;
          const state = lit
            ? t("ambience.playing")
            : loading
              ? t("ambience.loading")
              : failed
                ? t(ambience.failedFor === "connection" ? "ambience.needsConnection" : "ambience.failed")
                : last
                  ? t("ambience.last")
                  : null;
          return (
            <SoundTile
              key={track.id}
              track={track}
              name={t(track.labelKey)}
              lit={lit || loading}
              last={last}
              locked={locked}
              state={state}
              onTap={() => choose(track)}
            />
          );
        })}
      </div>
    </>
  );
}

/**
 * The stage (2.0, build 102 note 1): the sound playing, as the place it is.
 * Its photograph wide across the sheet, cut large from the same original as
 * its tile's (lib/ambience/ambience.ts, stageSrc), drifting side to side at
 * one slow, steady speed while it plays and still while it loads; it comes
 * into focus as the sound begins. With two playing the stage is two halves,
 * each its sound's picture and, at its foot, that sound's own volume: the
 * picture says which, so its name is not said a second time over the tile's.
 * The halves part and meet on the house curve. Reduced motion holds it still.
 */
function AmbienceStage({
  slots,
  two,
  ambience,
  pct,
}: {
  slots: readonly AmbienceId[];
  two: boolean;
  ambience: ReturnType<typeof useAmbience>;
  pct: Intl.NumberFormat;
}) {
  const { t } = useTranslate();
  return (
    <div
      data-amb-stage=""
      data-two={two ? "" : undefined}
      className="amb-stage relative grid h-[168px] overflow-hidden rounded-[16px] bg-night lg:h-[184px]"
    >
      {slots.map((id, i) => {
        const track = getAmbienceTrack(id);
        if (!track) return null;
        const sounding = ambience.layers.includes(id);
        const level = ambience.levels[id] ?? DEFAULT_LEVEL;
        const shown = i === 0 || two;
        return (
          <div
            key={i}
            aria-hidden={shown ? undefined : true}
            inert={!shown}
            className={cn("amb-pane relative min-w-0 overflow-hidden", shown ? "opacity-100" : "opacity-0")}
          >
            <span
              className="amb-pane-picture absolute inset-0"
              style={{ backgroundColor: track.photo.ground }}
              data-mock-allow="palette"
              data-mock-why="the photograph's own colour, under it until it paints: a picture does not follow the palette"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a static export serves the bundled file as it is. */}
              <img
                key={track.id}
                src={stageSrc(track)}
                alt=""
                width={AMBIENCE_STAGE_SIZE.width}
                height={AMBIENCE_STAGE_SIZE.height}
                decoding="async"
                data-sounding={sounding ? "" : undefined}
                className="amb-drift absolute inset-0 h-full w-full object-cover"
                style={{ animationDelay: `${-i * 13}s` }}
              />
            </span>
            {/* While two play: this sound's own volume, at its half's foot, on the ground the picture fades into. */}
            <div className={cn("absolute inset-x-0 bottom-0 px-3 pb-2.5 motion-safe:transition-opacity motion-safe:duration-300", two ? "opacity-100" : "pointer-events-none opacity-0")}>
              <Slider
                value={level}
                max={1}
                step={0.05}
                onChange={(v) => setAmbienceLevel(id, v)}
                label={t(track.labelKey)}
                valueText={pct.format(level)}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/**
 * A part that opens and closes on the house glide (the grid's rows from none
 * to its own height, components/saints/MobileWorkPill.tsx's way); with the
 * app's motion off it is simply there. Closed, it is out of reach: inert and
 * hidden from a screen reader.
 */
function Glide({ open, className, children }: { open: boolean; className?: string; children: ReactNode }) {
  return (
    <div
      aria-hidden={open ? undefined : true}
      inert={!open}
      className={cn(
        "grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 motion-safe:ease-house",
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        className,
      )}
    >
      {/* Its clip reaches 8px past each side, so a slider's knob at either end is
          whole (it stands half past its track: at 100%, the default for each of
          two sounds, it was cut in half at the right edge). */}
      <div className="-mx-2 min-h-0 overflow-hidden px-2">{children}</div>
    </div>
  );
}

/**
 * Hold a part still on the screen while what stands above it in the sheet
 * grows or shrinks. A sheet stands on the screen's foot, so it grows upward
 * and the part, last in it, stays where it was; once the sheet is at its full
 * height and scrolls, what is added above would push the part down, so the
 * scroll takes it up, on every frame of a glide (lib/ui/holdAtEnd.ts: the
 * part keeps its distance from the scroll's end, set whole each frame, where
 * the first hold added each frame's step and lost what a whole pixel could
 * not hold).
 */
function useHoldStill<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    let scroller = el?.parentElement ?? null;
    while (scroller && !/(auto|scroll)/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement;
    if (!el || !scroller) return;
    const box = scroller;
    const hold = holdAtEnd(box);
    const watch = new ResizeObserver(hold.resized);
    for (const part of box.children) if (part !== el && !part.contains(el)) watch.observe(part);
    box.addEventListener("scroll", hold.scrolled, { passive: true });
    return () => {
      watch.disconnect();
      box.removeEventListener("scroll", hold.scrolled);
    };
  }, []);
  return ref;
}

/**
 * A sound's tile (build 95, note 22, his "I want each button to have a photo
 * of the corresponding aesthetic of the sound"; redrawn for 2.0, build 102
 * note 1): its photograph fills the tile and melts into the tile's own ground
 * at its foot by a mask (.amb-tile-picture), where its name and state stand,
 * so the words read on every palette and no bright line shows at the round
 * corners (lib/ui/__tests__/pictureCorners.test.ts). Playing, a ring of the
 * page's ink draws round it and the photograph brightens a step; the last
 * sound keeps a quieter ring. Its size never changes, so nothing moves.
 */
function SoundTile({
  track,
  name,
  lit,
  last,
  locked,
  state,
  onTap,
}: {
  track: AmbienceTrack;
  name: string;
  lit: boolean;
  last: boolean;
  locked: boolean;
  state: string | null;
  onTap: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onTap}
      aria-pressed={lit}
      data-ambience-tile={track.id}
      data-lit={lit ? "" : undefined}
      className={cn(
        "amb-tile tap-press relative flex aspect-square flex-col justify-end overflow-hidden rounded-[14px] bg-paper/[0.05] p-2.5 text-start text-paper",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper",
      )}
    >
      <AmbiencePhoto track={track} className="amb-tile-picture !absolute inset-0" />
      {/* The ring: drawn over the picture, inside the tile's edge. */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 rounded-[inherit] ring-inset motion-safe:transition-[box-shadow] motion-safe:duration-300",
          lit ? "ring-2 ring-paper" : last ? "ring-1 ring-paper/45" : "ring-1 ring-paper/10",
        )}
      />
      {locked ? (
        <span className="absolute end-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-night/70">
          <PlusLock size={12} className="opacity-80" />
        </span>
      ) : null}
      {/* The house's halo under the words, as on Discover's bands: a lit tile shows its picture whole,
          and the words keep their 4.5:1 on it in every palette (the first stills of note 1). */}
      <span className="words-halo relative block font-sans text-detail font-semibold leading-tight">{name}</span>
      {/* The state's line is always there, so the name never moves when a state comes or goes.
          It holds still: a pulse took "Loading" under 4.5:1 on 20 of the 21 palettes
          (lib/ambience/__tests__/loadingRatio.test.ts), so Loading is drawn as Playing is. */}
      <span className="words-halo words-halo-close relative mt-0.5 block font-sans text-caption leading-tight text-paper/90">{state ?? " "}</span>
    </button>
  );
}

/** Off, 15, 30 or 60 minutes: the one sleep timer, and how long it has left, as one track of four. */
function SleepChoices({ className }: { className?: string }) {
  const { t } = useTranslate();
  const sleep = useSleepTimer();
  const [now, setNow] = useState(() => Date.now());

  // The minutes left, kept current while the sheet is open.
  useEffect(() => {
    if (sleep.kind !== "minutes") return;
    const id = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(id);
  }, [sleep.kind]);

  const choices: { key: string; label: string; choice: SleepChoice }[] = [
    { key: "off", label: t("common.off"), choice: { kind: "off" } },
    ...SLEEPS.map((m) => ({ key: String(m), label: t("today.minRead", { count: m }), choice: { kind: "minutes", minutes: m } as SleepChoice })),
  ];

  return (
    <div className={className}>
      <div className="flex items-center gap-3">
        <Timer size={18} className="shrink-0 text-paper/60" aria-hidden />
        <div role="group" aria-label={t("player.sleep")} className="grid min-w-0 flex-1 grid-cols-4 gap-1 rounded-pill bg-paper/[0.05] p-1 ring-1 ring-inset ring-paper/10">
          {choices.map((c) => {
            const on = isChosen(sleep, c.choice);
            return (
              <button
                key={c.key}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setSleepTimer(c.choice);
                  setNow(Date.now());
                }}
                className={cn(
                  "tap-press inline-flex min-h-11 items-center justify-center rounded-pill px-1 font-sans text-detail font-semibold tabular-nums motion-safe:transition-colors motion-safe:duration-200",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper",
                  on ? "bg-paper text-night" : "text-paper/70 hover:text-paper",
                )}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>
      {/* Its line keeps its place while the timer is off, so choosing a time moves nothing (build 95, note 22). */}
      <p role="status" className={cn("mt-1.5 ps-[30px] font-sans text-caption text-paper/60", sleep.kind !== "minutes" && sleep.kind !== "end" && "invisible")}>
        {sleep.kind === "minutes" ? t("player.sleepIn", { count: minutesLeft(sleep, now) }) : sleep.kind === "end" ? t("player.sleepEnd") : " "}
      </p>
    </div>
  );
}
