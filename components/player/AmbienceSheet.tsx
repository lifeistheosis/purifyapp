"use client";

import { usePathname } from "next/navigation";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";

import { PlusLock, PlusMark } from "@/components/billing/PlusMark";
import { UpgradeModalProvider, useUpgradeModal } from "@/components/billing/UpgradeModal";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Sheet } from "@/components/ui/Sheet";
import { Slider } from "@/components/ui/Slider";
import { Pause } from "@/components/ui/icons/Pause";
import { Play } from "@/components/ui/icons/Play";
import { Timer } from "@/components/ui/icons/Timer";
import { Volume } from "@/components/ui/icons/Volume";
import { AMBIENCE_TRACKS, getAmbienceTrack, SMALL_PICTURE_SIZE, type AmbienceTrack } from "@/lib/ambience/ambience";
import { DEFAULT_LEVEL, layerAmbience, playAmbience, playTogether, setAmbienceBalance, setAmbienceLevel, setAmbienceVolume, useAmbiencePart } from "@/lib/ambience/player";
import { closeAmbience, markAmbienceDrawn, useAmbienceSheet } from "@/lib/ambience/sheet";
import { restingSounds, shownSounds, tallestWords, type Shown } from "@/lib/ambience/stage";
import { warmAmbiencePhotosWhenIdle, warmForStage } from "@/lib/ambience/warmPhotos";
import { cn } from "@/lib/cn";
import { usePlusFeatures } from "@/lib/entitlements/usePlusFeatures";
import { isChosen, minutesLeft, setSleepTimer, useSleepTimer, type SleepChoice } from "@/lib/player/sleep";
import { getAudioSnapshot, subscribeAudio } from "@/lib/prayers/persistentAudioStore";

import css from "./ambience.module.css";
import { AmbienceStage } from "./AmbienceStage";

/** The sleep timer's choices here: the ambience runs for an evening, not a track. */
const SLEEPS = [15, 30, 60];

const THERE = AMBIENCE_TRACKS.map((t) => t.id);

/**
 * The ambience sheet, drawn anew for note N36 and N37 (2.1; from 1.7 it was
 * six tiles in a grid, and what a playing sound added opened above them and
 * pushed them down a phone's screen). From its top:
 *
 *  - the stage: the sound as the place it is, a painting, whole
 *    (./AmbienceStage.tsx); two sounds are two paintings side by side;
 *  - what it is, where it was recorded, and one round button that plays it
 *    and stops it. What plays is what the reader last had, one sound or two;
 *  - every sound as a small painting. A tap plays it, and a second joins the
 *    first (1.9); a tap on one that plays stops it;
 *  - the volume, the balance against the reading voice while the app's player
 *    holds one, and the sleep timer shared with everything that plays
 *    (lib/player/sleep.ts).
 *
 * All of it is there from the first, so nothing opens, grows or moves under a
 * finger but the paintings. Each part reads its own part of the player
 * (useAmbiencePart), so a slider's step draws the slider alone.
 *
 * Opened from the sound button by the chapter pager, Now Playing (over it),
 * the mini player and the reader's settings, and mounted once in the root
 * frame, so it opens over Today too. Ambience is Plus: a reader without it
 * sees every sound, with the Plus mark by the title and its padlock on the
 * button, and a tap opens the upgrade sheet named for ambience. That sheet is
 * this one's own: the root frame stands above the providers of the app's
 * screens (AppFrame, Today).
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

  // The pictures, decoded once the app is idle, so the sheet's first rise has
  // every one whole (lib/ambience/warmPhotos.ts, build 97 note 10).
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
      // It fits the screen whole, so it rises to its own height at once.
      openFull
      layer={overPlayer ? "over-player" : undefined}
      titleExtra={<TitleMark />}
      bodyClassName="pt-1"
      // On a computer, a wide deck rather than a phone's column (his word, 2026-11-30: "make the
      // music player have its own unique design on website pc ... its too veritical and less
      // horizontal"): the stage on one side, the sounds and the dials on the other.
      panelClassName={css.panel}
    >
      <AmbienceSheetContent overPlayer={overPlayer} />
    </Sheet>
  );
}

/** The Plus mark beside the title, for a reader without Plus. */
function TitleMark() {
  return usePlusFeatures() === false ? <PlusMark className="mt-2" /> : null;
}

