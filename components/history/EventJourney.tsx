"use client";

// An event's Step by step as a journey on a board (2.0, the website first; the
// apps keep the Thread until 2.1). His word, 2026-12-02: "for both free and
// premium while they scroll the user is taken through the different aread and
// the art pops up and shows the user thats dedicated to that specific time in
// history"; then, 2026-12-04: "the whole thing must be a full impressive not
// just a small screen above that moves. it should feel like on of those board
// games that feel alive", and "at the bare minimum for plus add small effects
// (fire, smoke, horses running, and arrows guiding the users experience)"; and
// the same day, on the carved pieces: "I still want it to be minimalist and
// clean. Like, I don't want you to draw like figures like that. I still want it
// to be black and white. There can be fire." The
// plan, and the reason for each choice, is docs/plans/v2.0/history-journey.md;
// what the board shows for each step, and why, is lib/history/journey.ts and
// lib/history/board.ts.
//
// The board is the whole screen, for every reader: pinned under the bar while
// the steps are read, each step a screen of the page's scroll. Its words are a
// small card at its foot, on the card's own ground. As a step comes to the
// board's middle, the board travels to the places its words name, lights them
// and names them; where the step has a picture, the picture comes first, over
// the board, then leaves it the room. The pieces lie where the step leaves
// them, each a board game's piece seen from above: the city's towers white
// squares, the Sultan's pieces black stones with a white rim. The board is black and white, and its
// one colour is its fire.
//
// With Purify Plus (and the app's motion on) the board is alive: the pieces
// make the step's moves with the reader's scroll, and make them back when the
// reader scrolls back; an arrow is drawn ahead of what moves; the guns fire,
// the walls burn and their smoke lies on the wind where the step has them
// (./journeyAir.ts). Every move is at one steady speed or on the house's curve,
// never a pop or a settle. With the motion off, or without Plus, the board
// stands still at each step's end, the arrows whole. The click in the hand at
// each step is the Thread's (./useStepClicks.ts).

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { HOUSE } from "@/lib/councils/atlas";
import { usePlusFeatures } from "@/lib/entitlements/usePlusFeatures";
import { ARROWS, ART_HOLDS, MARK, SIDE_OF, artHolds, boardTurn, pieceHeight, piecesAt, wayTo, within, type PieceKind, type Side } from "@/lib/history/board";
import type { JourneyData, JourneyPlace } from "@/lib/history/journey";
import {
  PICTURE_ARRIVES,
  TILT,
  eyeFor,
  fitPicture,
  flightBetween,
  groundMatrix,
  leaned,
  leanedViewFor,
  stageAreas,
  standOf,
  tiltFor,
  tiltRoom,
  toScreen,
  viewFor,
  zoomOf,
  type Area,
  type Box,
  type Pt,
  type Stage,
  type View,
} from "@/lib/history/journeyCamera";
import { creditByline, type EventPicture } from "@/lib/history/media";
import { useReducedMotion } from "@/lib/ui/motion";
import { blockAt } from "@/lib/ui/readingPlace";

import { depthScene } from "./depthScene";
import { useStageAir, type Look, type WordBox } from "./journeyAir";
import { useStepClicks } from "./useStepClicks";

/** Where the reader is in the steps: the step at the board's middle, how far through it (0 to 1), and who follows it. */
type Reading = { step: number; at: number; follows: Set<() => void> };

/** The picture an event has for a step, by the step's own date line. */
function pictureFor(pictures: readonly EventPicture[], date: string): EventPicture | null {
  return pictures.find((p) => p.step === date) ?? null;
}

/** How a wide screen is told: the board in the window's room beside the account's column from here. */
const WIDE = "(min-width: 1024px)";

/**
 * The board in black and white (his word, 2026-12-04: "I still want it to be
 * black and white. There can be fire."): the city's marks and arrows solid
 * white with a fine dark edge, the Sultan's a white line round the night. The
 * only colour on the board is its fire (./journeyAir.ts). Never a gold
 * (lib/ui/goldTone.ts).
 */
