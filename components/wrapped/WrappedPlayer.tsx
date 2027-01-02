"use client";

// Purify Wrapped on the screen (N85): the stones behind, a thin track for each scene at the top, the words under the
// picture. It is the system's "story" (docs/plans/update-notes/system/system.md, 5), and it goes on by itself: a tap goes
// on at once, a tap at the start side goes back, a finger held stops it, and so does the button beside the cross.
//
// The stones are drawn by lib/wrapped/play.ts, which tells React when a scene changes and never for a frame. What they
// spell out is said in words too, for who hears the screen. An icon, the cross, a verse and a badge are never made of
// stones: each stands over them in its own place, in one piece (./WrappedOver.tsx).

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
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
import type { Hand } from "@/lib/wrapped/stones/pictures";

import { fit } from "./fit";
import { WrappedOver } from "./WrappedOver";
import "./wrapped.css";

/** A press shorter than this is a tap; longer, and it is a finger that holds the story. So is one that went further than this. */
const TAP_MS = 220;
const TAP_FAR = 14;

const START: Place = { scene: 0, beat: 0 };
const nameOf = (p: Place) => `${p.scene}.${p.beat}`;

/** How long what goes takes to go (wrapped.css, wrapped-goes). */
const GONE_MS = 240;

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
  closing: boolean;
  onClose: () => void;
  /** What is done in a scene, by its name: under its words, and over its stones. */
  more: Partial<Record<string, { end?: ReactNode; over?: ReactNode }>>;
  /** Every stone of a scene lies; what they were laid with, and the wall they lie on. */
  onScene: (id: string, place: { hand: Hand; wall: HTMLElement }) => void;
  /** The phone is busy, and the wall stands quite still. */
  rests: boolean;
};

export function WrappedPlayer({ story, whole, closing, onClose, more, onScene, rests }: Props) {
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
  const landed = useEffectEvent(onScene);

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
      onLanded: (at, hand) => {
        const { id, beats } = telling.current[at.scene];
        if (at.beat === beats.length - 1) landed(id, { hand, wall: el });
      },
      onFill: (scene, share) => (tracks.current?.children[scene]?.firstElementChild as HTMLElement | undefined)?.style.setProperty("transform", `scaleX(${share})`),
      onTick: haptic,
    });
    play.current = p;
    let gone = false;
    const measure = () => {
      if (gone || !el.clientWidth) return;
      const lift = -parseFloat(getComputedStyle(el.querySelector(".wrapped-words")!).marginTop);
      const r = roomOf({ width: el.clientWidth, height: el.clientHeight }, box.getBoundingClientRect(), lift, Math.min(2, window.devicePixelRatio || 1));
      // What stands over the stones stands in the same box, at the same size, and is turned about the same point.
      const { film, raised, stage, rise } = r;
      for (const [name, px] of Object.entries({ "box-k": r.k, "box-x": r.x, "box-y": r.y, "box-cx": stage.cx, "box-cy": stage.cy, "box-eye": eyeOf(stage), "film-k": film.k, "film-x": film.x, "film-y": film.y, "raised-k": raised.k, "raised-x": raised.x, "raised-y": raised.y, rise }))
        el.style.setProperty(`--${name}`, `${px}px`);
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
  useEffect(() => play.current?.rest(rests), [rests, still]);
  useLayoutEffect(() => {
    if (root.current) fit(root.current);
    // Who goes by the keyboard had stood on a button that this scene has not, or that goes with the one before.
    const on = document.activeElement;
    if (!on || on === document.body || on.closest("[inert]")) root.current?.focus({ preventScroll: true });
  }, [place, was, story, more]);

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
  /** It stands there until the reader goes on. */
  const waits = last || (whole && scene.beats[place.beat]?.hold === Infinity);
  const clock = !still && !waits;
  /** When something comes, in the flight to a picture. On the white page the stones cross the whole of it, the words' place
   *  too: there it comes when nearly all of them lie. */
  const after = ({ ms, day }: Beat, share: number) => `${Math.round(before + ms * (day ? 0.66 + share * 0.34 : share))}ms`;
  const shown = [was && !still ? was : null, place].flatMap((p) => {
    const { id, beats } = (p && story[p.scene]) || {};
    const beat = beats?.[p!.beat];
    return beat ? [{ name: nameOf(p!), beat, goes: p === was, more: whole && p!.beat === beats!.length - 1 ? more[id!] : undefined }] : [];
  });
  // What had something to do in it is taken off once it has gone: a film plays on where nobody sees it.
  const goes = shown.some((s) => s.goes && s.more);
  useEffect(() => {
    if (!goes) return;
    const done = window.setTimeout(() => setPlaces(([now, , wait]) => [now, null, wait]), GONE_MS);
    return () => window.clearTimeout(done);
  }, [goes, place]);

  return createPortal(
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={t("wrappedNew.name")}
      tabIndex={-1}
      data-scene={scene.id}
      data-place={nameOf(place)}
      data-stopped={paused || undefined}
      data-still={still || undefined}
      data-closing={closing || undefined}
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
          ) : waits && whole ? (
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
        {shown.map(({ name, beat, goes, more }) =>
          beat.over ? (
            <div key={name} data-goes={goes || undefined} data-framed={beat.framed} data-raised={beat.raised || undefined} inert={goes} className="wrapped-say" style={{ animationDelay: goes ? undefined : after(beat, 0.8) }}>
              {beat.over.map((o, i) => (
                <WrappedOver key={i} over={o}>
                  {more?.over}
                </WrappedOver>
              ))}
            </div>
          ) : null,
        )}
      </div>
      <div ref={room} className="wrapped-room" />
      <div className="wrapped-words" aria-live="polite">
        {shown.map(({ name, beat, beat: { words }, goes, more }) =>
          words ? (
            <div
              key={name}
              data-goes={goes || undefined}
              data-framed={beat.framed}
              data-raised={beat.raised || undefined}
              aria-hidden={goes || undefined}
              inert={goes}
              className="wrapped-say"
              style={{ animationDelay: goes ? undefined : after(beat, 0.62) }}
            >
              <h2 className="wrapped-head">
                {words.spoken ? <span className="sr-only">{words.spoken} </span> : null}
                {words.head}
              </h2>
              {words.line ? <p className="wrapped-line">{words.line}</p> : null}
              {/* A screen reader says what comes here, and a verse stands over the stones. */}
              {beat.over?.map((o) =>
                o.kind === "verse" ? (
                  <p key={o.label} dir="auto" className="sr-only">
                    {o.text} {o.label}
                  </p>
                ) : null,
              )}
              {more?.end ? (
                <div className="wrapped-say" style={{ animationDelay: goes ? "0ms" : after(beat, 0.76) }}>
                  {more.end}
                </div>
              ) : null}
            </div>
          ) : null,
        )}
      </div>
      {/* The same two steps for a screen reader and the keys: a tap anywhere is a finger's way alone. */}
      <div className="wrapped-steps">
        <button type="button" className="ui-quiet" disabled={!place.scene && !place.beat} onClick={() => play.current?.step(-1)}>
          {t("common.back")}
        </button>
        <button type="button" className="ui-quiet" disabled={last} onClick={() => play.current?.step(1)}>
          {t("common.next")}
        </button>
      </div>
    </div>,
    document.body,
  );
}
