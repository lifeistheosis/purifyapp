"use client";

// An event's Step by step as a journey (2.0, the website first; the apps keep
// the Thread until 2.1). His word, 2026-12-02: "for both free and premium
// while they scroll the user is taken through the different aread and the art
// pops up and shows the user thats dedicated to that specific time in
// history". The plan, and the reason for each choice, is
// docs/plans/v2.0/history-journey.md; what the stage shows for each step, and
// why, is lib/history/journey.ts.
//
// The map is the stage the steps are read on, for every reader. On a phone it
// is pinned under the bar, the steps passing up under it one at a time; on a
// computer it stands beside them, the height of the screen. As a step comes to
// the reading place (just under the stage on a phone), the stage travels to
// the places its words name, lights them and names them; a step that names
// none stands at the city. Where the step has a picture, the picture leaves
// with the step before, the map travels, and the new one comes onto the stage
// over the place it shows, the map dimmed behind it; its credit is on its own
// ground under it. The words are never on the map or on a picture.
//
// Motion is the house's: the travel is one smooth move (lib/history/
// journeyCamera.ts, no overshoot), the picture comes in with a fade and a
// short steady drift on the house's curve. With the app's motion off the
// stage is simply at each place, and the picture simply there. The click in
// the hand at each step is the Thread's (./useStepClicks.ts).

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type RefObject } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { HOUSE } from "@/lib/councils/atlas";
import { usePlusFeatures } from "@/lib/entitlements/usePlusFeatures";
import type { JourneyData, JourneyPlace } from "@/lib/history/journey";
import {
  PICTURE_ARRIVES,
  TILT,
  eyeFor,
  fitPicture,
  flightBetween,
  groundMatrix,
  leaned,
  stageAreas,
  standOf,
  tiltFor,
  tiltRoom,
  toScreen,
  viewFor,
  type Area,
  type Stage,
  type View,
} from "@/lib/history/journeyCamera";
import { creditByline, type EventPicture } from "@/lib/history/media";
import { useReducedMotion } from "@/lib/ui/motion";
import { blockAt } from "@/lib/ui/readingPlace";

import { depthScene } from "./depthScene";
import { useStageAir, type Look, type WordBox } from "./journeyAir";
import { useStepClicks } from "./useStepClicks";

/** Where the reader is in the steps: the step at the reading place, how far through it (0 to 1), and who follows it. */
type Reading = { step: number; at: number; follow: (() => void) | null };

/** The picture an event has for a step, by the step's own date line. */
function pictureFor(pictures: readonly EventPicture[], date: string): EventPicture | null {
  return pictures.find((p) => p.step === date) ?? null;
}

/** How a wide screen is told: the stage beside the steps from here. */
const WIDE = "(min-width: 1024px)";