const INK: Record<Side, { fill: string; stroke: string }> = {
  city: { fill: "rgb(255 255 255)", stroke: "rgb(16 16 19 / 0.8)" },
  sultan: { fill: "rgb(16 16 19)", stroke: "rgb(255 255 255)" },
};

export function EventJourney({ journey, pictures = [] }: { journey: JourneyData; pictures?: EventPicture[] }) {
  const [current, setCurrent] = useState(0);
  // Whether the step's picture holds the screen: the first part of a step that has one.
  const [art, setArt] = useState(false);
  const [wide, setWide] = useState(false);
  const stageBox = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const reading = useRef<Reading>({ step: 0, at: 0, follows: new Set() });
  const framed = useMemo(() => journey.steps.map((s) => pictureFor(pictures, s.date) !== null), [journey.steps, pictures]);

  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // The reading place: the board's middle, where the eye rests on it.
  const line = useCallback(() => {
    const el = stageBox.current;
    if (!el) return window.innerHeight / 2;
    const r = el.getBoundingClientRect();
    return r.top + r.height / 2;
  }, []);
  useStepClicks(list, "[data-step]", line);

  useEffect(() => {
    let frame = 0;
    let seen: { step: number; at: number } | null = null;
    // Where the reader is, read as the page scrolls: a scroll is told before
    // the frame's own work, while the page is still laid out from the last
    // frame, so the read never makes the browser lay the page out again after
    // the board's travel has moved its marks and names in that frame (the
    // phone's stutter, 2026-12-07: docs/plans/v2.0/history-journey.md, "The
    // board on a computer and on a phone").
    const read = () => {
      const items = list.current?.querySelectorAll<HTMLElement>("[data-step]");
      if (!items?.length) return;
      const at = line();
      const i = blockAt(items.length, (k) => items[k].getBoundingClientRect().top, at);
      // How far through the step the board's middle is: the board's moves follow it.
      const top = items[i].getBoundingClientRect().top;
      const next = i + 1 < items.length ? items[i + 1].getBoundingClientRect().top : top + items[i].offsetHeight;
      seen = { step: i, at: Math.max(0, Math.min(1, (at - top) / Math.max(1, next - top))) };
    };
    // What it moves, in the frame.
    const show = () => {
      frame = 0;
      if (!seen) return;
      const { step: i, at: through } = seen;
      setCurrent(i);
      setArt(artHolds(through, framed[i]));
      const r = reading.current;
      r.step = i;
      r.at = through;
      for (const follow of r.follows) follow();
    };
    const onMove = () => {
      read();
      if (!frame) frame = requestAnimationFrame(show);
    };
    read();
    show();
    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove);
    return () => {
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [line, framed]);

  return (
    // The board is a screen tall (under the bar; on a computer with a margin
    // round it), and each step a screen of the page's scroll; a step with a
    // picture a little more, for its picture's part. On a computer it stands
    // in the middle of the window, over the account's column (which is in the
    // middle), reaching out alike on both sides: on each, a quarter of the
    // window's room beside the column, less 1.5rem. That is the width it had
    // when it kept the column's left edge and ran to 3rem from the window's
    // right (his word, 2026-12-07: "ensure this is placed in the middle"), and
    // it leaves the page's back-to-top button (components/nav/ScrollToTop.tsx)
    // in the room beside it at every computer's width.
    <div
      data-journey=""
      // --board-foot is 0 on the website; in the apps it is the room the tab bar and the mini player
      // take at the screen's foot (app/globals.css), so the board, and the words card at its foot,
      // stop above them (2.1).
      className="relative -mx-5 mt-5 [--board-h:calc(100svh-var(--history-sticky-top)-var(--board-foot,0px))] md:-mx-8 lg:mx-[calc((100%-100vw)/4+1.5rem)] lg:[--board-h:calc(100svh-var(--history-sticky-top)-2rem-var(--board-foot,0px))]"
    >
      <JourneyStage
        journey={journey}
        pictures={pictures}
        framed={framed}
        current={current}
        art={art}
        wide={wide}
        box={stageBox}
        reading={reading}
      />
      <ol ref={list} className="pointer-events-none relative -mt-[var(--board-h)] py-[calc(var(--board-h)/2)]">
        {journey.steps.map((s, i) => (
          <li
            key={i}
            data-step={i}
            aria-current={i === current ? "step" : undefined}
            className={framed[i] ? "h-[calc(var(--board-h)*1.35)]" : "h-[var(--board-h)]"}
          >
            {/* The step's words for a screen reader, in their order; the eye reads them on the board's card. */}
            <p lang="en" dir="ltr" className="sr-only">
              {s.date}
            </p>
            <p lang="en" dir="ltr" className="sr-only">
              {s.text}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The board the steps are read on: the city's shore, its places, the pieces, the step's picture and its card. */
function JourneyStage({
  journey,
  pictures,
  framed,
  current,
  art,
  wide,
  box,
  reading: readingRef,
}: {
  journey: JourneyData;
  pictures: readonly EventPicture[];
  framed: readonly boolean[];
  current: number;
  art: boolean;
  wide: boolean;
  box: RefObject<HTMLDivElement | null>;
  reading: RefObject<Reading>;
}) {
  const { t } = useTranslate();
  const reduced = useReducedMotion();
  const [stage, setStage] = useState<Stage | null>(null);
  /** How far up from the board's foot its card reaches, in CSS px, for what is drawn (cardRoom reads it fresh for the travel). */
  const [cardTall, setCardTall] = useState(0);
  const [land, setLand] = useState<string | null>(null);
  // The Plus look (docs/plans/v2.0/history-journey.md, "the Plus look"): the
  // land's relief and the sea's depth in greys, from NASA's and NOAA's
  // surveys (app/history-relief), laid under the drawn shore. Only once the
  // answer is yes: a reader without Plus never sees it come and go, and a
  // reader with it sees the plain map until both pictures are in, then the
  // land comes up through it.
  const relief = usePlusFeatures() === true;
  const [reliefIn, setReliefIn] = useState(0);
  const clip = `journey-shore-${useId().replace(/[^A-Za-z0-9_-]/g, "")}`;
  // With it, the board is alive: the ground leans back as the board comes near
  // and the marks stand up off it (journeyCamera.ts, TILT), the pieces move
  // with the scroll, and the air has its life. Never with the app's motion off.
  const lean = relief && !reduced;
  const leaning = useRef(lean);
  // The step the board has travelled to, far enough for its picture to come.
  const [arrived, setArrived] = useState<number | null>(null);

  const ground = useRef<SVGGElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const fog = useRef<HTMLDivElement>(null);
  const air = useRef<HTMLCanvasElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const tiltNow = useRef(0);
  const marks = useRef(new Map<string, SVGGElement>());
  const names = useRef(new Map<string, HTMLParagraphElement>());
  const spots = useRef(new Map<string, WordBox>());
  const pieceEls = useRef(new Map<string, SVGGElement>());
  const arrowEls = useRef(new Map<string, SVGPathElement>());
  const title = useRef<HTMLParagraphElement>(null);
  const view = useRef<View | null>(null);
  const stageNow = useRef<Stage | null>(null);
  const size = useRef<string>("");
  // The names' sizes and the title's box, read where the page is laid out
  // (below, and when one of them changes its size), never in a frame of the
  // travel or the air: there a read after a write makes the browser lay the
  // page out again, on a phone once a name in each frame (2026-12-07).
  const wordSizes = useRef(new Map<string, { w: number; h: number }>());
  const titleBox = useRef<WordBox | null>(null);
  const placeAgain = useRef<() => void>(() => {});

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
      // And how far up the card reaches, which its words and the width set.
      const c = card.current;
      if (h > 0) setCardTall(c ? Math.max(0, Math.round(h - c.offsetTop)) : 0);
      // And the words on the board, for the travel to place and the air to keep clear.
      let grown = false;
      for (const [id, n] of names.current) {
        const was = wordSizes.current.get(id);
        const now = { w: n.offsetWidth, h: n.offsetHeight };
        if (was && was.w === now.w && was.h === now.h) continue;
        wordSizes.current.set(id, now);
        grown ||= Boolean(was);
      }
      const t = title.current;
      if (t) titleBox.current = { x: t.offsetLeft, y: t.offsetTop, w: t.offsetWidth, h: t.offsetHeight };
      // A name whose size changed after it was placed (its face came late) is placed again where it stands.
      if (grown) placeAgain.current();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (card.current) observer.observe(card.current);
    if (title.current) observer.observe(title.current);
    for (const n of names.current.values()) observer.observe(n);
    return () => observer.disconnect();
  }, [box]);

  const step = journey.steps[current];
  const lit = new Set(step?.places ?? []);
  const picture = step ? pictureFor(pictures, step.date) : null;
  // The step's picture stands on the board while it holds the screen, once the board has come to its place.
  const shown = picture && art && arrived === current ? current : null;
  const board = journey.board;

  // Read by draw, which stays the same function when the answer comes, so the
  // board does not travel again for it; the redraw below follows it.
  useLayoutEffect(() => {
    leaning.current = lean;
    stageNow.current = stage;
  }, [lean, stage]);

  /** How far up from the board's foot its card reaches, in CSS px. */
  const cardRoom = useCallback((s: Stage) => {
    const el = card.current;
    return el ? s.h - el.offsetTop : 0;
  }, []);

  /** The view that stands a step's frame on the board, above its card; in the Plus look fit to the leaning ground, so the lean does not leave it sitting low. */
  const fitFor = useCallback(
    (frame: Box, s: Stage, w: boolean) => {
      const area = stageAreas(s, w, cardRoom(s)).board;
      return leaning.current ? leanedViewFor(frame, s, area, journey.size) : viewFor(frame, s, area, journey.size);
    },
    [cardRoom, journey.size],
  );

  /** Sets the pieces and the arrows where the view puts them, at the point of its step the reader is at. */
  const drawBoard = useCallback(
    (s: Stage, v: View, deg: number) => {
      if (!board) return;
      const alive = leaning.current;
      const r = readingRef.current;
      const u = alive ? boardTurn(r.at, framed[r.step] ?? false) : 1;
      const zoom = zoomOf(s, v);
      // A mark lies on the ground, so it leans back with it.
      const flat = Math.cos((deg * Math.PI) / 180);
      const on = new Set<string>();
      for (const { piece, at, shows } of piecesAt(board, r.step, u, alive)) {
        const el = pieceEls.current.get(piece.id);
        if (!el) continue;
        on.add(piece.id);
        const q = leaned(s, deg, toScreen(s, v, at));
        const tall = pieceHeight(piece.kind, zoom, q.k, s.w, s.h);
        el.setAttribute("transform", `translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) scale(${tall.toFixed(3)} ${(tall * flat).toFixed(3)})`);
        el.style.opacity = shows.toFixed(3);
        el.style.visibility = shows > 0 ? "visible" : "hidden";
      }
      for (const [id, el] of pieceEls.current) if (!on.has(id)) el.style.visibility = "hidden";
      // The step's arrows: drawn with the scroll ahead of what moves, and whole on a board that stands still.
      const f = alive ? within(u, ARROWS) : 1;
      const width = Math.max(4, Math.min(8, 0.3 * pieceHeight("gun", zoom, 1, s.w, s.h)));
      for (const [key, path] of arrowEls.current) {
        const [si, ai] = key.split(":").map(Number);
        const arrow = board.steps[si]?.arrows[ai];
        if (!arrow || si !== r.step || f <= 0) {
          path.style.visibility = "hidden";
          continue;
        }
        path.setAttribute("d", arrowShape(wayTo(arrow.path, f).map((p) => leaned(s, deg, toScreen(s, v, p))), arrow.side === "city" ? width : width * 1.25, arrow.side === "city" ? 0.4 : 0.72));
        path.style.visibility = "visible";
      }
    },
    [board, framed, readingRef],
  );

  /** Sets the ground, its lean, the marks, the names and the pieces where a view puts them. */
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
        if (!name) continue;
        // Its size as the page's layout gave it; read here only for a name never measured.
        let k = wordSizes.current.get(p.id);
        if (!k) {
          k = { w: name.offsetWidth, h: name.offsetHeight };
          wordSizes.current.set(p.id, k);
        }
        spots.current.set(p.id, placeName(name, p, q.x, q.y - up, s, k));
      }
      drawBoard(s, v, deg);
    },
    [journey.places, journey.size, drawBoard],
  );

  useLayoutEffect(() => {
    placeAgain.current = () => {
      const s = stageNow.current;
      if (s && view.current) draw(s, view.current);
    };
  }, [draw]);

  // The board follows the reader's scroll through a step: the pieces' moves and the arrows.
  useEffect(() => {
    const read = readingRef.current;
    const follow = () => {
      const s = stageNow.current;
      if (s && view.current) drawBoard(s, view.current, tiltNow.current);
    };
    read.follows.add(follow);
    return () => {
      read.follows.delete(follow);
    };
  }, [drawBoard, readingRef]);

  // The travel to the step's places, and the picture after it (before the
  // first paint, so the board is never drawn at the wrong scale for a frame).
  useLayoutEffect(() => {
    if (!stage || !step) return;
    const target = fitFor(step.frame, stage, wide);
    const key = `${stage.w}x${stage.h}:${wide}`;
    const from = view.current;
    const resized = size.current !== key;
    size.current = key;
    let frame = 0;
    let wait = 0;
    if (!from || reduced || resized) {
      draw(stage, target);
      setArrived(current);
    } else {
      setArrived(null);
      const flight = flightBetween(from, target);
      const start = performance.now();
      const tick = (now: number) => {
        const k = Math.min(1, (now - start) / flight.ms);
        draw(stage, flight.at(HOUSE(k)));
        if (k < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      wait = window.setTimeout(() => setArrived(current), Math.round(flight.ms * PICTURE_ARRIVES));
    }
    return () => {
      if (frame) cancelAnimationFrame(frame);
      if (wait) window.clearTimeout(wait);
    };
    // The step's own frame follows `current`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, stage, wide, reduced, draw]);

  // The names that come and go are placed as they appear, and all of it again
  // when the lean comes or goes: then the step is stood anew for the ground's
  // new shape, where it is, without a journey (Plus's answer can come after the
  // first draw).
  const leanWas = useRef(lean);
  useLayoutEffect(() => {
    if (!stage || !view.current) return;
    if (leanWas.current !== lean) {
      leanWas.current = lean;
      if (step) {
        draw(stage, fitFor(step.frame, stage, wide));
        return;
      }
    }
    draw(stage, view.current);
    // The step and the width are the travel's (above); this follows the lean.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, stage, draw, land, lean, fitFor]);

  // The air of the step's moment, and the board's life while it is read
  // (./journeyAir.ts): smoke off the walls, the candles' pool, and the guns'
  // fire and the walls burning, where the step says so and only then.
  useStageAir({
    canvas: air,
    box,
    on: lean && stage !== null,
    air: step?.air ?? null,
    life: lean && !art && board ? (board.steps[current] ?? null) : null,
    look: (): Look | null => {
      const v = view.current;
      if (!stage || !v) return null;
      const deg = tiltNow.current;
      // The words on the board: its title, and the names of the step's places (both as last laid out).
      const words: WordBox[] = [];
      if (titleBox.current) words.push(titleBox.current);
      for (const id of lit) {
        const b = spots.current.get(id);
        if (b) words.push(b);
      }
      return { w: stage.w, h: stage.h, deg, at: (p) => leaned(stage, deg, toScreen(stage, v, p)), words, zoom: zoomOf(stage, v) };
    },
  });

  const walls = journey.places.find((p) => p.kind === "line" && p.line);
  const label = [...lit].map((id) => journey.places.find((p) => p.id === id)?.name).filter(Boolean).join(", ");
  const areas = stage ? stageAreas(stage, wide, cardTall) : null;
  const room = stage ? roomFor(stage, lean) : null;
  const near = (i: number) => Math.abs(i - current) <= 1 || i === shown;

  return (
    <div
      ref={box}
      data-thread-map=""
      data-under-bar=""
      data-journey-stage=""
      data-relief={relief ? "" : undefined}
      className={cn(
        "sticky top-[var(--history-sticky-top)] z-10 h-[var(--board-h)] overflow-hidden bg-night-soft lg:top-[calc(var(--history-sticky-top)+1rem)] lg:rounded-[18px] lg:ring-1 lg:ring-inset lg:ring-paper/10",
        // The board is a thing on the table, with its own colours on every
        // palette, as a picture keeps its own: on Light its names and its card
        // keep the night's colours and read on it (a dark island, app/globals.css).
        "dark-island",
      )}
    >
      {stage && room ? (
        // The board itself, stepping back while the step's picture stands on it.
        <div
          data-journey-board=""
          className={cn(
            "pointer-events-none absolute inset-0 motion-safe:transition-opacity motion-safe:duration-500 motion-safe:ease-[var(--ease-house)]",
            shown !== null ? "opacity-50" : "opacity-100",
          )}
        >
          {/* The ground: the shore and the walls, and in the Plus look the land's relief in greys, leaning back. */}
          <div
            ref={layer}
            aria-hidden
            data-journey-ground=""
            className="absolute"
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
            className="absolute inset-x-0 top-0 h-[42%] bg-gradient-to-b from-night-soft via-night-soft/45 to-transparent opacity-0"
          />
          {/* The step's arrows, painted on the board under its pieces: the city's solid white with a dark edge, the Sultan's a white line round the night, so each reads on land and sea. */}
          {board ? (
            <svg aria-hidden viewBox={`0 0 ${stage.w} ${stage.h}`} className="absolute inset-0 block h-full w-full">
              {board.steps.flatMap((s, si) =>
                s.arrows.map((a, ai) => (
                  <path
                    key={`${si}:${ai}`}
                    ref={(el) => {
                      if (el) arrowEls.current.set(`${si}:${ai}`, el);
                      else arrowEls.current.delete(`${si}:${ai}`);
                    }}
                    data-journey-arrow={a.side}
                    style={{ visibility: "hidden", fill: INK[a.side].fill, stroke: INK[a.side].stroke }}
                    strokeWidth={a.side === "city" ? 2.5 : 1.5}
                    strokeLinejoin="round"
                    paintOrder={a.side === "city" ? "stroke" : "normal"}
                  />
                )),
              )}
            </svg>
          ) : null}
          {/* The air of the moment and the board's life, under the pieces, so every mark stays whole and sharp over it: only in the Plus look, with the motion on. */}
          {lean ? (
            <canvas
              ref={air}
              aria-hidden
              data-journey-air=""
              className="absolute inset-0 block h-full w-full"
            />
          ) : null}
          {/* The pieces, each a mark lying on its place. They lie on the map's own points, so they keep its direction in every language, as its names do. */}
          {board ? (
            <svg aria-hidden data-journey-pieces="" viewBox={`0 0 ${stage.w} ${stage.h}`} className="absolute inset-0 block h-full w-full">
              {board.pieces.map((p) => (
                <g
                  key={p.id}
                  ref={(el) => {
                    if (el) pieceEls.current.set(p.id, el);
                    else pieceEls.current.delete(p.id);
                  }}
                  data-journey-piece={p.kind}
                  style={{ visibility: "hidden" }}
                >
                  <PieceMark kind={p.kind} />
                </g>
              ))}
            </svg>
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
        </div>
      ) : null}

      {/* The board's title, in its corner, as a map is titled: the city it is of. */}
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

      {/* The step's picture, first, over the board. */}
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
                reading={readingRef}
              />
            );
          })
        : null}

      {/* The step's words, on the card's own ground at the board's foot. Every
          step's card is here, one over another at the foot, each as tall as
          its words; the step's own shows, and the board keeps the room of the
          tallest, so it never moves for a card. A screen reader reads the
          words from the steps' list, in order. */}
      <div
        ref={card}
        aria-hidden
        data-journey-card=""
        className="pointer-events-none absolute inset-x-3 bottom-[calc(0.75rem+var(--board-card-inset,env(safe-area-inset-bottom,0px)))] grid lg:bottom-5 lg:start-5 lg:end-auto lg:w-[26rem]"
      >
        {journey.steps.map((s, i) => (
          <div
            key={i}
            className={cn(
              "col-start-1 row-start-1 self-end rounded-[14px] bg-night px-4 pb-3.5 pt-3 shadow-[0_16px_40px_-16px_rgb(0_0_0/0.7)] ring-1 ring-paper/12 lg:px-5 lg:pb-4 lg:pt-3.5",
              "motion-safe:transition-[opacity,translate,visibility] motion-safe:duration-300 motion-safe:ease-[var(--ease-house)]",
              i === current ? "visible translate-y-0 opacity-100" : "invisible translate-y-1 opacity-0",
            )}
          >
            <p lang="en" dir="ltr" className="font-sans text-caption font-semibold tabular-nums text-paper/75">
              {s.date}
            </p>
            <p
              lang="en"
              dir="ltr"
              className={cn("mt-0.5 font-sans text-ui leading-[1.55] text-paper lg:text-lede lg:leading-[1.5]", s.pivotal && "font-medium")}
            >
              {s.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** How far past the stage the ground's layer reaches, room for the lean at its most (none without the lean). */
function roomFor(s: Stage, lean: boolean): { x: number; y: number } {
  if (!lean) return { x: 0, y: 0 };
  const r = tiltRoom(s, TILT.most);
  return { x: Math.ceil(r.x) + 2, y: Math.ceil(r.y) + 2 };
}

/**
 * An arrow on the board along a way, as a campaign map draws one: a body that
 * widens from its tail toward its head, and a broad head at the way's end (or
 * where it has been drawn to). `width` is the body's width at its head, and
 * `tail` its width at its tail as a part of that: a solid arrow tapers far, an
 * arrow drawn as a line round the night only a little, so its line never
 * closes on itself.
 */
function arrowShape(points: readonly Pt[], width: number, tail = 0.4): string {
  const pts = points.filter((p, i) => i === 0 || Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y) > 0.5);
  if (pts.length < 2) return "";
  const seg = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
  const total = seg.reduce((a, b) => a + b, 0);
  const head = Math.min(width * 2.4, total * 0.6);
  const body = total - head;
  // The body's points to where the head begins, and its half width at each.
  const spine: Pt[] = [pts[0]];
  let run = 0;
  for (let i = 1; i < pts.length; i += 1) {
    if (run + seg[i - 1] >= body) {
      const t = seg[i - 1] > 0 ? (body - run) / seg[i - 1] : 0;
      spine.push({ x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * t, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * t });
      break;
    }
    run += seg[i - 1];
    spine.push(pts[i]);
  }
  const tip = pts[pts.length - 1];
  const base = spine[spine.length - 1];
  const half = (d: number) => (width / 2) * (tail + (1 - tail) * (body > 0 ? d / body : 1));
  const left: Pt[] = [];
  const right: Pt[] = [];
  let d = 0;
  spine.forEach((p, i) => {
    if (i > 0) d += Math.hypot(p.x - spine[i - 1].x, p.y - spine[i - 1].y);
    const a = spine[Math.max(0, i - 1)];
    const b = spine[Math.min(spine.length - 1, i + 1)];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const nx = -(b.y - a.y) / len;
    const ny = (b.x - a.x) / len;
    const w = half(d);
    left.push({ x: p.x + nx * w, y: p.y + ny * w });
    right.push({ x: p.x - nx * w, y: p.y - ny * w });
  });
  // The head: across the way at its base, to the tip.
  const hx = tip.x - base.x;
  const hy = tip.y - base.y;
  const hl = Math.hypot(hx, hy) || 1;
  const nx = -hy / hl;
  const ny = hx / hl;
  const wing = width * 1.25;
  const f = (p: Pt) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  return [
    `M${f(left[0])}`,
    ...left.slice(1).map((p) => `L${f(p)}`),
    `L${f({ x: base.x + nx * wing, y: base.y + ny * wing })}`,
    `L${f(tip)}`,
    `L${f({ x: base.x - nx * wing, y: base.y - ny * wing })}`,
    ...right.reverse().map((p) => `L${f(p)}`),
    "Z",
  ].join("");
}

/**
 * A piece's mark (lib/history/board.ts, MARK), in parts of its height about the
 * point it stands on; the board scales it to the piece's height and lays it on
 * the ground. Its line stays one width at every size.
 */
function PieceMark({ kind }: { kind: PieceKind }) {
  const { w, h } = MARK[kind];
  const ink = INK[SIDE_OF[kind]];
  const line = { fill: ink.fill, stroke: ink.stroke, strokeWidth: 1.5, vectorEffect: "non-scaling-stroke" as const, strokeLinejoin: "round" as const };
  switch (kind) {
    case "tower":
      return <rect x={-w / 2} y={-h / 2} width={w} height={h} {...line} paintOrder="stroke" />;
    case "gun":
      return (
        <>
          <circle r={w / 2} {...line} />
          <circle r={w * 0.15} fill={ink.stroke} />
        </>
      );
    case "pavilion":
      return (
        <>
          <circle r={w / 2} {...line} />
          <circle r={w * 0.22} {...line} />
        </>
      );
    case "ranks":
    case "tent":
      return <circle r={w / 2} {...line} />;
  }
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

/** Sets a place's name (of its size, as laid out) beside its mark (a point or a line) or on it (water), kept inside the stage, and says where it stands. */
function placeName(el: HTMLElement, p: JourneyPlace, x: number, y: number, s: Stage, { w, h }: { w: number; h: number }): WordBox {
  const gap = p.kind === "line" ? 14 : 12;
  // On its own side of the mark; on the other where its own would run off the board, so it is never pushed back over its mark.
  const east = x + gap;
  const west = x - gap - w;
  let left = p.side === "over" ? x - w / 2 : p.side === "left" ? (west >= 10 ? west : east) : east + w <= s.w - 10 ? east : west;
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
 * A step's picture on the board, framed as a plate, with who made it and its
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

  // The scene: one canvas while the picture is on the board, drawn as the
  // reader scrolls through its part of the step, and given back when it leaves.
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
      scene?.draw(read.step === step ? Math.min(1, read.at / ART_HOLDS) : read.step > step ? 1 : 0);
    };
    const map = new Image();
    map.decoding = "async";
    // In the apps the map is the website's (lib/history/media.ts), and WebGL takes a picture
    // from another address only when it came as one it may read: the website says it may.
    map.crossOrigin = "anonymous";
    const build = () => {
      if (!live || scene) return;
      const k = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(size.w * k);
      el.height = Math.round(size.h * k);
      scene = depthScene(el, pic, map);
      if (!scene) return;
      draw();
      setMoving(true);
      read.follows.add(follow);
    };
    map.src = depth;
    // The depth map decoded before WebGL takes it, away from the page's work:
    // taken as it loaded, its decode ran in the frame the picture came in, a
    // third of that frame's stall at a phone's pace (2026-12-07).
    map.decode().then(build, () => {
      if (map.complete && map.naturalWidth > 0) build();
    });
    return () => {
      live = false;
      if (frame) cancelAnimationFrame(frame);
      read.follows.delete(follow);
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
            // The scene draws this picture with WebGL (./depthScene.ts); in the apps it is the
            // website's, which WebGL reads only when it came as shared, as the website allows.
            // Before its address, so it is asked for once, already as shared.
            crossOrigin={depth ? "anonymous" : undefined}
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
      <figcaption lang="en" dir="ltr" className="px-1 pb-0.5 pt-1.5 font-sans text-[13px] leading-snug text-paper/65">
        {creditByline(picture.credit)}
      </figcaption>
    </figure>
  );
}