/** Whether the app's player holds a track: re-renders when that changes, not with its clock. */
function useHasTrack(): boolean {
  return useSyncExternalStore(subscribeAudio, () => getAudioSnapshot().src !== null, () => false);
}

function usePercent(): (v: number) => string {
  const { locale } = useTranslate();
  return useMemo(() => {
    const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
    return (v: number) => percent.format(v);
  }, [locale]);
}

function AmbienceSheetContent({ overPlayer }: { overPlayer: boolean }) {
  const { t } = useTranslate();
  const upgrade = useUpgradeModal();
  const hasTrack = useHasTrack();
  const locked = usePlusFeatures() === false;
  const room = useRef<HTMLDivElement>(null);

  // Drawn while the house sheet keeps it, its close included: Now Playing's
  // words rest under it until it has gone (lib/ambience/sheet.ts, build 97 note 10).
  useLayoutEffect(() => {
    markAmbienceDrawn(true);
    return () => markAmbienceDrawn(false);
  }, []);

  const layers = useAmbiencePart((s) => s.layers);
  const loading = useAmbiencePart((s) => s.loading);
  const coming = useAmbiencePart((s) => s.coming);
  const failed = useAmbiencePart((s) => s.failed);
  const chosen = useAmbiencePart((s) => s.chosen);
  const [hour] = useState(() => new Date().getHours());

  // A reader without Plus meets the sound and the lock, never what a preview's sound is doing
  // or a failure that is not theirs to try again (build 95, note 11).
  const shown = useMemo<Shown>(() => {
    const rest = restingSounds(chosen, hour, THERE);
    return locked ? rest.slice(0, 1) : shownSounds({ layers, loading, coming, failed }, rest);
  }, [chosen, hour, locked, layers, loading, coming, failed]);
  const on = !locked && (layers.length > 0 || loading !== null);

  const ask = useCallback(() => upgrade.open("ambience", { overPlayer }), [upgrade, overPlayer]);
  const choose = useCallback(
    (track: AmbienceTrack) => {
      if (locked) {
        ask();
        return;
      }
      // A sound playing, or still loading, stops; any other joins it (1.9), and
      // is the one offered next time.
      void layerAmbience(track.id, { remember: true });
    },
    [locked, ask],
  );
  const turn = () => {
    if (locked) ask();
    else if (on) void playAmbience(null);
    else void playTogether(shown, { remember: true });
  };

  return (
    // Ten in two rows of five; the six a reader has until Ven has heard the other four, in one.
    <div ref={room} className={css.room} data-ambience-room="" data-rows={AMBIENCE_TRACKS.length > 6 ? 2 : 1} data-voice={hasTrack && !locked ? "" : undefined} data-locked={locked ? "" : undefined}>
      <div className={css.half}>
        <AmbienceStage shown={shown} room={room} />
        <div className={css.now}>
          <Said shown={shown} locked={locked} />
          <button
            type="button"
            onClick={turn}
            aria-label={locked ? `${t("prayers.play")}, ${t("plus.badge")}` : on ? t("ambience.stop") : t("prayers.play")}
            data-ambience-play={locked ? "locked" : on ? "on" : "off"}
            className={cn("tap-press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink", css.round)}
          >
            {locked ? (
              <PlusLock size={21} />
            ) : (
              <>
                <Play size={22} centered data-off={on ? "" : undefined} />
                <Pause size={22} data-off={on ? undefined : ""} />
              </>
            )}
          </button>
        </div>
      </div>

      <div className={css.half}>
        <div role="group" aria-label={t("ambience.title")} className={css.sounds} style={{ "--across": AMBIENCE_TRACKS.length > 6 ? 5 : 6 } as CSSProperties}>
          {AMBIENCE_TRACKS.map((track) => (
            <Sound
              key={track.id}
              track={track}
              lit={!locked && (layers.includes(track.id) || loading === track.id || coming === track.id)}
              stands={shown.includes(track.id)}
              onTap={choose}
            />
          ))}
        </div>
        {locked ? null : (
          <div className={css.dials}>
            <VolumeDial />
            {/* While the app's player holds a reading or a chant: how far the sound steps back while the voice speaks. */}
            {hasTrack ? <BalanceDial /> : null}
            <SleepChoices />
          </div>
        )}
      </div>
    </div>
  );
}

