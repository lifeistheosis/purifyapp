"use client";

import { SaintFace } from "@/components/today/SaintFace";
import { cn } from "@/lib/cn";
import { isEngraving } from "@/lib/saints/engravings";
import type { SaintPicture } from "@/lib/today/saintFaces";

import "@/components/today/engraved.css";

/**
 * A day's place in the journal (update notes, N13): the icon of its saint or its feast, or, where the app has none, its number,
 * as a leaf of a calendar. One shape for both, so no day looks as if something is missing. Decoration: the words beside it say
 * the date and the name.
 */
export function DayPlate({ number, picture, lazy = false, large = false, className }: { /** The day of the month. */ number: number | null; picture: SaintPicture | null; lazy?: boolean; /** At the page's head. */ large?: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      data-journal-plate={picture ? "icon" : "number"}
      className={cn(
        "relative block shrink-0 overflow-hidden bg-fill print:hidden",
        large ? "h-[140px] w-28 rounded-[14px]" : "h-[60px] w-12 rounded-[10px]",
        picture && isEngraving(picture.src) && "engraved",
        className,
      )}
    >
      {/* Under the picture too, for one that cannot be had. Placed by itself: a picture's <source> counts as a row of a grid, and
          the number moved as the app fell back to its own icon with no signal. */}
      <span className={cn("absolute inset-0 grid place-items-center font-sans font-semibold tabular-nums text-ink", large ? "text-title" : "text-title-sm")}>{number}</span>
      {picture ? <SaintFace key={picture.src} picture={picture} lazy={lazy} className="absolute inset-0" /> : null}
    </span>
  );
}
