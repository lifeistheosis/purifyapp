"use client";

import { useLayoutEffect, useRef } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import type { Place, Thing } from "@/lib/start/walk";
import { prefersReducedMotion } from "@/lib/ui/motion";

/** How long the mark takes from one place to the next, and by the way of the Gospel book and the gifts. */
const GLIDE_MS = 560;
const WAY_MS = 3400;
/** The way is drawn as so many short steps, each straight. */
const STEPS = 48;
/** The house's curve (app/globals.css, --ease-house). */
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

type Point = readonly [x: number, y: number];
const at = ([x, y]: Point): string => `translate(${x}px, ${y}px)`;

/**
 * A church seen from above, as most are built: the door in the west at the left, the people in the middle, the screen of icons
 * with its three doors, and the altar in the east at the right (2.1, N27). It stays in sight while the guide is read, and one
 * mark with the number of the item being read stands where that happens; what it is about takes the accent. Carried out from
 * behind the screen and back, the Gospel book and the gifts have a way, and the mark walks it once.
 *
 * Its two ends have their names, the altar's from the part that says what the altar is (`altar`). It says nothing its items do
 * not say in words, so a screen reader passes it by. Nothing glows or bounces, and with motion off the mark stands in its new
 * place at once.
 */
export function ChurchPlan({ place, n, altar }: { place: Place; n: number; altar: boolean }) {
  const { t } = useTranslate();
  const mark = useRef<SVGGElement>(null);
  const way = useRef<SVGPathElement>(null);
  const stood = useRef<Place>(place);
  const going = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    const was = stood.current;
    const el = mark.current;
    if (!el || was === place) return;
    stood.current = place;
    // Called on before it arrived, it goes on from where it is.
    let from: Point = was.at;
    if (going.current?.playState === "running") {
      const now = new DOMMatrix(getComputedStyle(el).transform);
      from = [now.e, now.f];
    }
    going.current?.cancel();
    going.current = null;
    if (prefersReducedMotion() || typeof el.animate !== "function") return;
    const path = place.way ? way.current : null;
    if (!path) {
      going.current = el.animate([{ transform: at(from) }, { transform: at(place.at) }], { duration: GLIDE_MS, easing: EASE });
      return;
    }
    const long = path.getTotalLength();
    const first = GLIDE_MS / (GLIDE_MS + WAY_MS);
    const frames = Array.from({ length: STEPS + 1 }, (_, i) => {
      const { x, y } = path.getPointAtLength((long * i) / STEPS);
      return { transform: at([x, y]), offset: first + ((1 - first) * i) / STEPS };
    });
    going.current = el.animate([{ transform: at(from), offset: 0 }, ...frames], { duration: GLIDE_MS + WAY_MS, easing: "cubic-bezier(0.45, 0, 0.3, 1)" });
  }, [place]);

  const shows = (thing: Thing) => (place.shows?.includes(thing) ? "" : undefined);
  return (
    <div aria-hidden data-church-plan="" data-mock-allow="mirror" data-mock-why="a church faces east in every language, so its two ends keep their sides" className="plan">
      <svg viewBox="0 12 400 176">
        <path className="plan-floor" d="M20 42H96V18H262V182H96V158H20Z" />
        <path className="plan-altar-floor" d="M262 42H340A58 58 0 0 1 340 158H262Z" />
        <path className="plan-wall" d="M20 84V42H96V18H262V42H340A58 58 0 0 1 340 158H262V182H96V158H20V116M96 42V76M96 124V158" />
        <path data-shows={shows("door")} className="plan-line" d="M20 84 8 78M20 116 8 122" />
        <path data-shows={shows("screen")} className="plan-screen" d="M262 44V54M262 68V88M262 112V132M262 146V156" />
        {/* The doors in its middle, which stand open during the service. */}
        <path data-shows={shows("doors")} className="plan-doors" d="M262 88 274 92M262 112 274 108" />
        <path data-shows={shows("step")} className="plan-line" d="M246 44V86A14 14 0 0 0 246 114V156" />
        <g data-shows={shows("altar")} className="plan-thing">
          <rect x="300" y="86" width="28" height="28" rx="2" />
          <path d="M314 93V107M308.5 98H319.5" />
        </g>
        <rect data-shows={shows("table")} className="plan-thing" x="284" y="52" width="18" height="12" rx="1.5" />
        <rect data-shows={shows("icon")} className="plan-thing" x="191" y="91" width="12" height="18" rx="1.5" />
        <path data-shows={shows("benches")} className="plan-line" d="M112 27h10M128 27h10M144 27h10M160 27h10M176 27h10M192 27h10M208 27h10M112 173h10M128 173h10M144 173h10M160 173h10" />
        <g data-shows={shows("candles")} className="plan-thing">
          <circle cx="42" cy="138" r="6.5" />
          <circle cx="42" cy="138" r="1" />
        </g>
        <rect data-shows={shows("icon")} className="plan-thing" x="36" y="55" width="12" height="15" rx="1.5" />
        <g data-shows={shows("singers")} className="plan-folk">
          <circle cx="216" cy="150" r="3.6" />
          <circle cx="216" cy="160" r="3.6" />
          <circle cx="216" cy="170" r="3.6" />
          <rect className="plan-thing" x="226" y="151" width="9" height="18" rx="1.5" />
        </g>
        <g data-shows={shows("people")} className="plan-folk">
          {FOLK.map(([x, y]) => (
            <circle key={`${x} ${y}`} cx={x} cy={y} r="3.6" />
          ))}
        </g>
        <path ref={way} data-on={place.way ? "" : undefined} className="plan-way" d="M296 76C280 62 272 61 262 61H120Q108 61 108 73V88Q108 100 120 100H285" />
        <g ref={mark} style={{ transform: at(place.at) }}>
          <g className="plan-mark">
            <circle r="10" />
            <text y="4">{n}</text>
          </g>
        </g>
      </svg>
      <span className="plan-name">{t("start.liturgy.arrive.narthex.title")}</span>
      {altar ? (
        <span className="plan-name" data-end="">
          {t("newcomer.liturgy.plan.altar")}
        </span>
      ) : null}
    </div>
  );
}

/** The people, standing toward the middle and the back. */
const FOLK: readonly Point[] = [
  [168, 48],
  [154, 62],
  [174, 74],
  [138, 50],
  [146, 80],
  [128, 72],
  [164, 124],
  [150, 138],
  [174, 144],
  [140, 120],
  [132, 152],
  [158, 156],
];