/** Three bars beside the name of what sounds. */
function Bars() {
  return (
    <span aria-hidden className={css.bars}>
      <i />
      <i />
      <i />
    </span>
  );
}

/**
 * What stands on the stage: one sound's name and a line about it, or two with
 * a volume for each. The line gives its place to what the sound is doing (on
 * its way, or not to be had), and once, before the reader has had two at once,
 * to the word that they can. The longest of these lie unseen in the same place
 * (lib/ambience/stage.ts, tallestWords), so the row is as tall as the tallest
 * of them and never changes: three, not one of every sound's, for all a sheet
 * holds is measured as it begins to rise.
 */
function Said({ shown, locked }: { shown: Shown; locked: boolean }) {
  const { t } = useTranslate();
  const layers = useAmbiencePart((s) => s.layers);
  const loading = useAmbiencePart((s) => s.loading);
  const failed = useAmbiencePart((s) => s.failed);
  const failedFor = useAmbiencePart((s) => s.failedFor);
  const paired = useAmbiencePart((s) => s.paired);

  const tallest = useMemo(() => tallestWords(AMBIENCE_TRACKS.map((track) => [t(track.labelKey), t(track.lineKey)] as const), t("ambienceNew.another")), [t]);

  const tracks = shown.flatMap((id) => getAmbienceTrack(id) ?? []);
  const first = tracks[0];
  const missing = !locked && failed ? t(failedFor === "connection" ? "ambience.needsConnection" : "ambience.failed") : null;

  let line = "";
  if (first) {
    if (locked) line = t(first.lineKey);
    else if (missing && failed === first.id) line = missing;
    else if (missing) line = `${t(getAmbienceTrack(failed)?.shortKey ?? "")} · ${missing}`;
    else if (loading === first.id) line = t("ambience.loading");
    else if (layers.length === 1 && !paired) line = t("ambienceNew.another");
    else line = t(first.lineKey);
  }

  return (
    <div className={css.said} data-ambience-said="" data-playing={locked ? undefined : layers.join(" ") || undefined}>
      {tallest.map(([name, line]) => (
        <div key={`${name} ${line}`} aria-hidden className={css.reserve}>
          <p className="ui-heading">{name}</p>
          <p className="ui-line mt-0.5">{line}</p>
        </div>
      ))}
      {tracks.length > 1 ? (
        <div className={css.two}>
          {tracks.map((track) => (
            <Half key={track.id} track={track} sounds={layers.includes(track.id)} state={loading === track.id ? t("ambience.loading") : null} />
          ))}
        </div>
      ) : first ? (
        <Words name={t(first.labelKey)} line={line} sounds={!locked && layers.includes(first.id)} />
      ) : null}
    </div>
  );
}

function Words({ name, line, sounds }: { name: string; line: string; sounds: boolean }) {
  return (
    <div>
      <p className={cn("ui-heading", css.name)}>
        <span className="min-w-0">{name}</span>
        {sounds ? <Bars /> : null}
      </p>
      <p role="status" className="ui-line mt-0.5">
        {line}
      </p>
    </div>
  );
}

