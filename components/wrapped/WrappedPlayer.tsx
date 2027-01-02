"use client";

// Purify Wrapped on the screen (N85): the stones behind, a thin track for each scene at the top, the words under the
// picture. It is the system's "story" (docs/plans/update-notes/system/system.md, 5), and it goes on by itself: a tap goes
// on at once, a tap at the start side goes back, a finger held stops it, and so does the button beside the cross.
//
// The stones are drawn by lib/wrapped/play.ts, which tells React when a scene changes and never for a frame. What they
// spell out is said in words too, for who hears the screen. An icon, the cross, a verse and a badge are never made of
// stones: each stands over them in its own place, in one piece (./WrappedOver.tsx).

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Close } from "@/components/ui/icons/Close";
import { Pause } from "@/components/ui/icons/Pause";
import { Play as PlayIcon } from "@/components/ui/icons/Play";
import { Repeat } from "@/components/ui/icons/Repeat";
import { useAndroidBack } from "@/lib/platform/useAndroidBack";
import { MARBLE } from "@/lib/reader/marble";
import { isSlowDevice } from "@/lib/ui/deviceSpeed";
import { useEscape } from "@/lib/ui/escape";
import { focusablesIn, nextIndex } from "@/lib/ui/focusTrap";
import { haptic } from "@/lib/ui/motion";
import { lockBodyScroll, setOverlayOpen, unlockBodyScroll } from "@/lib/ui/overlay";
import { onPhoneLetters } from "@/lib/ui/phoneLetters";
import { stoneColors } from "@/lib/wrapped/colors";
import { useStandsStill } from "@/lib/wrapped/motion";
import { Play, roomOf, type Place } from "@/lib/wrapped/play";
import type { Beat, Scene } from "@/lib/wrapped/story";
import { eyeOf } from "@/lib/wrapped/stones/flight";

import { fit } from "./fit";
import { WrappedOver } from "./WrappedOver";
import "./wrapped.css";

/** A press shorter than this is a tap; longer, and it is a finger that holds the story. So is one that went further than this. */
const TAP_MS = 220;
const TAP_FAR = 14;

const START: Place = { scene: 0, beat: 0 };
const nameOf = (p: Place) => `${p.scene}.${p.beat}`;

/** The wall's own look: dark, as a saint's story is, or the white page of 2026 Marble, which the story ends on. */
function dress(el: HTMLElement, day: boolean): void {
  el.classList.toggle("dark-island", !day);
  el.toggleAttribute("data-light-island", day);
  if (day) el.dataset.tile = MARBLE;
  else delete el.dataset.tile;
}

type Props = {
  story: readonly Scene[];
  /** The story has all its scenes. Until then it is the first stone, which waits (lib/wrapped/story.ts, waiting). */
  whole: boolean;
  /** It is on its way out: the page under it comes through. */
  leaves: boolean;
  onClose: () => void;
  /** What stands under the last words. */
  end: ReactNode;
};

