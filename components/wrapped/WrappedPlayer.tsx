"use client";

// Purify Wrapped on the screen (N85): the stones behind, a thin track for each scene at the top, the words under the
// picture. It is the system's "story" (docs/plans/update-notes/system/system.md, 5), and it goes on by itself: a tap goes
// on at once, a tap at the start side goes back, a finger held stops it, and so does the button beside the cross.
//
// The stones are drawn by lib/wrapped/play.ts, which tells React when a scene changes and never for a frame. What they
// spell out is said in words too, for who hears the screen.

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Close } from "@/components/ui/icons/Close";
import { Pause } from "@/components/ui/icons/Pause";
import { Play as PlayIcon } from "@/components/ui/icons/Play";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { isSlowDevice } from "@/lib/ui/deviceSpeed";
import { useEscape } from "@/lib/ui/escape";
import { focusablesIn, nextIndex } from "@/lib/ui/focusTrap";
import { haptic } from "@/lib/ui/motion";
import { lockBodyScroll, setOverlayOpen, unlockBodyScroll } from "@/lib/ui/overlay";
import { stoneColors } from "@/lib/wrapped/colors";
import { useStandsStill } from "@/lib/wrapped/motion";
import { Play, roomOf, type Place } from "@/lib/wrapped/play";
import type { Scene } from "@/lib/wrapped/story";

import "./wrapped.css";

/** A press shorter than this is a tap; longer, and it is a finger that holds the story. */
const TAP_MS = 220;

export function WrappedPlayer({ story, onClose, end }: { story: readonly Scene[]; onClose: () => void; end?: ReactNode }) {
  const { t } = useTranslate();
  const root = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const tracks = useRef<HTMLDivElement>(null);
  const play = useRef<Play | null>(null);
  const [place, setPlace] = useState<Place>({ scene: 0, beat: 0 });
  const [paused, setPaused] = useState(false);
  const still = useStandsStill();

  useEscape(true, onClose);
  useAndroidBack(true, onClose);
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null;
    setOverlayOpen(true);
    lockBodyScroll();
    root.current?.focus({ preventScroll: true });
    return () => {
      setOverlayOpen(false);
      unlockBodyScroll();
      back?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const el = root.current;
    const box = room.current;
    if (!el || !box) return;
    // A canvas of its own each time: one that has let go of the phone's graphics chip gets it no second time.
    const canvas = document.createElement("canvas");
    canvas.className = "wrapped-wall";
    canvas.setAttribute("aria-hidden", "true");
    el.prepend(canvas);
    const fills = [...(tracks.current?.querySelectorAll<HTMLElement>("b") ?? [])];
    const p = new Play({
      canvas,
      story,
      family: getComputedStyle(el).fontFamily,
      colors: stoneColors(el),
      still,
      slow: isSlowDevice(),
      onPlace: setPlace,
      onFill: (scene, share) => fills[scene]?.style.setProperty("transform", `scaleX(${share})`),
      onTick: haptic,
    });
    play.current = p;
    let gone = false;
    const measure = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (!gone && el.clientWidth) p.measure(roomOf({ width: el.clientWidth, height: el.clientHeight }, box.getBoundingClientRect(), dpr));
    };
    // The stones are laid after the letters, so the letters have to be there.
    void document.fonts.load(`850 100px ${getComputedStyle(el).fontFamily}`, "0123456789").catch(() => {}).then(measure);
    const watch = new ResizeObserver(() => {
      if (play.current?.measured) measure();
    });
    watch.observe(el);
    return () => {
      gone = true;
      watch.disconnect();
      p.stop();
      canvas.remove();
      play.current = null;
    };
  }, [story, still]);

  useEffect(() => play.current?.hold("button", paused), [paused, story, still]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const stops = root.current ? focusablesIn(root.current) : [];
      const on = document.activeElement as HTMLElement;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") play.current?.step((e.key === "ArrowRight") === (document.documentElement.dir !== "rtl") ? 1 : -1);
      else if (e.key === " " && !stops.includes(on)) {
        e.preventDefault();
        setPaused((was) => !was);
      } else if (e.key === "Enter" && !stops.includes(on)) play.current?.step(1);
      else if (e.key === "Tab") {
        e.preventDefault();
        stops[nextIndex(stops.length, stops.indexOf(on), e.shiftKey)]?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const press = useRef<{ at: number; id: number } | null>(null);
  const down = (e: PointerEvent) => {
    if ((e.target as Element).closest("a, button, [data-own-touch]") || press.current) return;
    press.current = { at: e.timeStamp, id: e.pointerId };
    play.current?.hold("finger", true);
  };
  const up = (e: PointerEvent, tap: boolean) => {
    if (press.current?.id !== e.pointerId) return;
    const short = e.timeStamp - press.current.at < TAP_MS;
    press.current = null;
    play.current?.hold("finger", false);
    if (!tap || !short || !root.current) return;
    const share = e.clientX / root.current.clientWidth;
    play.current?.step((document.documentElement.dir === "rtl" ? 1 - share : share) < 0.3 ? -1 : 1);
  };

  const scene = story[place.scene] ?? story[0];
  const beat = scene.beats[place.beat] ?? scene.beats[0];
  const last = place.scene === story.length - 1;
  const clock = !still && !(last && place.beat === scene.beats.length - 1);

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={t("wrappedNew.name")}
      tabIndex={-1}
      data-scene={scene.id}
      data-held={paused || undefined}
      data-still={still || undefined}
      className="wrapped dark-island"
      onPointerDown={down}
      onPointerUp={(e) => up(e, true)}
      onPointerCancel={(e) => up(e, false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="wrapped-top">
        <div ref={tracks} className="ui-track" aria-hidden="true">
          {story.map((s) => (
            <i key={s.id}>
              <b />
            </i>
          ))}
        </div>
        <div className="wrapped-ways">
          {clock ? (
            <button type="button" className="ui-icon" aria-label={t(paused ? "wrappedNew.goOn" : "wrappedNew.stop")} onClick={() => setPaused((was) => !was)}>
              {paused ? <PlayIcon size={20} centered /> : <Pause size={20} />}
            </button>
          ) : null}
          <button type="button" className="ui-icon" aria-label={t("wrappedNew.close")} onClick={onClose}>
            <Close size={24} />
          </button>
        </div>
      </div>
      <div ref={room} className="wrapped-room" />
      <div className="wrapped-words" aria-live="polite">
        {beat.words ? (
          <div key={`${place.scene}.${place.beat}`} className="wrapped-say" style={{ animationDelay: still ? "0ms" : `${Math.round(beat.ms * 0.62)}ms` }}>
            <h2 className="wrapped-head">
              {beat.words.spoken ? <span className="sr-only">{beat.words.spoken} </span> : null}
              {beat.words.head}
            </h2>
            {beat.words.line ? <p className="wrapped-line">{beat.words.line}</p> : null}
          </div>
        ) : null}
        {last ? end : null}
      </div>
    </div>,
    document.body,
  );
}
