"use client";

/**
 * A listing's video, in a player of the shop's own (his word, 2026-12-12, on the browser's player: "I
 * don't like the video player being an MP4. Like, I literally want a dedicated video player, and I want
 * it to show good"; docs/plans/v2.1/listing-video.md).
 *
 * At rest it is the product's photo with one round play button on it. Played, the film shows whole
 * (a tall clip stands in the square on its own still, softly blurred, never on black bars), and a slim
 * bar holds play, the time, the place in the film, the sound and full screen. The bar rests after a
 * moment of playing and comes back at a touch; with less motion asked, it comes and goes without fading.
 *
 * Nothing is fetched before the tap (preload none), the sound stays off until it is turned on, and the
 * clip loops, as a product's does. Every control is 44px to a finger, and every word is the shop's own
 * (the Play and Pause of the prayers' player, `shop.video*`).
 */

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Expand } from "@/components/ui/icons/Expand";
import { Pause } from "@/components/ui/icons/Pause";
import { Play } from "@/components/ui/icons/Play";
import { Volume } from "@/components/ui/icons/Volume";
import { useReducedMotion } from "@/lib/ui/motion";

/** Seconds as the player says them: 0:07, 1:24. */
export function clock(seconds: number): string {
  const s = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

const REST_MS = 2500;

export function ProductVideo({ src, poster = null }: { src: string; poster?: string | null }) {
  const { t } = useTranslate();
  const still = useReducedMotion();
  const frame = useRef<HTMLDivElement | null>(null);
  const film = useRef<HTMLVideoElement | null>(null);
  const timer = useRef<number | null>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [awake, setAwake] = useState(true);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  /** The bar shows, and rests again after a moment if the film is still playing. */
  function wake() {
    setAwake(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (film.current && !film.current.paused) setAwake(false);
    }, REST_MS);
  }

  async function toggle() {
    const v = film.current;
    if (!v) return;
    if (v.paused) {
      setStarted(true);
      try {
        await v.play();
      } catch {
        /* the browser refused: the play button stays, and a second tap tries again */
      }
      wake();
    } else {
      v.pause();
      setAwake(true);
    }
  }

  function seek(to: number) {
    const v = film.current;
    if (!v || !Number.isFinite(to)) return;
    v.currentTime = to;
    setTime(to);
    wake();
  }

  function sound() {
    const v = film.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    wake();
  }

  function fullScreen() {
    const box = frame.current;
    const v = film.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (box?.requestFullscreen) void box.requestFullscreen().catch(() => v?.webkitEnterFullscreen?.());
    else v?.webkitEnterFullscreen?.();
  }

  const shown = awake || !playing;
  const fill = length > 0 ? Math.min(100, (time / length) * 100) : 0;
  const fade = still ? "" : "transition-opacity duration-200 ease-[cubic-bezier(0.2,0,0,1)]";

  return (
    <div
      ref={frame}
      // No ground of its own: like the photos beside it, it stands on the gallery's vitrine. A solid one
      // showed as a line where the track's rounding leaves half a pixel between slides.
      // A container, so a narrow player (the admin's small boxes) drops its two times and the scrubber keeps
      // its room: at 192px the times crowded it until its dot sat on the length (his screenshot, 2026-12-12).
      className="@container relative h-full w-full overflow-hidden"
      onPointerMove={() => {
        if (playing) wake();
      }}
    >
      {/* The still behind the film, softly blurred, so a tall clip stands in the square without black bars.
          A plain picture: in the admin the still can be a seller's photo, on a host the image loader refuses. */}
      {poster ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={poster} alt="" aria-hidden referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-50 blur-2xl" />
      ) : null}
      <video
        ref={film}
        src={src}
        poster={poster ?? undefined}
        preload="none"
        playsInline
        muted
        loop
        aria-label={t("shop.video")}
        onClick={() => (shown ? void toggle() : wake())}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setLength(e.currentTarget.duration)}
        className="absolute inset-0 h-full w-full object-contain"
      />

      {!started ? (
        <button type="button" onClick={() => void toggle()} aria-label={t("prayers.play")} className="absolute inset-0 grid place-items-center">
          <span className="grid size-16 place-items-center rounded-full bg-night/60 text-paper ring-1 ring-inset ring-paper/25 backdrop-blur-md">
            <Play size={26} centered />
          </span>
        </button>
      ) : (
        <div
          className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/90 via-night/45 to-transparent px-1.5 pb-1.5 pt-12 ${fade}`}
          style={{ opacity: shown ? 1 : 0, pointerEvents: shown ? "auto" : "none" }}
        >
          <div className="flex items-center gap-0.5 text-paper">
            <button
              type="button"
              onClick={() => void toggle()}
              aria-label={playing ? t("prayers.pause") : t("prayers.play")}
              className="grid size-11 shrink-0 place-items-center rounded-full"
            >
              {playing ? <Pause size={18} /> : <Play size={18} centered />}
            </button>
            <span className="hidden w-10 shrink-0 text-center font-sans text-caption tabular-nums text-paper/90 @min-[280px]:block">{clock(time)}</span>
            <input
              type="range"
              min={0}
              max={length || 0}
              step={0.05}
              value={Math.min(time, length || 0)}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label={t("shop.videoPosition")}
              aria-valuetext={`${clock(time)} / ${clock(length)}`}
              style={{ "--filled": `${fill}%` } as CSSProperties}
              className={
                "h-11 min-w-12 flex-1 cursor-pointer appearance-none bg-transparent " +
                "[&::-webkit-slider-runnable-track]:h-[3px] [&::-webkit-slider-runnable-track]:rounded-full " +
                "[&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--color-paper)_var(--filled),color-mix(in_oklab,var(--color-paper),transparent_68%)_var(--filled))] " +
                "[&::-webkit-slider-thumb]:-mt-[5.5px] [&::-webkit-slider-thumb]:size-3.5 [&::-webkit-slider-thumb]:appearance-none " +
                "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-paper " +
                "[&::-moz-range-track]:h-[3px] [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-paper/30 " +
                "[&::-moz-range-progress]:h-[3px] [&::-moz-range-progress]:rounded-full [&::-moz-range-progress]:bg-paper " +
                "[&::-moz-range-thumb]:size-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-paper"
              }
            />
            <span className="hidden w-10 shrink-0 text-center font-sans text-caption tabular-nums text-paper/70 @min-[280px]:block">{clock(length)}</span>
            <button
              type="button"
              onClick={sound}
              aria-label={t("shop.videoSound")}
              aria-pressed={!muted}
              className="grid size-11 shrink-0 place-items-center rounded-full"
            >
              <Volume level={muted ? "off" : "high"} size={20} />
            </button>
            <button type="button" onClick={fullScreen} aria-label={t("shop.videoFullScreen")} className="grid size-11 shrink-0 place-items-center rounded-full">
              <Expand size={19} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
