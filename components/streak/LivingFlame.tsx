"use client";

import { useId, type CSSProperties, type ReactNode } from "react";

import { cn } from "@/lib/cn";
import { FLAMES, PENDING_STOPS, fromFoot } from "@/lib/streak/flames";
import type { TierLevel } from "@/lib/streak/tiers";
import { Gradient } from "./StreakFlame";

import "./flame.css";

/**
 * How a flame burns (flame.css):
 *
 *   rest  kept: it burns quietly
 *   day   not kept yet: a small fire waits in the shape it had, and burns quietly
 *   low   the evening, not kept yet: that fire is going out, and reaches up for its shape
 *   kept  the moment the day is kept: it leaps into its shape, once, and is at rest
 *   gone  the same moment, for a flame that has just grown: the old one sinks, and the new one leaps in its place
 */
export type Fire = "rest" | "day" | "low" | "kept" | "gone";

/** Under this height a flame is one picture that moves as a whole; from here up it bends. */
const BENDS_FROM = 40;

/** Where each part is cut, on the box's own 40 points: never at the tip of a side tongue, where a joint would show. */
const CUTS = { out: [30, 22.5, 15.5, 8.5], mid: [29, 21], heart: [28, 21] } as const;

type Part = { name: keyof typeof CUTS; d: string; paint: string; transform?: string };

const css = (o: Record<string, string | number>) => o as CSSProperties;

/**
 * One part of the flame, cut in bands from its foot to its tip. Each band is the same picture seen through a window, and
 * hangs on the band under it, so that each leans a little and the whole bends. They are elements of their own because the
 * graphics chip moves an element, and not a path inside a picture: on an iPhone such a path is painted again for every frame.
 * Every window stands on whole points, or the browser rounds each its own way and the edge steps at the joints; and it
 * reaches one point down over the band under it, so that no line shows between them.
 */
function Bands({ part, h, defs }: { part: Part; h: number; defs: ReactNode }) {
  const u = h / 40;
  const w = Math.round(h * 0.8);
  const room = Math.ceil(h * 0.16);
  const at = [h + room, ...CUTS[part.name].map((c) => Math.round(c * u)), -room];
  const last = at.length - 2;
  let out: ReactNode = null;
  for (let i = last; i >= 0; i--) {
    const top = at[i + 1];
    const tall = at[i] - top + (i ? 1 : 0);
    out = (
      <i className={i ? "fl-bend" : undefined} style={i ? css({ "--i": i, transformOrigin: `50% ${at[i]}px` }) : undefined}>
        <svg
          aria-hidden
          focusable="false"
          className={i === last ? "fl-tip" : undefined}
          width={w + 2 * room}
          height={tall}
          viewBox={[16 - (w / 2 + room) / u, top / u, (w + 2 * room) / u, tall / u].map((n) => +n.toFixed(3)).join(" ")}
          style={{ left: -room, top }}
        >
          {i ? null : defs}
          <path d={part.d} fill={`url(#${part.paint})`} transform={part.transform} />
        </svg>
        {out}
      </i>
    );
  }
  return <i className={`fl-${part.name}`}>{out}</i>;
}

/** The streak's flame, moving. The one that stands still is StreakFlame. */
export function LivingFlame({
  size,
  fire,
  tier = 1,
  nth = 0,
  breaths,
  from,
  className,
}: {
  /** Height in px; the width follows the flame's 4:5 shape. */
  size: number;
  fire: Fire;
  tier?: TierLevel;
  /** Its place in a row of candles: each moves a moment after the one before. */
  nth?: number;
  /** How often a fire that is going out asks, before it stands low and still (0: still at once). Not given: for as long as it is seen. */
  breaths?: number;
  /** A flame that has just grown comes from here, in px beside its own place, as the old one is `gone`. */
  from?: number;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const flame = FLAMES[tier] ?? FLAMES[1];
  const { mid, core } = flame;
  const bends = size >= BENDS_FROM;
  const parts: (Part & { stops: typeof flame.outerStops })[] = [
    { name: "out", d: flame.outer, paint: `fo${id}`, stops: flame.outerStops },
    ...(mid ? [{ name: "mid" as const, d: flame.outer, paint: `fm${id}`, stops: mid.stops, transform: fromFoot(mid.scale) }] : []),
    { name: "heart", d: core.d, paint: `fh${id}`, stops: core.stops, transform: core.scale ? fromFoot(core.scale, core.footY) : undefined },
  ];
  const width = Math.round(size * 0.8);
  return (
    <span
      aria-hidden
      data-fire={fire}
      data-new={from === undefined ? undefined : ""}
      className={cn("fl", className)}
      style={css({
        width,
        height: size,
        "--k": nth,
        ...(breaths === undefined ? null : { "--breaths": breaths }),
        ...(from === undefined ? null : { "--from": `${from}px` }),
      })}
    >
      {/* The shape it has when it is kept, unlit. */}
      <svg focusable="false" className="fl-shape" width={width} height={size} viewBox="0 0 32 40">
        <defs>
          <Gradient id={`fs${id}`} stops={PENDING_STOPS} />
        </defs>
        <path
          d={flame.outer}
          style={{ fill: `var(--flame-unlit, url(#fs${id}))` }}
          stroke="var(--color-streak)"
          strokeOpacity={0.75}
          strokeWidth={bends ? 1.3 : Math.max(1.6, (1.6 * 22) / size)}
          strokeLinejoin="round"
        />
      </svg>
      <span className="fl-fire">
        {bends ? (
          parts.map((p) => <Bands key={p.name} part={p} h={size} defs={<defs><Gradient id={p.paint} stops={p.stops} /></defs>} />)
        ) : (
          <svg focusable="false" width={width} height={size} viewBox="0 0 32 40">
            <defs>
              {parts.map((p) => (
                <Gradient key={p.name} id={p.paint} stops={p.stops} />
              ))}
            </defs>
            {parts.map((p) => (
              <path key={p.name} d={p.d} fill={`url(#${p.paint})`} transform={p.transform} />
            ))}
          </svg>
        )}
      </span>
    </span>
  );
}