export function EventJourney({ journey, pictures = [] }: { journey: JourneyData; pictures?: EventPicture[] }) {
  const [current, setCurrent] = useState(0);
  const [wide, setWide] = useState(false);
  const wideRef = useRef(false);
  const stageBox = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const reading = useRef<Reading>({ step: 0, at: 0, follow: null });

  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const on = () => {
      wideRef.current = mq.matches;
      setWide(mq.matches);
    };
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // The reading place: a little under the pinned stage on a phone, and on a
  // computer a little above the screen's middle, where the eye reads.
  const line = useCallback(() => {
    const h = window.innerHeight;
    const el = stageBox.current;
    if (!el || wideRef.current) return h * 0.42;
    const foot = el.getBoundingClientRect().bottom;
    return foot + (h - foot) * 0.2;
  }, []);
  useStepClicks(list, "[data-step]", line);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      const items = list.current?.querySelectorAll<HTMLElement>("[data-step]");
      if (!items?.length) return;
      const at = line();
      const i = blockAt(items.length, (k) => items[k].getBoundingClientRect().top, at);
      setCurrent(i);
      // How far through the step the reading place is, for a picture that moves with it.
      const top = items[i].getBoundingClientRect().top;
      const next = i + 1 < items.length ? items[i + 1].getBoundingClientRect().top : top + items[i].offsetHeight;
      reading.current.step = i;
      reading.current.at = Math.max(0, Math.min(1, (at - top) / Math.max(1, next - top)));
      reading.current.follow?.();
    };
    const onMove = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove);
    return () => {
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [line]);

  const last = journey.steps.length - 1;
  return (
    // On a computer the journey keeps the account's left edge and takes the
    // room beside the column for its stage, to 3rem from the window's edge.
    <div
      data-journey=""
      className="relative -mx-5 mt-5 md:-mx-8 lg:ms-0 lg:me-[calc((100%-100vw)/2+3rem)] lg:grid lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:items-start lg:gap-10"
    >
      <JourneyStage journey={journey} pictures={pictures} current={current} wide={wide} box={stageBox} reading={reading} />
      <ol ref={list} className="px-5 pb-6 md:px-8 lg:order-1 lg:px-0 lg:pb-[10svh] lg:pt-[6svh]">
        {journey.steps.map((s, i) => (
          <li
            key={i}
            data-step={i}
            aria-current={i === current ? "step" : undefined}
            className={cn(
              "py-5 lg:py-6",
              i === last
                ? "min-h-[calc(100svh-var(--history-sticky-top)-clamp(320px,50svh,480px))] lg:min-h-[62svh]"
                : "min-h-[30svh] lg:min-h-[46svh]",
            )}
          >
            <p
              lang="en"
              dir="ltr"
              className={cn(
                "font-sans text-caption font-semibold tabular-nums motion-safe:transition-colors motion-safe:duration-300",
                i === current ? "text-paper/85" : "text-paper/65",
              )}
            >
              {s.date}
            </p>
            <p
              lang="en"
              dir="ltr"
              className={cn(
                "mt-1 max-w-[34rem] font-sans text-ui leading-[1.65] motion-safe:transition-colors motion-safe:duration-300 lg:text-lede lg:leading-[1.6]",
                s.pivotal && "font-medium",
                i === current ? "text-paper" : "text-paper/75",
              )}
            >
              {s.text}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The map the steps are read on: the city's shore, its places, and the step's picture. */
function JourneyStage({
  journey,
  pictures,
  current,
  wide,
  box,
  reading,
}: {
  journey: JourneyData;
  pictures: readonly EventPicture[];
  current: number;
  wide: boolean;
  box: RefObject<HTMLDivElement | null>;
  reading: RefObject<Reading>;
}) {
  const { t } = useTranslate();
  const reduced = useReducedMotion();
  const [stage, setStage] = useState<Stage | null>(null);
  const [land, setLand] = useState<string | null>(null);
  // The Plus look (docs/plans/v2.0/history-journey.md, "the Plus look"): the
  // land in its own colours and the sea's depth, from NASA's and NOAA's
  // surveys (app/history-relief), laid under the drawn shore. Only once the
  // answer is yes: a reader without Plus never sees it come and go, and a
  // reader with it sees the plain map until both pictures are in, then the
  // land comes up through it.
  const relief = usePlusFeatures() === true;
  const [reliefIn, setReliefIn] = useState(0);
  const clip = `journey-shore-${useId().replace(/[^A-Za-z0-9_-]/g, "")}`;
  // With it, the ground leans back as the stage comes near and the marks stand
  // up off it (journeyCamera.ts, TILT). Never with the app's motion off.
  const lean = relief && !reduced;
  const leaning = useRef(lean);
  // The step whose picture stands on the stage: none while the stage travels.
  const [shown, setShown] = useState<number | null>(null);

  const ground = useRef<SVGGElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const fog = useRef<HTMLDivElement>(null);
  const air = useRef<HTMLCanvasElement>(null);
  const tiltNow = useRef(0);
  const marks = useRef(new Map<string, SVGGElement>());
  const names = useRef(new Map<string, HTMLParagraphElement>());
  const spots = useRef(new Map<string, WordBox>());
  const title = useRef<HTMLParagraphElement>(null);
  const view = useRef<View | null>(null);
  const size = useRef<string>("");

  useEffect(() => {
    let live = true;
    fetch("/history-grounds.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: Record<string, { land?: string }> | null) => {
        const shore = d?.[journey.ground]?.land;
        if (live && shore) setLand(shore);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [journey.ground]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const w = Math.round(r.width);
      const h = Math.round(r.height);
      if (w > 0 && h > 0) setStage((s) => (s && s.w === w && s.h === h ? s : { w, h }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [box]);

  const step = journey.steps[current];
  const lit = new Set(step?.places ?? []);
  const picture = step ? pictureFor(pictures, step.date) : null;

  // Read by draw, which stays the same function when the answer comes, so the
  // stage does not travel again for it; the redraw below follows it.
  useLayoutEffect(() => {
    leaning.current = lean;
  }, [lean]);

  /** Sets the ground, its lean, the marks and the names where a view puts them. */
  const draw = useCallback(
    (s: Stage, v: View) => {
      view.current = v;
      const tilt = leaning.current;
      const deg = tilt ? tiltFor(s, v, journey.size) : 0;
      tiltNow.current = deg;
      const room = roomFor(s, tilt);
      const m = groundMatrix(s, v);
      m[4] += room.x;
      m[5] += room.y;
      ground.current?.setAttribute("transform", `matrix(${m.join(" ")})`);
      if (layer.current) {
        layer.current.style.transform = deg > 0 ? `perspective(${Math.round(eyeFor(s))}px) rotateX(${deg.toFixed(2)}deg)` : "";
      }
      if (fog.current) fog.current.style.opacity = (deg / TILT.most).toFixed(3);
      for (const p of journey.places) {
        const q = leaned(s, deg, toScreen(s, v, p.at));
        const up = standOf(s, deg, q.k);
        const mark = marks.current.get(p.id);
        if (mark) placeMark(mark, q.x, q.y, up, q.k);
        const name = names.current.get(p.id);
        if (name) spots.current.set(p.id, placeName(name, p, q.x, q.y - up, s));
      }
    },
    [journey.places, journey.size],
  );

  // The travel to the step's places, and the picture after it (before the
  // first paint, so the map is never drawn at the wrong scale for a frame).
  useLayoutEffect(() => {
    if (!stage || !step) return;
    const areas = stageAreas(stage, wide);
    const target = viewFor(step.frame, stage, picture ? areas.withPlate : areas.alone, journey.size);
    const key = `${stage.w}x${stage.h}:${wide}`;
    const from = view.current;
    const resized = size.current !== key;
    size.current = key;
    let frame = 0;
    let wait = 0;
    if (!from || reduced || resized) {
      draw(stage, target);
      setShown(picture ? current : null);
    } else {
      setShown(null);
      const flight = flightBetween(from, target);
      const start = performance.now();
      const tick = (now: number) => {
        const k = Math.min(1, (now - start) / flight.ms);
        draw(stage, flight.at(HOUSE(k)));
        if (k < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      if (picture) wait = window.setTimeout(() => setShown(current), Math.round(flight.ms * PICTURE_ARRIVES));
    }
    return () => {
      if (frame) cancelAnimationFrame(frame);
      if (wait) window.clearTimeout(wait);
    };
    // The step's own frame and picture follow `current`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, stage, wide, reduced, draw]);

  // The names that come and go are placed as they appear, and all of it again
  // when the lean comes or goes.
  useLayoutEffect(() => {
    if (stage && view.current) draw(stage, view.current);
  }, [current, stage, draw, land, lean]);

  // The air of the step's moment in the Plus look (./journeyAir.ts): smoke off
  // the walls, or the candles' pool, where the step says so and only then.
  useStageAir({
    canvas: air,
    box,
    on: lean && stage !== null,
    air: step?.air ?? null,
    look: (): Look | null => {
      const v = view.current;
      if (!stage || !v) return null;
      const deg = tiltNow.current;
      // The words on the stage: its title, and the names of the step's places.
      const words: WordBox[] = [];
      const t = title.current;
      if (t) words.push({ x: t.offsetLeft, y: t.offsetTop, w: t.offsetWidth, h: t.offsetHeight });
      for (const id of lit) {
        const b = spots.current.get(id);
        if (b) words.push(b);
      }
      return { w: stage.w, h: stage.h, deg, at: (p) => leaned(stage, deg, toScreen(stage, v, p)), words };
    },
  });

  const walls = journey.places.find((p) => p.kind === "line" && p.line);
  const label = [...lit].map((id) => journey.places.find((p) => p.id === id)?.name).filter(Boolean).join(", ");
  const areas = stage ? stageAreas(stage, wide) : null;
  const room = stage ? roomFor(stage, lean) : null;
  const near = (i: number) => Math.abs(i - current) <= 1 || i === shown;

  return (
    <div
      ref={box}
      data-thread-map=""
      data-journey-stage=""
      data-relief={relief ? "" : undefined}
      className={cn(
        "sticky top-[var(--history-sticky-top)] z-10 h-[clamp(320px,50svh,480px)] overflow-hidden border-b border-paper/10 bg-night-soft lg:order-2 lg:top-[calc(var(--history-sticky-top)+1rem)] lg:h-[calc(100svh-var(--history-sticky-top)-2rem)] lg:rounded-[18px] lg:border-b-0 lg:ring-1 lg:ring-inset lg:ring-paper/10",
        // The Plus look is a picture of the land at dusk: on the Light palette the
        // stage keeps the night's own colours, as a picture keeps its own, so its
        // names read on it (a dark island, app/globals.css).
        relief && "dark-island",
      )}
    >
      {stage && room ? (
        <>
          {/* The ground: the shore and the walls, and in the Plus look the land's own colours, leaning back. */}
          <div
            ref={layer}
            aria-hidden
            data-journey-ground=""
            className={cn(
              "pointer-events-none absolute motion-safe:transition-opacity motion-safe:duration-500 motion-safe:ease-[var(--ease-house)]",
              shown !== null ? "opacity-55" : "opacity-100",
            )}
            style={{
              left: -room.x,
              top: -room.y,
              width: stage.w + 2 * room.x,
              height: stage.h + room.y,
              transformOrigin: `${room.x + stage.w / 2}px ${room.y + stage.h}px`,
            }}
          >
            <svg viewBox={`0 0 ${stage.w + 2 * room.x} ${stage.h + room.y}`} className="block h-full w-full">
              <g ref={ground}>
                {land ? <path d={land} className="fill-paper/[0.11]" /> : null}
                {relief && land ? (
                  <g
                    data-journey-relief=""
                    className={cn(
                      "motion-safe:transition-opacity motion-safe:duration-700 motion-safe:ease-[var(--ease-house)]",
                      reliefIn >= 2 ? "opacity-100" : "opacity-0",
                    )}
                  >
                    <defs>
                      <clipPath id={clip}>
                        <path d={land} />
                      </clipPath>
                    </defs>
                    {/* The sea's depth under it all, then the land inside the shore, so the coast is the line's own. */}
                    <image
                      href={`/history-relief/${journey.ground}-relief-sea.webp`}
                      width={journey.size.w}
                      height={journey.size.h}
                      preserveAspectRatio="none"
                      onLoad={() => setReliefIn((n) => n + 1)}
                    />
                    <image
                      href={`/history-relief/${journey.ground}-relief-land.webp`}
                      width={journey.size.w}
                      height={journey.size.h}
                      preserveAspectRatio="none"
                      clipPath={`url(#${clip})`}
                      onLoad={() => setReliefIn((n) => n + 1)}
                    />
                  </g>
                ) : null}
                {walls?.line ? (
                  <path
                    d={`M${walls.line.map((p) => `${p.x},${p.y}`).join("L")}`}
                    fill="none"
                    vectorEffect="non-scaling-stroke"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    strokeWidth={lit.has(walls.id) ? 3 : 1.5}
                    className={lit.has(walls.id) ? "stroke-paper" : "stroke-paper/30"}
                  />
                ) : null}
              </g>
            </svg>
          </div>
          {/* The far edge in the evening's dusk as the ground leans; none while it lies flat. */}
          <div
            ref={fog}
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-[42%] bg-gradient-to-b from-night-soft via-night-soft/45 to-transparent opacity-0"
          />
          {/* The air of the moment, over the ground and under the marks: only in the Plus look, with the motion on. Smoke is in the air, so it stays when the ground steps back for a picture. */}
          {lean ? (
            <canvas
              ref={air}
              aria-hidden
              data-journey-air=""
              className="pointer-events-none absolute inset-0 block h-full w-full"
            />
          ) : null}
          <svg
            viewBox={`0 0 ${stage.w} ${stage.h}`}
            role="img"
            aria-label={`${t("history.thread.map")}: ${label || journey.title}`}
            className="absolute inset-0 block h-full w-full"
          >
            {/* A point only for the step that names it: a mark with no name beside it says nothing. It stands up off a leaning ground on its own short stem. */}
            {journey.places
              .filter((p) => p.kind === "point")
              .map((p) => (
                <g
                  key={p.id}
                  ref={(el) => {
                    if (el) marks.current.set(p.id, el);
                    else marks.current.delete(p.id);
                  }}
                  className={cn("motion-safe:transition-opacity motion-safe:duration-300", lit.has(p.id) ? "opacity-100" : "opacity-0")}
                >
                  <ellipse rx={6} ry={2.4} opacity={0} className="fill-night" />
                  <line strokeWidth={2} strokeLinecap="round" opacity={0} className="stroke-paper" />
                  <circle r={6.5} strokeWidth={3} className="fill-paper stroke-night-soft" />
                </g>
              ))}
          </svg>
        </>
      ) : null}

      {/* The map's title, in its corner, as a map is titled: the city it is of. */}
      <p
        ref={title}
        aria-hidden
        lang="en"
        dir="ltr"
        className={cn(
          "thread-map-name absolute start-4 top-3 font-sans text-caption font-semibold lg:start-5 lg:top-4",
          // Full ink on the land's colours, where four fifths of it would not read.
          relief ? "text-paper" : "text-paper/80",
        )}
      >
        {journey.title}
      </p>

      {/* The names of the step's own places, beside their marks; none for a place the step does not name. */}
      {journey.places.map((p) => (
        <p
          key={p.id}
          aria-hidden
          lang="en"
          dir="ltr"
          ref={(el) => {
            if (el) names.current.set(p.id, el);
            else names.current.delete(p.id);
          }}
          data-journey-place={p.id}
          className={cn(
            "thread-map-name pointer-events-none absolute left-0 top-0 whitespace-nowrap font-sans text-caption font-semibold text-paper motion-safe:transition-opacity motion-safe:duration-300",
            lit.has(p.id) ? "opacity-100" : "opacity-0",
          )}
        >
          {p.name}
        </p>
      ))}

      {/* The step's picture, on the stage over the place it shows. */}
      {areas
        ? journey.steps.map((s, i) => {
            const pic = pictureFor(pictures, s.date);
            if (!pic || !near(i)) return null;
            return (
              <StagePlate
                key={s.date}
                picture={pic}
                area={areas.plate}
                on={shown === i}
                step={i}
                depth={lean ? pic.depth : undefined}
                reading={reading}
              />
            );
          })
        : null}
    </div>
  );
}

/** How far past the stage the ground's layer reaches, room for the lean at its most (none without the lean). */
function roomFor(s: Stage, lean: boolean): { x: number; y: number } {
  if (!lean) return { x: 0, y: 0 };
  const r = tiltRoom(s, TILT.most);
  return { x: Math.ceil(r.x) + 2, y: Math.ceil(r.y) + 2 };
}

/** A point's mark: its foot on the ground, standing `up` px on its stem, with a soft shadow where it stands. */
function placeMark(g: SVGGElement, x: number, y: number, up: number, k: number) {
  const [shadow, stem, head] = Array.from(g.children);
  const top = (y - up).toFixed(1);
  head.setAttribute("cx", x.toFixed(1));
  head.setAttribute("cy", top);
  stem.setAttribute("x1", x.toFixed(1));
  stem.setAttribute("y1", y.toFixed(1));
  stem.setAttribute("x2", x.toFixed(1));
  stem.setAttribute("y2", top);
  stem.setAttribute("opacity", up > 1 ? "0.9" : "0");
  shadow.setAttribute("cx", x.toFixed(1));
  shadow.setAttribute("cy", y.toFixed(1));
  shadow.setAttribute("rx", (6 * k).toFixed(1));
  shadow.setAttribute("ry", (2.4 * k).toFixed(1));
  shadow.setAttribute("opacity", Math.min(0.5, up / 36).toFixed(2));
}

/** A place's name beside its mark (a point or a line) or on it (water), kept inside the stage. */
/** Sets a place's name beside its mark, and says where it stands. */
function placeName(el: HTMLElement, p: JourneyPlace, x: number, y: number, s: Stage): WordBox {
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  const gap = p.kind === "line" ? 14 : 12;
  let left = p.side === "over" ? x - w / 2 : p.side === "left" ? x - gap - w : x + gap;
  left = Math.max(10, Math.min(s.w - 10 - w, left));
  const top = Math.max(8, Math.min(s.h - 8 - h, y - h / 2));
  // Left to right on the map in every language: the map's left is the west.
  el.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`;
  return { x: left, y: top, w, h };
}

/** How tall a picture's credit stands under it, with the plate's own edge. */
const CREDIT = 40;
/** The narrowest a plate is, so a tall picture's credit is never cut: two lines at most. */
const PLATE_LEAST = 248;

/**
 * A step's picture on the stage, framed as a plate, with who made it and its
 * standing on the plate's own ground, whole (the full credit is on its plate
 * in the gallery). A tall, narrow picture stands in the middle of a plate wide
 * enough for its credit, as a print in its mount.
 */
function StagePlate({
  picture,
  area,
  on,
  step,
  depth,
  reading,
}: {
  picture: EventPicture;
  area: Area;
  on: boolean;
  step: number;
  /** The picture's depth map, in the Plus look with the app's motion on: it moves as a scene with the reader's scroll. */
  depth?: string;
  reading: RefObject<Reading>;
}) {
  const [arrived, setArrived] = useState(false);
  const [moving, setMoving] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const room: Area = { x0: area.x0, y0: area.y0, x1: area.x1, y1: area.y1 - CREDIT };
  const size = fitPicture(picture.width, picture.height, room);
  const width = Math.max(size.w + 12, Math.min(PLATE_LEAST, area.x1 - area.x0));
  const left = (area.x0 + area.x1) / 2 - width / 2;
  const top = Math.max(area.y0, (area.y0 + area.y1) / 2 - (size.h + CREDIT) / 2);

  // The scene: one canvas while the picture is on the stage, drawn when the
  // reader scrolls through its step, and given back when it leaves.
  useEffect(() => {
    const el = canvas.current;
    const pic = img.current;
    if (!on || !depth || !arrived || !el || !pic) return;
    // The reading is one object for the stage's life; only its fields change.
    const read = reading.current;
    let scene: ReturnType<typeof depthScene> = null;
    let frame = 0;
    let live = true;
    const follow = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const draw = () => {
      frame = 0;
      scene?.draw(read.step === step ? read.at : read.step > step ? 1 : 0);
    };
    const map = new Image();
    map.decoding = "async";
    map.onload = () => {
      if (!live) return;
      const k = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(size.w * k);
      el.height = Math.round(size.h * k);
      scene = depthScene(el, pic, map);
      if (!scene) return;
      draw();
      setMoving(true);
      read.follow = follow;
    };
    map.src = depth;
    return () => {
      live = false;
      if (frame) cancelAnimationFrame(frame);
      if (read.follow === follow) read.follow = null;
      scene?.dispose();
      setMoving(false);
    };
  }, [on, depth, arrived, size.w, size.h, step, reading]);

  return (
    <figure
      aria-hidden={on ? undefined : true}
      data-journey-plate=""
      style={{ left, top, width }}
      className={cn(
        "absolute m-0 rounded-[14px] bg-night p-1.5 shadow-[0_18px_44px_-16px_rgb(0_0_0/0.6)] ring-1 ring-paper/12",
        "motion-safe:transition-[opacity,translate] motion-safe:duration-500 motion-safe:ease-[var(--ease-house)]",
        on ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
      )}
    >
      <span className="relative mx-auto block overflow-hidden rounded-[9px] bg-night-soft" style={{ width: size.w, height: size.h }}>
        {picture.preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- a data address, 24px wide.
          <img aria-hidden alt="" src={picture.preview} className="absolute inset-0 h-full w-full scale-110 object-cover blur-lg" />
        ) : null}
        <picture className="contents">
          {picture.avif ? <source type="image/avif" srcSet={picture.avif} /> : null}
          <img
            ref={img}
            src={picture.src}
            alt={picture.alt}
            width={picture.width}
            height={picture.height}
            decoding="async"
            onLoad={(e) => {
              const done = () => setArrived(true);
              e.currentTarget.decode().then(done, done);
            }}
            className={cn(
              "relative block h-full w-full object-contain motion-safe:transition-opacity motion-safe:duration-300",
              arrived ? "opacity-100" : "opacity-0",
            )}
          />
        </picture>
        {depth ? (
          <canvas
            ref={canvas}
            aria-hidden
            className={cn(
              "absolute inset-0 h-full w-full motion-safe:transition-opacity motion-safe:duration-300",
              moving ? "opacity-100" : "opacity-0",
            )}
          />
        ) : null}
      </span>
      <figcaption lang="en" dir="ltr" className="px-1 pb-0.5 pt-1.5 font-sans text-[11px] leading-snug text-paper/65">
        {creditByline(picture.credit)}
      </figcaption>
    </figure>
  );
}
