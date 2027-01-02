"use client";

import { useId } from "react";

import { cn } from "@/lib/cn";
import { EMBER, FLAMES, PENDING_STOPS, fromFoot, type Stops } from "@/lib/streak/flames";
import type { TierLevel } from "@/lib/streak/tiers";

import "./flame-light.css";

/**
 * The streak's flame. Red, because the owner asked for red (2026-10-02): a
 * deep liturgical red at the base rising to a hot red tip, with a light core.
 *
 *   lit      a day kept, and the streak itself
 *   ember    a day a save covered: the fire held, banked low
 *   pending  today, not kept yet: its shape unlit, and a small fire waiting in it
 *   out      nothing to keep yet, or a day missed: a grey flame
 *
 * From 1.7.1 a streak grows through five flames (lib/streak/tiers.ts), each
 * its own design and every one red (lib/streak/flames.ts): `tier` picks one.
 * The first is the flame the streak always had, drawn exactly as before, so
 * a place that names no tier looks as it did. An unlit or grey flame keeps
 * its tier's outline, so the reader sees the shape of the flame they carry.
 *
 * This one stands still: in a list, in the week. The one that moves is
 * LivingFlame.tsx.
 *
 * Each instance mints its own gradient ids. A shared id breaks when the
 * first copy sits in a hidden subtree (the phone pill's star did exactly
 * that, 2026-10-02).
 */
export type FlameState = "lit" | "ember" | "pending" | "out";

/** A flame's colors, top to bottom. */
export function Gradient({ id, stops }: { id: string; stops: Stops }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      {stops.map(([offset, color]) => (
        <stop key={offset} offset={offset} stopColor={color} />
      ))}
    </linearGradient>
  );
}

export function StreakFlame({
  size = 24,
  state = "lit",
  tier = 1,
  className,
}: {
  /** Height in px; the width follows the flame's 4:5 shape. */
  size?: number;
  state?: FlameState;
  /** Which of the five flames (lib/streak/tiers.ts). The first when not given. */
  tier?: TierLevel;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const outer = `so${id}`;
  const mid = `sm${id}`;
  const inner = `si${id}`;
  const width = Math.round((size * 32) / 40);
  const paint = FLAMES[tier] ?? FLAMES[1];

  if (state === "out") {
    return (
      <svg
        width={width}
        height={size}
        viewBox="0 0 32 40"
        aria-hidden="true"
        focusable="false"
        className={cn("shrink-0", className)}
      >
        <path d={paint.outer} fill="currentColor" fillOpacity={0.16} />
      </svg>
    );
  }

  if (state === "pending") {
    // The outline thickens below the week's 22px, so a flame in a top bar
    // still reads as one (1.6 of 40 is under a pixel there).
    const stroke = Math.max(1.6, (1.6 * 22) / size);
    return (
      <svg
        width={width}
        height={size}
        viewBox="0 0 32 40"
        aria-hidden="true"
        focusable="false"
        className={cn("shrink-0 overflow-visible", className)}
      >
        <defs>
          <Gradient id={`sp${id}`} stops={PENDING_STOPS} />
          <Gradient id={outer} stops={paint.outerStops} />
          {paint.mid ? <Gradient id={mid} stops={paint.mid.stops} /> : null}
          <Gradient id={inner} stops={paint.core.stops} />
        </defs>
        {/* A light look lays it pale (--flame-*, flame-light.css): in this dark red it read there as a black drop. */}
        <path
          d={paint.outer}
          fill={`url(#sp${id})`}
          style={{ fill: `var(--flame-unlit, url(#sp${id}))` }}
          stroke="var(--color-streak)"
          strokeOpacity={0.75}
          strokeWidth={stroke}
          strokeLinejoin="round"
        />
        {/* The small fire that waits in it, as LivingFlame's at rest by day (flame.css). */}
        <g transform="translate(16 38.8) scale(0.6 0.56) translate(-16 -38.8)">
          <path d={paint.outer} fill={`url(#${outer})`} />
          {paint.mid ? <path d={paint.outer} fill={`url(#${mid})`} transform={fromFoot(paint.mid.scale)} /> : null}
          <path
            d={paint.core.d}
            fill={`url(#${inner})`}
            transform={paint.core.scale ? fromFoot(paint.core.scale, paint.core.footY) : undefined}
          />
        </g>
      </svg>
    );
  }

  const ember = state === "ember";
  const core = paint.core;
  // An ember is the first flame banked low: no brighter flame inside it.
  const layer = ember ? undefined : paint.mid;
  return (
    <svg
      width={width}
      height={size}
      viewBox="0 0 32 40"
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0 overflow-visible", className)}
    >
      <defs>
        <Gradient id={outer} stops={ember ? EMBER.outerStops : paint.outerStops} />
        {layer ? <Gradient id={mid} stops={layer.stops} /> : null}
        <Gradient id={inner} stops={ember ? EMBER.coreStops : core.stops} />
      </defs>
      <path d={paint.outer} fill={`url(#${outer})`} style={ember ? { fill: `var(--flame-held, url(#${outer}))` } : undefined} />
      {layer ? <path d={paint.outer} fill={`url(#${mid})`} transform={fromFoot(layer.scale)} /> : null}
      <path
        d={core.d}
        fill={`url(#${inner})`}
        style={ember ? { fill: `var(--flame-held-heart, url(#${inner}))` } : undefined}
        opacity={ember ? 0.7 : 1}
        transform={core.scale ? fromFoot(core.scale, core.footY) : undefined}
      />
    </svg>
  );
}