export function WrappedPlayer({ story, whole, leaves, onClose, end }: Props) {
  const { t } = useTranslate();
  const root = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const tracks = useRef<HTMLDivElement>(null);
  const play = useRef<Play | null>(null);
  const telling = useRef(story);
  // Where the story is, and where it just was: those words go as the others come. And how long the wall turns before that.
  const [[place, was, before], setPlaces] = useState<[Place, Place | null, number]>([START, null, 0]);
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
    const layer = over.current;
    if (!el || !box || !layer) return;
    // A canvas of its own each time: one that has let go of the phone's graphics chip gets it no second time.
    const canvas = document.createElement("canvas");
    canvas.className = "wrapped-wall";
    canvas.setAttribute("aria-hidden", "true");
    el.prepend(canvas);
    dress(el, false);
    const p = new Play({
      canvas,
      over: layer,
      story: telling.current,
      family: getComputedStyle(el).fontFamily,
      colorsOf: (day) => {
        const now = !el.classList.contains("dark-island");
        dress(el, day);
        const colors = stoneColors(el);
        dress(el, now);
        return colors;
      },
      onDay: (day, on) => {
        dress(el, day);
        if (!on) delete el.dataset.turns;
      },
      still,
      slow: isSlowDevice(),
      onPlace: (now, before) => {
        for (const say of el.querySelectorAll<HTMLElement>(".wrapped-say")) say.style.setProperty("--from", getComputedStyle(say).opacity);
        el.toggleAttribute("data-turns", before > 0);
        setPlaces(([last]) => (nameOf(last) === nameOf(now) ? [now, null, before] : [now, last, before]));
      },
      onFill: (scene, share) => (tracks.current?.children[scene]?.firstElementChild as HTMLElement | undefined)?.style.setProperty("transform", `scaleX(${share})`),
      onTick: haptic,
    });
    play.current = p;
    let gone = false;
    const measure = () => {
      if (gone || !el.clientWidth) return;
      const r = roomOf({ width: el.clientWidth, height: el.clientHeight }, box.getBoundingClientRect(), Math.min(2, window.devicePixelRatio || 1));
      // What stands over the stones stands in the same box, at the same size, and is turned about the same point.
      for (const [name, px] of Object.entries({ k: r.k, x: r.x, y: r.y, cx: r.stage.cx, cy: r.stage.cy, eye: eyeOf(r.stage) })) layer.style.setProperty(`--box-${name}`, `${px}px`);
      fit(el);
      p.measure(r);
    };
    // The stones are laid after the letters, so the letters have to be there.
    void document.fonts.load(`850 100px ${getComputedStyle(el).fontFamily}`, "0123456789").catch(() => {}).then(measure);
    const watch = new ResizeObserver(() => {
      if (play.current?.measured) measure();
    });
    watch.observe(el);
    const letters = onPhoneLetters(measure);
    return () => {
      gone = true;
      letters();
      watch.disconnect();
      p.stop();
      canvas.remove();
      play.current = null;
    };
  }, [still]);

  useEffect(() => {
    telling.current = story;
    play.current?.tell(story);
  }, [story]);
  useEffect(() => play.current?.hold("button", paused), [paused, still]);
  useLayoutEffect(() => {
    if (root.current) fit(root.current);
    // Who goes by the keyboard had stood on a button that this scene has not.
    if (document.activeElement === document.body) root.current?.focus({ preventScroll: true });
  }, [place, story, end]);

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

  const press = useRef<{ at: number; id: number; x: number; y: number } | null>(null);
  const down = (e: PointerEvent) => {
    if ((e.target as Element).closest("a, button, [data-own-touch]") || press.current) return;
    press.current = { at: e.timeStamp, id: e.pointerId, x: e.clientX, y: e.clientY };
    play.current?.hold("finger", true);
    play.current?.touch(e.clientX, e.clientY);
  };
  const move = (e: PointerEvent) => {
    if (press.current?.id === e.pointerId) play.current?.touch(e.clientX, e.clientY);
  };
  const up = (e: PointerEvent, tap: boolean) => {
    if (press.current?.id !== e.pointerId) return;
    const { at, x, y } = press.current;
    const short = e.timeStamp - at < TAP_MS && Math.hypot(e.clientX - x, e.clientY - y) < TAP_FAR;
    press.current = null;
    play.current?.hold("finger", false);
    play.current?.letGo();
    if (!tap || !short || !root.current) return;
    const share = e.clientX / root.current.clientWidth;
    play.current?.step((document.documentElement.dir === "rtl" ? 1 - share : share) < 0.3 ? -1 : 1);
  };

  const scene = story[place.scene] ?? story[0];
  const last = place.scene === story.length - 1 && place.beat === scene.beats.length - 1;
  const clock = !still && !last;
  /** When something comes, in the flight to a picture. On the white page the stones cross the whole of it, the words' place
   *  too: there it comes when nearly all of them lie. */
  const after = ({ ms, day }: Beat, share: number) => `${Math.round(before + ms * (day ? 0.66 + share * 0.34 : share))}ms`;
  const shown = [was && !still ? was : null, place].flatMap((p) => {
    const beat = p && story[p.scene]?.beats[p.beat];
    return beat ? [{ name: nameOf(p), beat, goes: p === was }] : [];
  });

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={t("wrappedNew.name")}
      tabIndex={-1}
      data-scene={scene.id}
      data-place={nameOf(place)}
      data-held={paused || undefined}
      data-still={still || undefined}
      data-leaves={leaves || undefined}
      className="wrapped dark-island"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={(e) => up(e, true)}
      onPointerCancel={(e) => up(e, false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="wrapped-top">
        <div ref={tracks} className="ui-track" aria-hidden="true" data-waits={!whole || undefined}>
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
          ) : last && whole ? (
            <button type="button" className="ui-icon" aria-label={t("wrappedNew.again")} onClick={() => play.current?.again()}>
              <Repeat size={20} />
            </button>
          ) : null}
          <button type="button" className="ui-icon" aria-label={t("wrappedNew.close")} onClick={onClose}>
            <Close size={22} />
          </button>
        </div>
      </div>
      <div ref={over} className="wrapped-overs">
        {shown.map(({ name, beat, goes }) =>
          beat.over ? (
            <div key={name} data-goes={goes || undefined} className="wrapped-say" style={{ animationDelay: goes ? undefined : after(beat, 0.8) }}>
              {beat.over.map((o, i) => (
                <WrappedOver key={i} over={o} />
              ))}
            </div>
          ) : null,
        )}
      </div>
      <div ref={room} className="wrapped-room" />
      <div className="wrapped-words" aria-live="polite">
        {shown.map(({ name, beat, beat: { words }, goes }) =>
          words ? (
            <div key={name} data-goes={goes || undefined} aria-hidden={goes || undefined} className="wrapped-say" style={{ animationDelay: goes ? undefined : after(beat, 0.62) }}>
              <h2 className="wrapped-head">
                {words.spoken ? <span className="sr-only">{words.spoken} </span> : null}
                {words.head}
              </h2>
              {words.line ? <p className="wrapped-line">{words.line}</p> : null}
            </div>
          ) : null,
        )}
        {last && whole && end ? (
          <div key={`${nameOf(place)}.end`} className="wrapped-say wrapped-end" style={{ animationDelay: after(scene.beats[place.beat], 0.76) }}>
            {end}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
