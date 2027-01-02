"use client";

// One tile of a profile's pieces: a frame, an effect, a name colour, a moving banner (note 54, "revamped seasonal and
// profile effects designs"). A small plate of the reader's own card with the piece on it at the plate's own size, its
// name under it, and for a season's piece its day.
//
// Every tile of a set is as wide as the next (PIECES), and its name is whole: it takes a second line when it needs one,
// and a word longer than the tile parts at a soft hyphen, or where the language parts it.

import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/cn";
import { holdStillUnseen } from "@/lib/ui/stillWhileAway";

/** A set of tiles: three across on a phone and beside the card on a computer, six on a tablet. */
export const PIECES = "grid grid-cols-3 gap-x-3 gap-y-4 pt-1 sm:grid-cols-6 lg:grid-cols-3";

/** The picture on a plate, and smaller on the narrowest phones, where the lilies would touch its edges. */
export const FACE = 56;
export const FACE_FITS = "max-[379px]:scale-[0.88]";

/** The ground a piece stands on: the reader's card, small. */
export type Plate = { className: string; style?: CSSProperties };

export function PieceTile({
  on,
  label,
  day,
  spoken,
  onClick,
  as = "radio",
  low = false,
  plate,
  className,
  children,
}: {
  on: boolean;
  label: string;
  /** Under a season's name: its day, or that it is here. */
  day?: string;
  /** The day as a screen reader says it, in full. */
  spoken?: string;
  onClick: () => void;
  /** One of a set, or a tile that a second tap takes off again. */
  as?: "radio" | "toggle";
  /** A plate half as high, for a colour or a cloth. */
  low?: boolean;
  plate: Plate;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <button
      ref={holdStillUnseen}
      type="button"
      {...(as === "radio" ? { role: "radio", "aria-checked": on } : { "aria-pressed": on })}
      onClick={onClick}
      data-piece=""
      className={cn("group flex min-w-0 flex-col rounded-[15px] text-center", className)}
    >
      <span className={cn("relative block w-full", low ? "h-[54px]" : "h-[108px]")}>
        <span
          className={cn("absolute inset-0 grid place-items-center overflow-hidden rounded-[15px] border border-white/10 group-hover:border-white/25", plate.className)}
          style={plate.style}
        >
          {children}
        </span>
        {on ? <span aria-hidden className="absolute -inset-1 rounded-[19px] border-[1.5px] border-paper pointer-events-none" /> : null}
      </span>
      {/* A hand wider than its plate on either side, so "Theophany dove" is one line on a phone. */}
      <span data-piece-name="" className={cn("-mx-[5px] mt-2 self-stretch hyphens-auto break-words font-sans text-caption font-medium leading-[1.25]", on ? "text-paper" : "text-paper/80")}>{label}</span>
      {day ? (
        <span className="mt-0.5 font-sans text-eyebrow leading-[1.3] text-paper/60">
          <span aria-hidden={spoken ? true : undefined}>{day}</span>
          {spoken ? <span className="sr-only">{spoken}</span> : null}
        </span>
      ) : null}
    </button>
  );
}
