"use client";

// One tile of a profile's pieces: a cloth, a theme, a frame, an effect, a name's color, a medal (note 54, "revamped seasonal
// and profile effects designs"; N42, the choices beside each other). A small plate of the reader's own card with the piece on
// it, its name under it, and for a season's piece its day.
//
// Every tile of a set is as wide as the next (PIECES), and its name is whole: it takes a second line when it needs one,
// and a word longer than the tile parts at a soft hyphen, or where the language parts it.

import type { CSSProperties, ReactNode } from "react";

import { Check } from "@/components/ui/icons/Check";
import { cn } from "@/lib/cn";
import { holdStillUnseen } from "@/lib/ui/stillWhileAway";

import "./editor.css";

/** A set of tiles: four across on a phone, and as many as there is room for where it is wider. */
export const PIECES = "pe-tiles";

/** The picture on a plate, and smaller on the narrowest phones, where the lilies would touch its edges. */
export const FACE = 56;
export const FACE_FITS = "max-[379px]:scale-[0.88]";

/** The ground a piece stands on: the reader's card, small. */
export type Plate = { className: string; style?: CSSProperties };

/** What is seen of a tile, whatever is tapped: a button, or the label of a color's own field. One of a set that is on wears a
 *  ring; where several may be on at once, each has its check. */
export function TileFace({ on, label, day, spoken, high, mark = "ring", plate, children }: { on: boolean; label: string; day?: string; spoken?: string; high: number; mark?: "ring" | "check"; plate: Plate; children?: ReactNode }) {
  return (
    <>
      <span className="pe-swatch" style={{ height: high }}>
        <span className={cn("pe-plate", plate.className)} style={plate.style}>
          {children}
        </span>
        {mark === "check" ? (
          <span aria-hidden data-on={on ? "" : undefined} className="ui-check pe-check">
            <Check size={14} />
          </span>
        ) : on ? (
          <span aria-hidden className="pe-ring" />
        ) : null}
      </span>
      {/* A hand wider than its plate on either side, so "Theophany dove" is one line on a phone. */}
      <span data-piece-name="" className={cn("-mx-[5px] mt-2 self-stretch hyphens-auto break-words font-sans text-caption font-medium leading-[1.25]", on ? "text-paper" : "text-paper/80")}>{label}</span>
      {day ? (
        <span className="mt-0.5 font-sans text-eyebrow leading-[1.3] text-paper/60">
          <span aria-hidden={spoken ? true : undefined}>{day}</span>
          {spoken ? <span className="sr-only">{spoken}</span> : null}
        </span>
      ) : null}
    </>
  );
}

export function PieceTile({
  on,
  label,
  day,
  spoken,
  onClick,
  as = "radio",
  low = false,
  high = low ? 54 : 108,
  mark,
  plate,
  className,
  children,
  ...rest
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
  /** The plate's height, in px, where neither is it. */
  high?: number;
  /** A check at its corner in place of the ring, where several may be on at once. */
  mark?: "ring" | "check";
  plate: Plate;
  className?: string;
  children?: ReactNode;
} & Record<`data-${string}`, string | undefined>) {
  return (
    <button
      ref={holdStillUnseen}
      type="button"
      {...(as === "radio" ? { role: "radio", "aria-checked": on } : { "aria-pressed": on })}
      onClick={onClick}
      data-piece=""
      className={cn("pe-tile", className)}
      {...rest}
    >
      <TileFace on={on} label={label} day={day} spoken={spoken} high={high} mark={mark} plate={plate}>
        {children}
      </TileFace>
    </button>
  );
}
