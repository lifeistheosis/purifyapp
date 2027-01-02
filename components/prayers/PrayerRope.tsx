"use client";

// The prayer rope (2.1; his yes of 2026-12-19 to docs/plans/v2.1/suggestions/rope-3d-2.md, "beautiful. add haptic
// feedback every time the person clicks also"; the build's plan: docs/plans/v2.1/rope-build.md).
//
// The approved screen: the prayer and its words, the count, "Tap anywhere for the next knot", Pray with and Your
// rope, and down the right side our own 3D rope of black wool, the knot in hand lit and level with the count (the
// fixed still, 4679dc5be). Since his "build and push live" of 2026-12-19 the rope down the side is a "(" (his words:
// "can you make it ( type of design rather than virtical", "do a bigger curve", "move left", "allow the rope to go
// under the UI it gives the UI more depth"; docs/plans/v2.1/rope-arc/): it bends round an arc whose deepest point is
// the knot in hand and passes under the prayer's words, which stand on the app's halo on a dark island, as Up close's
// do. A tap anywhere is the next knot: the rope moves round the arc one knot, setting off and coming to rest softly
// (lib/prayers/ropeGlide.ts), the next knot comes into the light, and the phone gives a small tick. After every tenth knot the rope moves on past its wooden bead. The rope and all of Your rope are free for every reader (his word, 2026-12-19); Ambience under Pray
// with stays Plus, as everywhere.
//
// The page holds still (his words on build 115, 2026-12-23 and 24: "I'm able to scroll up and down", "I'm able to scroll
// down on the prayer rope section"): it is the screen under the bar and no more, with everything on it between that bar
// and what floats at the foot, its spaces closing up on a short phone (app/globals.css, "The rope's page holds still").
// It was at least a whole screen tall with the tab bar's room under it, so it slid under the finger that prayed it, and
// on a small phone Your rope stood behind the tab bar.
//
// The rope's end is a prayer's end (his rule, "A finish is a moment of its own"): the last knot stays in the light as
// the rope fades, Purify's cross is lit where it was, its soft pool growing to rest, and "Glory to God." comes under the
// count, as a rule's end has it (./service/RuleEnd.tsx). Nothing loops; the next tap begins the rope again.
//
// The rope is drawn from pictures rendered once, not a live 3D view (light on older phones): each knot, the bead and a
// place of the cord at each resting angle of the arc, in its standing light and again with the hand's light on it
// (public/art/rope/<skin>/arc, rendered by scripts/rope/render.mjs, mapped in data/prayers/rope-arc.json), set along the
// arc on a canvas. The lit pass shows only in a soft band where the hand is, so a knot catches the light as it comes
// into the band and leaves it in shade. No glow and no rays: the light is the render's own. A skin is its own pictures
// (data/prayers/rope-skins.json), so skins to come are new files, not code (his word, 2026-12-19); black wool is the
// rope until then. The straight strip it replaced (public/art/rope/<skin>/dark.webp and lit.webp) stays as the way back.
//
// Up close, for Plus (his pick of 2026-12-19, "use this design"): the same rope seen from the hand, chosen in Your rope
// under Look (./RopeUpClose.tsx). A reader without Plus sees it there with the Plus mark's padlock, never hidden, as
// Ambience is shown in Pray with; a tap on it opens Plus. It stands where the page is upright (a phone, a tablet held
// so); on a computer the rope is down the side and Look is not offered. Over the wool the page is a dark island on every
// palette, its words on the app's own halo (doctrine-shadow).

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { T } from "@/components/i18n/T";
import { PlusLock } from "@/components/billing/PlusMark";
import { useUpgradeModal } from "@/components/billing/UpgradeModal";
import { PrayWith } from "@/components/player/PrayWith";
import { Sheet } from "@/components/ui/Sheet";
import { Sliders } from "@/components/ui/icons/Sliders";
import { cn } from "@/lib/cn";
import { useExpectedPlusFeatures, usePlusFeatures } from "@/lib/entitlements/usePlusFeatures";
import {
  DEFAULT_SKIN,
  KNOT_COUNTS,
  ROPE_LINES,
  lineOf,
  placeFor,
  ARC_COMPUTER,
  ROPE_ARC,
  ropeArcArt,
  ropeArcAt,
  ropeArcPiece,
  ropeArcSprites,
  ropeDone,
  upCloseFits,
  useRopeChoice,
  writeRopeChoice,
  type KnotCount,
  type RopeArcPass,
  type RopeLook,
} from "@/lib/prayers/rope";
import { finishedSomething } from "@/lib/review/store";
import { glide, handOver, pace } from "@/lib/prayers/ropeGlide";
import { letGo, ropePicture, type RopePicture } from "@/lib/prayers/ropePicture";
import { haptic, useReducedMotion } from "@/lib/ui/motion";

