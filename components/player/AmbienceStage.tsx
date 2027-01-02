"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { getAmbienceTrack, PICTURE_SIZE, SMALL_PICTURE_SIZE, type AmbienceId } from "@/lib/ambience/ambience";
import { movesBetween, placesOf, same, type Move, type Shown } from "@/lib/ambience/stage";
import { cn } from "@/lib/cn";
import { textDir } from "@/lib/i18n/textDir";
import { GLIDE_EASE } from "@/lib/ui/glide";
import { useReducedMotion } from "@/lib/ui/motion";
import { useArrivingImage } from "@/lib/ui/useArrivingImage";

import css from "./ambience.module.css";

/** One movement, whichever it is: a small picture growing into the stage, or two making room for each other. */
const MOVE_MS = 420;
/** What stands between two paintings. */
const GAP = 6;

/** Where a painting stands, `at` hundredths of the stage to the side. `way` is -1 where the page runs from the right. */
const paneAt = (at: number, way: number) => `translateX(calc(${at * way}% + ${(Math.sign(at) * way * GAP) / 2}px))`;
/** And what is in it goes half as far the other way, so each of two shows its own middle, or the part its painting is about (`beside`). */
const insideAt = (at: number, way: number, id: AmbienceId) => {
  const part = at === 0 ? 0 : 50 - (getAmbienceTrack(id)?.picture.beside ?? 50);
  return `translateX(calc(${(-at * way) / 2 + part}% - ${(Math.sign(at) * way * GAP) / 4}px))`;
};

type Scene = {
  shown: Shown;
  panes: readonly Move[];
  /** The sound whose small picture is on its way up, over what the stage still shows. */
  flight: AmbienceId | null;
  /** Counts the changes, so each is moved once. */
  turn: number;
};

const placed = (shown: Shown): Move[] => [...placesOf(shown)].map(([id, at]) => ({ id, from: at, to: at }));

function nextScene(scene: Scene, shown: Shown, still: boolean): Scene {
  const turn = scene.turn + 1;
  if (still) return { shown, panes: placed(shown), flight: null, turn };
  const moves = movesBetween(scene.shown, shown);
  if (moves) return { shown, panes: moves, flight: null, turn };
  return { shown, panes: placed(scene.shown), flight: shown[shown.length - 1], turn };
}

/** A painting: its own color, the small picture at once, and the large one over it, whole, when it has come. */
function Painting({ id }: { id: AmbienceId }) {
  const track = getAmbienceTrack(id);
  const { ref, onArrive } = useArrivingImage(track?.picture.src ?? null);
  if (!track) return null;
  const { picture } = track;
  const focus = { "--focus": `${picture.focus ?? 50}%` } as CSSProperties;
  return (
    <>
      <span
        aria-hidden
        className={css.painting}
        style={{ backgroundColor: picture.ground }}
        data-mock-allow="palette"
        data-mock-why="the painting's own color, under it until it paints: a picture does not follow the palette"
      />
      {/* eslint-disable-next-line @next/next/no-img-element -- a static export serves the carried file as it is. */}
      <img src={picture.small} alt="" width={SMALL_PICTURE_SIZE.width} height={SMALL_PICTURE_SIZE.height} decoding="sync" className={css.painting} style={focus} />
      {/* eslint-disable-next-line @next/next/no-img-element -- a static export serves the carried file as it is. */}
      <img ref={ref} src={picture.src} alt="" width={PICTURE_SIZE.width} height={PICTURE_SIZE.height} decoding="async" onLoad={onArrive} className={cn("img-arrive", css.painting)} style={focus} />
    </>
  );
}

/**
 * The stage (N36, N37): the sound as the place it is, its painting whole and
 * nothing written on it. Two sounds are two paintings side by side.
 *
 * What moves is moved by a transform alone, on pictures that are drawn already
 * (lib/ambience/stage.ts says where each goes):
 *
 *  - a sound begun while nothing plays grows out of its own small picture
 *    below, over the stage, and lies there;
 *  - a second comes in beside the first, which makes room; a third takes the
 *    place of the one that began first; one that stops leaves, and the other
 *    has the whole again.
 *
 * With motion off each is simply there. `room` is the sheet's content, which
 * the picture on its way is drawn over.
 */
