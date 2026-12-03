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

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { HOUSE } from "@/lib/councils/atlas";
import type { JourneyData, JourneyPlace } from "@/lib/history/journey";
import {
  PICTURE_ARRIVES,
  fitPicture,
  flightBetween,
  groundMatrix,
  stageAreas,
  toScreen,
  viewFor,
  type Area,
  type Stage,
  type View,
} from "@/lib/history/journeyCamera";
import { creditByline, type EventPicture } from "@/lib/history/media";
import { useReducedMotion } from "@/lib/ui/motion";
import { blockAt } from "@/lib/ui/readingPlace";

import { useStepClicks } from "./useStepClicks";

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
      setCurrent(blockAt(items.length, (i) => items[i].getBoundingClientRect().top, line()));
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
      <JourneyStage journey={journey} pictures={pictures} current={current} wide={wide} box={stageBox} />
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
}: {
  journey: JourneyData;
  pictures: readonly EventPicture[];
  current: number;
  wide: boolean;
  box: RefObject<HTMLDivElement | null>;
}) {
  const { t } = useTranslate();
  const reduced = useReducedMotion();
  const [stage, setStage] = useState<Stage | null>(null);
  const [land, setLand] = useState<string | null>(null);
  // The step whose picture stands on the stage: none while the stage travels.
  const [shown, setShown] = useState<number | null>(null);

  const ground = useRef<SVGGElement>(null);
  const dots = useRef(new Map<string, SVGCircleElement>());
  const names = useRef(new Map<string, HTMLParagraphElement>());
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

  /** Sets the ground, the marks and the names where a view puts them. */
  const draw = useCallback(
    (s: Stage, v: View) => {
      view.current = v;
      ground.current?.setAttribute("transform", `matrix(${groundMatrix(s, v).join(" ")})`);
      for (const p of journey.places) {
        const q = toScreen(s, v, p.at);
        const dot = dots.current.get(p.id);
        if (dot) {
          dot.setAttribute("cx", q.x.toFixed(1));
          dot.setAttribute("cy", q.y.toFixed(1));
        }
        const name = names.current.get(p.id);
        if (name) placeName(name, p, q.x, q.y, s);
      }
    },
    [journey.places],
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

  // The names that come and go are placed as they appear.
  useLayoutEffect(() => {
    if (stage && view.current) draw(stage, view.current);
  }, [current, stage, draw, land]);

  const walls = journey.places.find((p) => p.kind === "line" && p.line);
  const label = [...lit].map((id) => journey.places.find((p) => p.id === id)?.name).filter(Boolean).join(", ");
  const areas = stage ? stageAreas(stage, wide) : null;
  const near = (i: number) => Math.abs(i - current) <= 1 || i === shown;

  return (
    <div
      ref={box}
      data-thread-map=""
      data-journey-stage=""
      className="sticky top-[var(--history-sticky-top)] z-10 h-[clamp(320px,50svh,480px)] overflow-hidden border-b border-paper/10 bg-night-soft lg:order-2 lg:top-[calc(var(--history-sticky-top)+1rem)] lg:h-[calc(100svh-var(--history-sticky-top)-2rem)] lg:rounded-[18px] lg:border-b-0 lg:ring-1 lg:ring-inset lg:ring-paper/10"
    >
      {stage ? (
        <svg
          viewBox={`0 0 ${stage.w} ${stage.h}`}
          role="img"
          aria-label={`${t("history.thread.map")}: ${label || journey.title}`}
          className="absolute inset-0 block h-full w-full"
        >
          <g
            className={cn(
              "motion-safe:transition-opacity motion-safe:duration-500 motion-safe:ease-[var(--ease-house)]",
              shown !== null ? "opacity-55" : "opacity-100",
            )}
          >
            <g ref={ground}>
              {land ? <path d={land} className="fill-paper/[0.11]" /> : null}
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
          </g>
          {/* A point only for the step that names it: a mark with no name beside it says nothing. */}
          {journey.places
            .filter((p) => p.kind === "point")
            .map((p) => (
              <circle
                key={p.id}
                ref={(el) => {
                  if (el) dots.current.set(p.id, el);
                  else dots.current.delete(p.id);
                }}
                r={6.5}
                strokeWidth={3}
                className={cn(
                  "fill-paper stroke-night-soft motion-safe:transition-opacity motion-safe:duration-300",
                  lit.has(p.id) ? "opacity-100" : "opacity-0",
                )}
              />
            ))}
        </svg>
      ) : null}

      {/* The map's title, in its corner, as a map is titled: the city it is of. */}
      <p aria-hidden lang="en" dir="ltr" className="thread-map-name absolute start-4 top-3 font-sans text-caption font-semibold text-paper/80 lg:start-5 lg:top-4">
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
            return <StagePlate key={s.date} picture={pic} area={areas.plate} on={shown === i} />;
          })
        : null}
    </div>
  );
}

/** A place's name beside its mark (a point or a line) or on it (water), kept inside the stage. */
function placeName(el: HTMLElement, p: JourneyPlace, x: number, y: number, s: Stage) {
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  const gap = p.kind === "line" ? 14 : 12;
  let left = p.side === "over" ? x - w / 2 : p.side === "left" ? x - gap - w : x + gap;
  left = Math.max(10, Math.min(s.w - 10 - w, left));
  const top = Math.max(8, Math.min(s.h - 8 - h, y - h / 2));
  // Left to right on the map in every language: the map's left is the west.
  el.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px)`;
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
function StagePlate({ picture, area, on }: { picture: EventPicture; area: Area; on: boolean }) {
  const [arrived, setArrived] = useState(false);
  const room: Area = { x0: area.x0, y0: area.y0, x1: area.x1, y1: area.y1 - CREDIT };
  const size = fitPicture(picture.width, picture.height, room);
  const width = Math.max(size.w + 12, Math.min(PLATE_LEAST, area.x1 - area.x0));
  const left = (area.x0 + area.x1) / 2 - width / 2;
  const top = Math.max(area.y0, (area.y0 + area.y1) / 2 - (size.h + CREDIT) / 2);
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
      </span>
      <figcaption lang="en" dir="ltr" className="px-1 pb-0.5 pt-1.5 font-sans text-[11px] leading-snug text-paper/65">
        {creditByline(picture.credit)}
      </figcaption>
    </figure>
  );
}