import { RopeEndLamp } from "./RopeEndLamp";
import { RopeUpClose } from "./RopeUpClose";

/** One knot's place on the screen, in CSS pixels (232 at 2x: scripts/rope/arc.html), along the arc. */
export const PLACE_PX = ROPE_ARC.place;
/** The hand's light reaches this far above and below the hand's line (app/globals.css, .rope-hand-light): the lit rope is drawn there alone. */
export const HAND_LIGHT_PX = 128;
/** The box the arc is drawn in, at the section's right: as far in as the knot in hand and its neighbours reach. */
export const ARC_BOX_PX = 240;
/**
 * On a computer the box stands beside the column of words (app/globals.css, "The rope's page on a computer"): the knot
 * in hand's middle this far in from its start, and the box as wide as the arc reaches at ARC_COMPUTER's angle.
 */
export const ARC_COMPUTER_APEX_PX = 130;
export const ARC_COMPUTER_BOX_PX = 470;

export function PrayerRope() {
  const { t } = useTranslate();
  const choice = useRopeChoice();
  const reduced = useReducedMotion();
  const [count, setCount] = useState(0);
  // The knots the rope has moved on since the page opened, one a tap: Up close plays its loop once for each.
  const [travel, setTravel] = useState(0);
  const [open, setOpen] = useState(false);
  const plus = usePlusFeatures();
  const expectedPlus = useExpectedPlusFeatures();
  const upgrade = useUpgradeModal();
  const fits = useUpCloseFits();
  const computer = useComputer();
  // Plus, or Plus expected on this device while the answer comes, so a holder's rope does not change under the eye.
  const hasPlus = plus === true || (plus === null && expectedPlus === true);
  const upClose = choice.look === "up-close" && hasPlus && fits;
  const section = useRef<HTMLElement>(null);
  const countLine = useRef<HTMLParagraphElement>(null);
  const handY = useHandLine(section, countLine);
  useRoomToSpare(section);
  // The count the next tap reads, kept beside the state, so a tap never works from a count that is out of date.
  const countRef = useRef(0);
  const line = lineOf(choice.line);
  const done = ropeDone(count, choice.knotCount);

  const next = useCallback(() => {
    // A small tick under the thumb on every knot (his word): the phone's own haptics in the apps, a short vibration
    // where the website's browser has one.
    haptic("light");
    const c = countRef.current;
    // After a rope prayed to its end, the next tap is the next rope's first knot. Nothing of it is kept.
    const n = ropeDone(c, choice.knotCount) ? 1 : c + 1;
    countRef.current = n;
    setCount(n);
    setTravel((x) => x + 1);
    // A whole rope: nothing comes here, and on a calm page afterwards the store's own window may (components/review/ReviewHost.tsx).
    if (ropeDone(n, choice.knotCount)) finishedSomething("rope");
  }, [choice.knotCount]);

  const pick = (patch: Partial<{ knotCount: KnotCount; line: string }>) => {
    writeRopeChoice({ ...choice, ...patch } as typeof choice);
    // A new rope, or a new prayer, starts at its first knot.
    countRef.current = 0;
    setCount(0);
  };
  // The look changes how the rope is seen, never where the hand is on it.
  const pickLook = (look: RopeLook) => {
    if (look === "up-close" && plus === false) {
      upgrade.open("general");
      return;
    }
    writeRopeChoice({ ...choice, look });
  };

  return (
    <section
      ref={section}
      data-prayer-rope=""
      data-rope-look={upClose ? "up-close" : "side"}
      className={cn("rope-page dark-island rope-island relative isolate overflow-hidden bg-night px-5", upClose && "rope-up-close")}
    >
      {/* The whole field is the rope: a tap anywhere on it is the next knot. */}
      <button
        type="button"
        onClick={next}
        aria-label={t("prayers.rope.advanceAria", { current: String(done ? choice.knotCount : count), total: String(choice.knotCount) })}
        className="absolute inset-0 z-0 cursor-pointer"
      />
      {upClose ? (
        <RopeUpClose travel={travel} ended={done} reduced={reduced} skin={DEFAULT_SKIN} />
      ) : (
        <>
          <RopeView place={done ? null : placeFor(count)} handY={handY} reduced={reduced} skin={DEFAULT_SKIN} computer={computer} />
          {/* The rope's end: Purify's cross lit where the last knot was held, in the rope's own place on the arc. */}
          {done ? (
            <RopeEndLamp
              className="rope-end-lamp pointer-events-none absolute z-0 grid w-[100px] -translate-y-1/2 place-items-center"
              style={{ top: "var(--rope-hand, 50%)", ...(computer ? {} : { insetInlineEnd: ROPE_ARC.inset - 50 }) }}
            />
          ) : null}
        </>
      )}

      {/* Where the phone's bar is not (a computer), the page names itself; on a phone the bar's title is the h1. */}
      <h1 className="hidden text-title-sm text-paper md:block md:sr-only native-md-hidden">
        <T k="prayers.rope.title" />
      </h1>
      {/* The words, the count and the controls, with the spaces between them (.rope-words): each space has the size it was
          drawn at and gives way, all of them together, where the screen is short. */}
      <div className="rope-room relative z-[1] pointer-events-none">
        <div className="rope-words doctrine-shadow">
          <p data-rope-name="" className="pe-24 font-sans text-caption font-semibold text-paper/60">
            <T k={line.name} />
          </p>
          <p data-rope-prayer="" className="max-w-[calc(30ch+6rem)] pe-24 font-serif text-title-sm leading-[1.45] text-paper">
            <T k={line.words} />
          </p>
          <p ref={countLine} data-rope-count="" className="pe-24 font-sans text-paper" aria-live="polite">
            <span className="rope-number text-[64px] font-semibold leading-none tabular-nums">{done ? choice.knotCount : count}</span>
            <span className="ms-2 text-ui text-paper/60">{t("prayers.rope.ofTotal", { total: String(choice.knotCount) })}</span>
          </p>
          {/* Under the count, one place that keeps one height: the hint while the rope is prayed, and at its end the
              rope's close, as a rule's end has it. The close's own lines, never seen, hold the place's height from the
              first knot, so nothing under it moves when the rope ends. */}
          <div data-rope-hint="" className="grid pe-24">
            <div aria-hidden className="invisible col-start-1 row-start-1">
              <RopeEndLines />
            </div>
            <p className={cn("col-start-1 row-start-1 font-sans text-caption text-paper/60", done && "invisible")}>
              <T k="prayers.rope.tapNext" />
            </p>
            <div data-rope-end="" data-moment={done ? "" : undefined} aria-live="polite" className="col-start-1 row-start-1">
              {done ? <RopeEndLines /> : null}
            </div>
          </div>
          {/* The controls alone take a tap: the room beside them is the rope's, as the whole field is. */}
          <div data-rope-controls="" className="flex flex-col items-start pe-24 [&>*]:pointer-events-auto">
            <PrayWith className="flex-wrap" ask={false} />
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="tap-press inline-flex min-h-11 items-center gap-2 px-3 font-sans text-detail font-semibold text-paper/80"
            >
              <Sliders size={16} aria-hidden />
              <T k="prayers.rope.yourRope" />
            </button>
          </div>
        </div>
      </div>

      <Sheet open={open} onClose={() => setOpen(false)} title={t("prayers.rope.yourRope")}>
        <Choice
          legend={t("prayers.rope.knots")}
          value={String(choice.knotCount)}
          options={KNOT_COUNTS.map((n) => [String(n), String(n)])}
          onPick={(v) => pick({ knotCount: Number(v) as KnotCount })}
        />
        <Choice
          legend={t("prayers.rope.prayerLine")}
          value={choice.line}
          options={ROPE_LINES.map((l) => [l.id, t(l.name)])}
          onPick={(v) => pick({ line: v })}
        />
        {/* Look, where Up close can stand: down the side for every reader, Up close for Plus, its lock shown. */}
        {fits ? (
          <Choice
            legend={t("prayers.rope.look")}
            value={upClose ? "up-close" : "side"}
            options={[
              ["side", t("prayers.rope.lookSide")],
              ["up-close", t("prayers.rope.lookUpClose")],
            ]}
            locked={plus === false ? { value: "up-close", label: t("prayers.rope.lookUpCloseLocked") } : undefined}
            onPick={(v) => pickLook(v as RopeLook)}
          />
        ) : null}
      </Sheet>
    </section>
  );
}