export function AmbienceStage({ shown, room }: { shown: Shown; room: RefObject<HTMLDivElement | null> }) {
  const { locale } = useTranslate();
  const still = useReducedMotion();
  const way = textDir(locale) === "rtl" ? -1 : 1;
  const [scene, setScene] = useState<Scene>(() => ({ shown, panes: placed(shown), flight: null, turn: 0 }));
  if (!same(scene.shown, shown)) setScene(nextScene(scene, shown, still));

  const stageRef = useRef<HTMLDivElement>(null);
  const flyerRef = useRef<HTMLDivElement>(null);
  /** What is moving now, each painting's own and what is in it. */
  const moving = useRef(new Map<AmbienceId, Animation[]>());

  const { turn } = scene;
  useLayoutEffect(() => {
    if (turn === 0) return;
    const stage = stageRef.current;
    /** At the end the stage keeps only what it shows. */
    const arrive = () => setScene((s) => (s.turn === turn ? { ...s, panes: placed(s.shown) } : s));
    /** The one that flew goes once what it became is drawn under it. */
    const land = () => setScene((s) => (s.turn === turn && s.flight ? { ...s, flight: null } : s));
    const old = new Map(moving.current);
    moving.current.clear();

    if (scene.flight) {
      for (const a of [...old.values()].flat()) a.cancel();
      const flyer = flyerRef.current;
      const from = room.current?.querySelector<HTMLElement>(`[data-ambience-tile="${scene.flight}"] [data-small]`);
      if (!stage || !flyer || !from || !room.current || typeof flyer.animate !== "function") {
        arrive();
        land();
        return;
      }
      const base = room.current.getBoundingClientRect();
      const at = stage.getBoundingClientRect();
      const small = from.getBoundingClientRect();
      Object.assign(flyer.style, { left: `${at.left - base.left}px`, top: `${at.top - base.top}px`, width: `${at.width}px`, height: `${at.height}px` });
      // The same cut at the small picture's size lies on the small picture exactly: a low stage shows a band of it.
      const scale = small.width / at.width;
      const focus = (getAmbienceTrack(scene.flight)?.picture.focus ?? 50) / 100;
      const x = small.left - at.left;
      const y = small.top - at.top + (small.height - at.height * scale) * focus;
      flyer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 90, easing: "linear" });
      const flight = flyer.animate([{ transform: `translate(${x}px, ${y}px) scale(${scale})` }, { transform: "translate(0px, 0px) scale(1)" }], { duration: MOVE_MS, easing: GLIDE_EASE, fill: "both" });
      flight.onfinish = () => {
        arrive();
        requestAnimationFrame(() => requestAnimationFrame(land));
      };
      return;
    }

    let last: Animation | null = null;
    for (const move of scene.panes) {
      const pane = stage?.querySelector<HTMLElement>(`[data-pane="${move.id}"]`);
      const inside = pane?.firstElementChild as HTMLElement | null | undefined;
      if (!pane || !inside || typeof pane.animate !== "function") continue;
      const before = old.get(move.id);
      if (!before && move.from === move.to) continue;
      // From where it is at this moment, when a tap comes while it still moves.
      const starts = before ? [getComputedStyle(pane).transform, getComputedStyle(inside).transform] : [paneAt(move.from, way), insideAt(move.from, way, move.id)];
      const ends = [paneAt(move.to, way), insideAt(move.to, way, move.id)];
      for (const a of before ?? []) a.cancel();
      const both = [pane, inside].map((el, i) => el.animate([{ transform: starts[i] }, { transform: ends[i] }], { duration: MOVE_MS, easing: GLIDE_EASE }));
      moving.current.set(move.id, both);
      last = both[1];
    }
    if (last) {
      last.onfinish = () => {
        moving.current.clear();
        arrive();
      };
    } else arrive();
    // Once for each change: `turn` says there was one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn]);

  // In one order whatever comes and goes, so no painting is taken out and put back while it moves; and what comes from
  // further along lies over what it follows.
  const drawn = [...scene.panes].sort((a, b) => (a.id < b.id ? -1 : 1));
  const over = (pane: Move) => scene.panes.filter((other) => other.from < pane.from).length;

  return (
    <>
      <div ref={stageRef} aria-hidden data-ambience-stage={scene.shown.join(" ")} className={css.stage}>
        {drawn.map((pane) => (
          <div
            key={pane.id}
            data-pane={pane.id}
            data-mock-allow="mirror"
            data-mock-why="the two paintings take their sides from the reader's language, which the check keeps while it turns the page: scripts/gate/ambience-sheet.mjs reads the sides themselves"
            className={css.pane}
            style={{ transform: paneAt(pane.to, way), zIndex: over(pane) }}
          >
            <div className={css.inside} style={{ transform: insideAt(pane.to, way, pane.id) }}>
              <Painting id={pane.id} />
            </div>
          </div>
        ))}
      </div>
      {scene.flight ? (
        <div key={`${scene.flight} ${turn}`} ref={flyerRef} aria-hidden data-ambience-flight="" className={css.flyer}>
          <Painting id={scene.flight} />
        </div>
      ) : null}
    </>
  );
}