/** One of two: its name, and its own volume under it. */
function Half({ track, sounds, state }: { track: AmbienceTrack; sounds: boolean; state: string | null }) {
  const { t } = useTranslate();
  const percent = usePercent();
  const level = useAmbiencePart((s) => s.levels[track.id]) ?? DEFAULT_LEVEL;
  return (
    <div className="min-w-0">
      <p className={css.title}>
        <span className="min-w-0">{t(track.shortKey)}</span>
        {sounds ? <Bars /> : state ? <span className="ui-caption font-normal">{state}</span> : null}
      </p>
      <Slider value={level} max={1} step={0.05} onChange={(v) => setAmbienceLevel(track.id, v)} label={t(track.labelKey)} valueText={percent(level)} className={css.level} />
    </div>
  );
}

/** A sound, small: its painting, ringed while it plays, and one word. */
const Sound = memo(function Sound({ track, lit, stands, onTap }: { track: AmbienceTrack; lit: boolean; stands: boolean; onTap: (track: AmbienceTrack) => void }) {
  const { t } = useTranslate();
  const { picture } = track;
  return (
    <button
      type="button"
      onClick={() => onTap(track)}
      // The large picture starts as the finger comes down, and the stage has it as the finger leaves.
      onPointerDown={() => warmForStage(track)}
      aria-pressed={lit}
      aria-label={t(track.labelKey)}
      data-ambience-tile={track.id}
      data-stands={stands ? "" : undefined}
      className={cn("tap-press focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink", css.sound)}
    >
      <span
        data-small=""
        className={css.small}
        style={{ backgroundColor: picture.ground }}
        data-mock-allow="palette"
        data-mock-why="the painting's own color, under it until it paints: a picture does not follow the palette"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- a static export serves the carried file as it is. */}
        <img src={picture.small} alt="" width={SMALL_PICTURE_SIZE.width} height={SMALL_PICTURE_SIZE.height} decoding="sync" className={css.painting} />
      </span>
      <span className={css.called}>{t(track.shortKey)}</span>
    </button>
  );
});

/** The volume for all that plays. */
function VolumeDial() {
  const { t } = useTranslate();
  const percent = usePercent();
  const volume = useAmbiencePart((s) => s.volume);
  return (
    <div className={css.dial}>
      <Volume size={20} level={volume === 0 ? "off" : volume < 0.5 ? "low" : "high"} />
      <Slider value={volume} max={1} step={0.05} onChange={setAmbienceVolume} label={t("ambience.volume")} valueText={percent(volume)} />
    </div>
  );
}

function BalanceDial() {
  const { t } = useTranslate();
  const percent = usePercent();
  const balance = useAmbiencePart((s) => s.balance);
  return (
    <div className={css.dial}>
      <span className="ui-caption shrink-0">{t("ambience.balanceVoice")}</span>
      <Slider value={balance} max={1} step={0.05} onChange={setAmbienceBalance} label={t("ambience.balance")} valueText={`${t("ambience.balanceSound")} ${percent(balance)}`} />
      <span className="ui-caption shrink-0">{t("ambience.balanceSound")}</span>
    </div>
  );
}

/** Off, 15, 30 or 60 minutes: the one sleep timer, and how long it has left. */
function SleepChoices() {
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
    <div>
      <div className={css.dial}>
        <Timer size={20} />
        <div role="group" aria-label={t("player.sleep")} className="ui-choice">
          {choices.map((c) => (
            <button
              key={c.key}
              type="button"
              aria-pressed={isChosen(sleep, c.choice)}
              onClick={() => {
                setSleepTimer(c.choice);
                setNow(Date.now());
              }}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
      {/* Its line keeps its place while the timer is off, so choosing a time moves nothing. */}
      <p role="status" className={cn("ui-caption", css.left)}>
        {sleep.kind === "minutes" ? t("player.sleepIn", { count: minutesLeft(sleep, now) }) : sleep.kind === "end" ? t("player.sleepEnd") : null}
      </p>
    </div>
  );
}