/** The rope's close: "Glory to God.", as a rule's end says it, and how to begin again. */
function RopeEndLines() {
  return (
    <>
      <p data-rope-end-words="" className="font-serif text-body italic leading-[1.6] text-paper/80">
        <T k="prayers.rope.glory" />
      </p>
      <p data-rope-end-after="" className="mt-1 font-sans text-caption text-paper/55">
        <T k="prayers.rope.prayed" />
      </p>
    </>
  );
}

/**
 * Where the knot in hand stands: level with the count (the fixed still, 4679dc5be), measured from the top of the
 * rope's section. The count moves when the prayer's words wrap otherwise (another prayer, another language, the
 * face arriving), so it is measured again whenever the section or the words around the count change size.
 *
 * It is written onto the page itself (--rope-hand) before the page is painted, and not only kept: in the apps a page
 * switch takes its picture of the new page before anything set here is drawn, so the band of the hand's light stood at
 * the middle and then jumped 126px to the count as the page came in (the gate for build 116).
 */
type ElementRef = RefObject<HTMLElement | null>;

function useHandLine(section: ElementRef, mark: ElementRef): number | null {
  const [y, setY] = useState<number | null>(null);
  useLayoutEffect(() => {
    const s = section.current;
    const m = mark.current;
    if (!s || !m) return;
    const measure = () => {
      const a = m.getBoundingClientRect();
      const b = s.getBoundingClientRect();
      const line = Math.round(a.top - b.top + a.height / 2);
      s.style.setProperty("--rope-hand", `${line}px`);
      setY(line);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(s);
    if (m.parentElement) watch.observe(m.parentElement);
    void document.fonts?.ready.then(measure);
    return () => watch.disconnect();
  }, [section, mark]);
  return y;
}

/**
 * Says when the page's words do not fit the screen even with every space closed up (the largest text on a small phone,
 * a long language with the player open): only then the page may be drawn up and down, so nothing on it is out of reach
 * (.rope-page[data-rope-over]).
 */
function useRoomToSpare(section: ElementRef) {
  useLayoutEffect(() => {
    const s = section.current;
    const words = s?.querySelector<HTMLElement>(".rope-words");
    const last = words?.querySelector<HTMLElement>("[data-rope-controls]");
    const room = words?.parentElement;
    if (!s || !words || !last || !room) return;
    // Where the last control ends, without the room added under it once the page may be drawn up.
    const over = () => {
      const end = last.offsetTop + last.offsetHeight - (parseFloat(getComputedStyle(last).paddingBottom) || 0);
      return end - words.offsetTop > room.clientHeight + 1;
    };
    // As drawn; where that is too much, as a short screen has it; and only what is too much even so may be drawn up.
    const measure = () => {
      const drawnUp = s.scrollTop;
      s.removeAttribute("data-rope-over");
      s.removeAttribute("data-rope-close");
      if (over()) s.setAttribute("data-rope-close", "");
      if (over()) s.setAttribute("data-rope-over", "");
      if (drawnUp) s.scrollTo({ top: drawnUp, behavior: "instant" });
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(room);
    for (const part of words.children) watch.observe(part);
    void document.fonts?.ready.then(measure);
    return () => watch.disconnect();
  }, [section]);
}

function Choice({
  legend,
  value,
  options,
  locked,
  onPick,
}: {
  legend: string;
  value: string;
  options: [string, string][];
  /** An option for Plus that this reader does not have: shown with the Plus mark's padlock, never hidden. */
  locked?: { value: string; label: string };
  onPick: (v: string) => void;
}) {
  return (
    <fieldset className="mb-5">
      <legend className="mb-2 font-sans text-caption font-semibold text-paper/60">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map(([k, label]) => (
          <button
            key={k}
            type="button"
            aria-pressed={value === k}
            aria-label={locked?.value === k ? locked.label : undefined}
            onClick={() => onPick(k)}
            className="tap-press ui-chip"
          >
            {label}
            {locked?.value === k ? <PlusLock size={12} className="opacity-70" /> : null}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Whether the page is a computer's (Tailwind's md and up), where the rope stands beside the words, half as large again. */
function useComputer(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(min-width: 48rem)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(min-width: 48rem)").matches,
    () => false,
  );
}

/** Whether Up close can stand on this page: upright (a phone, a tablet held so), measured below the bar. */
function useUpCloseFits(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener("resize", onChange);
      return () => window.removeEventListener("resize", onChange);
    },
    () => upCloseFits(window.innerWidth, window.innerHeight - 48),
    () => false,
  );
}

/**
 * The rope down the right side, as a "(" (lib/prayers/rope.ts, "The side look as a "(""). `place` is the place on the
 * rope that stands in the hand (placeFor), or null at the rope's end, where the rope fades with its last knot in the
 * light and rests out of sight until the next rope begins at its first knot. `handY` is the hand's line, level with the
 * count (null until it is measured: the middle). The rope moves round the arc on every frame, setting off and coming to
 * rest softly (glide), drawn on two canvases: its standing light down the whole screen, and the hand's light in the soft
 * band on the hand's line, a canvas no larger than that band. Reduced motion moves it at once. In a right-to-left language the whole is mirrored: a ")" down the left side.
 */
function RopeView({ place, handY, reduced, skin, computer }: { place: number | null; handY: number | null; reduced: boolean; skin: string; computer: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const dark = useRef<HTMLCanvasElement>(null);
  const lit = useRef<HTMLCanvasElement>(null);
  const art = useRef<{ dark: RopePicture; lit: RopePicture } | null>(null);
  const at = useRef(place ?? 0);
  const speed = useRef(0);
  const keeps = useRef(pace());
  const target = useRef(place ?? 0);
  const frame = useRef(0);
  const hand = useRef(handY);

  const draw = useCallback(() => {
    const b = box.current;
    const pictures = art.current;
    if (!b || !pictures) return;
    const width = b.clientWidth;
    const height = b.clientHeight;
    // Until the line is kept it is read off the page, where it was written first (useHandLine).
    const hy = hand.current ?? (parseFloat(getComputedStyle(b).getPropertyValue("--rope-hand")) || height / 2);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const map = ropeArcSprites(skin, computer);
    // A phone's rope stands 116px in from the screen's edge; a computer's beside the words, half as large again, and
    // drawn only so far round the arc that it never turns back (lib/prayers/rope.ts, ARC_COMPUTER).
    const zoom = computer ? ARC_COMPUTER.zoom : 1;
    const apexX = computer ? ARC_COMPUTER_APEX_PX : width - ROPE_ARC.inset;
    const maxF = computer ? (ARC_COMPUTER.maxDegrees * Math.PI) / 180 : Infinity;
    const at2 = { apexX, hy, zoom, scale: map.scale, maxF, width, behind: keeps.current.behind() };
    // The lit rope only where its light is seen: the band on the hand's line, not the whole screen again.
    const layers = [
      [dark.current, map.dark, pictures.dark, 0, height],
      [lit.current, map.lit, pictures.lit, hy - HAND_LIGHT_PX, HAND_LIGHT_PX * 2],
    ] as const;
    for (const [canvas, pass, picture, top, tall] of layers) {
      if (!canvas) continue;
      const w = Math.round(width * dpr);
      const h = Math.round(tall * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const g = canvas.getContext("2d");
      if (!g) continue;
      // On a plain screen the pictures are drawn at a half or a third of their size, and a bitmap is not softened for
      // that by itself, as an <img> is: the wool would glitter as it moves.
      g.imageSmoothingQuality = dpr < 1.5 ? "medium" : "low";
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, w, h);
      g.setTransform(dpr, 0, 0, dpr, 0, -top * dpr);
      const first = Math.floor(at.current) - 4;
      const last = Math.ceil(at.current) + 4;
      // The cord first, a place of it between each two knots, under them all: it shows only between the knots.
      for (let q = first; q < last; q++) drawArcPiece(g, picture, pass, "cord", q + 0.5 - at.current, at2);
      // Then the knots and the bead, the farthest from the hand first, so the knot in hand lies over its neighbours.
      const places: number[] = [];
      for (let q = first; q <= last; q++) places.push(q);
      places.sort((a, c) => Math.abs(c - at.current) - Math.abs(a - at.current));
      for (const q of places) drawArcPiece(g, picture, pass, ropeArcPiece(q), q - at.current, at2);
    }
  }, [skin, computer]);

  // The skin's two pictures, read before the first drawing, so the rope arrives whole, and let go when the view leaves.
  useEffect(() => {
    let live = true;
    let held: RopePicture[] = [];
    // A computer takes its own, larger pictures, so the rope drawn half as large again stays sharp.
    void Promise.all([ropePicture(ropeArcArt(skin, "dark", computer)), ropePicture(ropeArcArt(skin, "lit", computer))]).then(
      ([d, l]) => {
        held = [d, l];
        if (!live) {
          held.forEach(letGo);
          return;
        }
        art.current = { dark: d, lit: l };
        draw();
      },
      () => {},
    );
    return () => {
      live = false;
      art.current = null;
      held.forEach(letGo);
    };
  }, [skin, computer, draw]);

  useEffect(() => {
    if (place === null) return;
    // A new rope begins at its first knot, where a turn begins: set there at once, while the rope is out of sight.
    if (place < target.current || reduced) {
      at.current = place;
      speed.current = 0;
    }
    target.current = place;
    cancelAnimationFrame(frame.current);
    if (reduced) {
      draw();
      return;
    }
    let last = performance.now();
    const step = (now: number) => {
      if (now > last) keeps.current.frame(now - last);
      const on = glide(at.current, speed.current, target.current, now - last);
      at.current = on.at;
      speed.current = on.speed;
      last = Math.max(last, now);
      draw();
      if (at.current < target.current) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
  }, [place, reduced, draw]);

  useEffect(() => {
    const b = box.current;
    draw();
    const onResize = () => draw();
    window.addEventListener("resize", onResize);
    const watch = b ? new ResizeObserver(onResize) : null;
    if (b) watch?.observe(b);
    return () => {
      window.removeEventListener("resize", onResize);
      watch?.disconnect();
    };
  }, [draw]);

  // The hand's line found (or moved): the rope stands on it at once.
  useEffect(() => {
    hand.current = handY;
    draw();
  }, [handY, draw]);

  return (
    <div
      ref={box}
      aria-hidden
      data-rope-view=""
      data-rope-arc=""
      data-mock-allow="palette"
      data-mock-why="the rope's own black wool and its light, rendered once, the same on every palette"
      className={cn(
        "pointer-events-none absolute inset-y-0 end-0 z-0 transition-opacity duration-700 ease-[var(--ease-house)] motion-reduce:transition-none",
        place === null ? "opacity-0" : "opacity-100",
      )}
      style={{ width: computer ? ARC_COMPUTER_BOX_PX : ARC_BOX_PX }}
    >
      <canvas ref={dark} className="absolute inset-0 h-full w-full rtl:-scale-x-100" />
      {/* The hand's light: the lit rope, seen only in a soft band on the hand's line, where the knot in hand is. */}
      <div className="rope-hand-light absolute inset-x-0" style={{ top: `calc(var(--rope-hand, 50%) - ${HAND_LIGHT_PX}px)`, height: HAND_LIGHT_PX * 2 }}>
        <canvas ref={lit} className="absolute inset-0 h-full w-full rtl:-scale-x-100" />
      </div>
    </div>
  );
}

/**
 * One piece of the rope (a knot, the bead or a place of the cord) `k` places round the arc from the hand, the knot in
 * hand at `place.apexX`, drawn `place.zoom` times its phone size from pictures of `place.scale` pixels a CSS pixel,
 * and nothing past `place.maxF` round the arc. At a resting place it is its own render; between two it is drawn from
 * the nearest angle turned the rest of the way, one angle handing over to the next midway: the same outline, so its light
 * moves with it and nothing is doubled. Past the last angle a pass holds,
 * its last is turned on; more than a place past it, the piece is out of sight.
 */
type ArcPlace = { apexX: number; hy: number; zoom: number; scale: number; maxF: number; width: number; behind: boolean };

function drawArcPiece(g: CanvasRenderingContext2D, picture: RopePicture, pass: RopeArcPass, piece: string, k: number, place: ArcPlace) {
  const list = pass.sprites[piece];
  if (!list || k < pass.from - 1 || k > pass.to + 1) return;
  const { x, y, f } = ropeArcAt(k, place.apexX, place.hy, place.zoom);
  // A place of the cord reaches half a place either way: it is drawn only between two knots that are, so the rope never
  // ends in a loose strand where a computer's stops.
  const reach = piece === "cord" ? (0.5 * ROPE_ARC.place) / ROPE_ARC.radius : 0;
  if (Math.abs(f) + reach > place.maxF + 1e-9) return;
  const size = place.zoom / place.scale;
  // Out past the screen's edge, where the arc leaves it: not drawn at all.
  if (x - (list[0].w * size) / 2 > place.width) return;
  const k0 = Math.floor(k);
  const near = Math.min(Math.max(k0, pass.from), pass.to);
  const share = k0 >= pass.from && k0 < pass.to ? k - k0 : 0;
  const one = (kk: number, alpha: number) => {
    const s = list[kk - pass.from];
    const turn = f - (kk * ROPE_ARC.place) / ROPE_ARC.radius;
    g.save();
    g.globalAlpha = alpha;
    g.translate(x, y);
    g.rotate(-turn);
    g.drawImage(picture, s.x, s.y, s.w, s.h, -s.ax * size, -s.ay * size, s.w * size, s.h * size);
    g.restore();
  };
  // At its angle, or between two: one hands over to the next on the way, and only then are both drawn.
  const over = share > 0.001 ? handOver(share, place.behind) : 0;
  if (over < 1) one(near, 1);
  if (over > 0) one(near + 1, over);
}
