"use client";

// The prayer rope (2.1; his yes of 2026-12-19 to docs/plans/v2.1/suggestions/rope-3d-2.md, "beautiful. add haptic
// feedback every time the person clicks also"; the build's plan: docs/plans/v2.1/rope-build.md).
//
// The approved screen: the prayer and its words, the count, "Tap anywhere for the next knot", Pray with and Your
// rope, and down the right side our own 3D rope of black wool, the knot in hand lit and level with the count (the
// fixed still, 4679dc5be). A tap anywhere is the next knot: the rope slides up one knot at a steady speed, the next
// knot comes into the light, and the phone gives a small tick. After every tenth knot the rope slides on past its
// wooden bead. The rope and all of Your rope are free for every reader (his word, 2026-12-19); Ambience under Pray
// with stays Plus, as everywhere.
//
// The rope's end is a prayer's end (his rule, "A finish is a moment of its own"): the last knot stays in the light as
// the rope fades, Purify's cross is lit where it was, its soft pool growing to rest, and "Glory to God." comes under the
// count, as a rule's end has it (./service/RuleEnd.tsx). Nothing loops; the next tap begins the rope again.
//
// The rope is drawn from frames rendered once, not a live 3D view (light on older phones): one turn of the rope,
// ten knots and the bead, in its standing light and again with the hand's light on it (public/art/rope/<skin>,
// rendered by scripts/rope/render.mjs). The dark turn repeats down the side; the lit one shows only in a soft band
// where the hand is, so a knot catches the light as it slides into the band and leaves it in shade. No glow and no
// rays: the light is the render's own. A skin is its own pair of pictures (data/prayers/rope-skins.json), so skins
// to come are new files, not code (his word, 2026-12-19); black wool is the rope until then.
//
// Up close, for Plus (his pick of 2026-12-19, "use this design"): the same rope seen from the hand, chosen in Your rope
// under Look (./RopeUpClose.tsx). A reader without Plus sees it there with the Plus mark's padlock, never hidden, as
// Ambience is shown in Pray with; a tap on it opens Plus. It stands where the page is upright (a phone, a tablet held
// so); on a computer the rope is down the side and Look is not offered. Over the wool the page is a dark island on every
// palette, its words on the app's own halo (doctrine-shadow).

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type RefObject } from "react";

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
  TURN_PLACES,
  lineOf,
  placeFor,
  recordRopePrayed,
  ropeArt,
  ropeDone,
  upCloseFits,
  useRopeChoice,
  writeRopeChoice,
  type KnotCount,
  type RopeLook,
} from "@/lib/prayers/rope";
import { haptic, useReducedMotion } from "@/lib/ui/motion";

import { RopeEndLamp } from "./RopeEndLamp";
import { RopeUpClose } from "./RopeUpClose";

/** One knot's place on the screen, in CSS pixels (232 at 2x: scripts/rope/strip.html). */
export const PLACE_PX = 116;
/** One turn of the rope, ten knots and the bead. */
export const TURN_PX = PLACE_PX * TURN_PLACES;
/** The rope's width on the screen (the render's 420 at 2x). */
export const ROPE_WIDTH_PX = 210;
/** The steady speed of the slide: one knot's place in this many milliseconds. */
export const MS_A_PLACE = 380;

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
  // Plus, or Plus expected on this device while the answer comes, so a holder's rope does not change under the eye.
  const hasPlus = plus === true || (plus === null && expectedPlus === true);
  const upClose = choice.look === "up-close" && hasPlus && fits;
  const section = useRef<HTMLElement>(null);
  const countLine = useRef<HTMLParagraphElement>(null);
  const handY = useHandLine(section, countLine);
  const startedAt = useRef<string>("");
  // The count the next tap reads, kept beside the state so the tap's own work (the rope prayed, kept once) is done in
  // the handler and never inside a state update, which React may run twice.
  const countRef = useRef(0);
  const line = lineOf(choice.line);
  const done = ropeDone(count, choice.knotCount);

  const next = useCallback(() => {
    // A small tick under the thumb on every knot (his word): the phone's own haptics in the apps, a short vibration
    // where the website's browser has one.
    haptic("light");
    const c = countRef.current;
    // A rope's first knot, or the first of the next rope after one prayed, marks when this rope began.
    if (c === 0 || ropeDone(c, choice.knotCount)) startedAt.current = new Date().toISOString();
    const n = ropeDone(c, choice.knotCount) ? 1 : c + 1;
    // The rope's last knot: the rope prayed, kept once in the reader's own record.
    if (ropeDone(n, choice.knotCount)) recordRopePrayed(choice, startedAt.current);
    countRef.current = n;
    setCount(n);
    setTravel((x) => x + 1);
  }, [choice]);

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
      className={cn("relative isolate min-h-[calc(100svh-3rem)] overflow-hidden bg-night px-5 pb-10 pt-6", upClose && "dark-island rope-up-close")}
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
          <RopeView place={done ? null : placeFor(count)} handY={handY} reduced={reduced} skin={DEFAULT_SKIN} />
          {/* The rope's end: Purify's cross lit where the last knot was held, in the rope's own place. */}
          {done ? (
            <RopeEndLamp
              className="pointer-events-none absolute end-0 z-0 grid w-[100px] -translate-y-1/2 place-items-center"
              style={{ top: handY ?? "50%" }}
            />
          ) : null}
        </>
      )}

      <div className={cn("pointer-events-none relative z-[1] flex flex-col pe-24", upClose && "doctrine-shadow")}>
        {/* Where the phone's bar is not (a computer), the page names itself; on a phone the bar's title is the h1. */}
        <h1 className="mt-4 hidden font-sans text-title-sm font-semibold text-paper md:block native-md-hidden">
          <T k="prayers.rope.title" />
        </h1>
        <p className="mt-10 font-sans text-caption font-semibold text-paper/60">
          <T k={line.name} />
        </p>
        <p className="mt-3 max-w-[30ch] font-serif text-title-sm leading-[1.45] text-paper">
          <T k={line.words} />
        </p>
        <p ref={countLine} className="mt-10 font-sans text-paper" aria-live="polite">
          <span className="text-[64px] font-semibold leading-none tabular-nums">{done ? choice.knotCount : count}</span>
          <span className="ms-2 text-ui text-paper/60">{t("prayers.rope.ofTotal", { total: String(choice.knotCount) })}</span>
        </p>
        {/* Under the count, one place that keeps one height: the hint while the rope is prayed, and at its end the
            rope's close, as a rule's end has it. The close's own lines, never seen, hold the place's height from the
            first knot, so nothing under it moves when the rope ends. */}
        <div className="mt-6 grid">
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
      </div>

      <div className={cn("relative z-[1] mt-12 flex flex-col items-start gap-4 pe-24", upClose && "doctrine-shadow")}>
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
 */
type ElementRef = RefObject<HTMLElement | null>;

function useHandLine(section: ElementRef, mark: ElementRef): number | null {
  const [y, setY] = useState<number | null>(null);
  useEffect(() => {
    const s = section.current;
    const m = mark.current;
    if (!s || !m) return;
    const measure = () => {
      const a = m.getBoundingClientRect();
      const b = s.getBoundingClientRect();
      setY(Math.round(a.top - b.top + a.height / 2));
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
            className={cn(
              "tap-press inline-flex min-h-11 items-center gap-1.5 rounded-pill px-4 font-sans text-detail font-semibold",
              value === k ? "bg-paper text-night" : "bg-paper/[0.07] text-paper/85",
            )}
          >
            {label}
            {locked?.value === k ? <PlusLock size={12} className="opacity-70" /> : null}
          </button>
        ))}
      </div>
    </fieldset>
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
 * The rope down the right side. `place` is the place on the rope that stands in the hand (lib/prayers/rope.ts,
 * placeFor), or null at the rope's end, where the rope fades with its last knot in the light and rests out of sight
 * until the next rope begins at its first knot. `handY` is the hand's line, level with the count (null until it is
 * measured: the middle). The slide runs at one steady speed, frame by frame, set straight on the layers; reduced
 * motion moves it at once.
 */
function RopeView({ place, handY, reduced, skin }: { place: number | null; handY: number | null; reduced: boolean; skin: string }) {
  const dark = useRef<HTMLDivElement>(null);
  const lit = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const at = useRef(place ?? 0);
  const target = useRef(place ?? 0);
  const frame = useRef(0);
  const hand = useRef(handY);

  const draw = useCallback(() => {
    const h = box.current?.clientHeight ?? 0;
    // The turn repeats, so the rope a turn on is the same picture: draw where it stands within its turn.
    const within = ((at.current % TURN_PLACES) + TURN_PLACES) % TURN_PLACES;
    const y = (hand.current ?? h / 2) - (within + 0.5) * PLACE_PX - TURN_PX;
    for (const el of [dark.current, lit.current]) if (el) el.style.transform = `translate3d(0, ${y}px, 0)`;
  }, []);

  useEffect(() => {
    if (place === null) return;
    // A new rope begins at its first knot, where a turn begins: set there at once, while the rope is out of sight.
    if (place < target.current) at.current = place;
    target.current = place;
    cancelAnimationFrame(frame.current);
    if (reduced) {
      at.current = place;
      draw();
      return;
    }
    let last = performance.now();
    const step = (now: number) => {
      const left = target.current - at.current;
      // One steady speed; only a long run of quick taps moves faster, still steadily, so the rope keeps up.
      const speed = Math.max(1, Math.ceil(left / 2)) / MS_A_PLACE;
      at.current = Math.min(target.current, at.current + speed * (now - last));
      last = now;
      draw();
      if (at.current < target.current) frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame.current);
  }, [place, reduced, draw]);

  useEffect(() => {
    draw();
    const onResize = () => draw();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [draw]);

  // The hand's line found (or moved): the rope stands on it at once.
  useEffect(() => {
    hand.current = handY;
    draw();
  }, [handY, draw]);

  const layer = "absolute inset-x-0 top-0 bg-repeat-y will-change-transform";
  const height = { height: `calc(100% + ${TURN_PX * 3}px)` };
  return (
    <div
      ref={box}
      aria-hidden
      data-rope-view=""
      data-mock-allow="palette"
      data-mock-why="the rope's own black wool and its light, rendered once, the same on every palette"
      className={cn(
        "pointer-events-none absolute -end-16 top-0 bottom-0 z-0 transition-opacity duration-700 ease-[var(--ease-house)] motion-reduce:transition-none",
        place === null ? "opacity-0" : "opacity-100",
      )}
      style={{ width: ROPE_WIDTH_PX }}
    >
      <div ref={dark} className={layer} style={{ ...height, backgroundImage: `url(${ropeArt(skin, "dark")})`, backgroundSize: `${ROPE_WIDTH_PX}px ${TURN_PX}px` }} />
      {/* The hand's light: the lit turn, seen only in a soft band on the hand's line, where the knot in hand is. */}
      <div className="rope-hand-light absolute inset-0" style={handY === null ? undefined : ({ "--hand-y": `${handY}px` } as CSSProperties)}>
        <div ref={lit} className={layer} style={{ ...height, backgroundImage: `url(${ropeArt(skin, "lit")})`, backgroundSize: `${ROPE_WIDTH_PX}px ${TURN_PX}px` }} />
      </div>
    </div>
  );
}
