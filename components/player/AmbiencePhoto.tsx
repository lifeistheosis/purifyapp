"use client";

import { SMALL_PICTURE_SIZE, type AmbienceTrack } from "@/lib/ambience/ambience";
import { cn } from "@/lib/cn";
import { useArrivingImage } from "@/lib/ui/useArrivingImage";

/**
 * A sound's small painting at the top of a tile: the strip of Plus's preview
 * (components/billing/plusTry/TryAmbience.tsx, his word of 2026-11-13). The
 * ambience sheet draws its own (components/player/AmbienceSheet.tsx).
 *
 * It fills what the tile leaves above the name, so the tile's size never
 * changes when it paints, and arrives whole over its own color
 * (lib/ui/useArrivingImage.ts). From N36 it ends where it ends: it melted into
 * the tile's ground by a mask, which a phone had to draw again for every frame.
 * `className` sets it to its tile's padding: the picture runs to its edges.
 */
export function AmbiencePhoto({ track, className }: { track: AmbienceTrack; className: string }) {
  const { picture } = track;
  const { ref, onArrive } = useArrivingImage(picture.small);
  return (
    <span
      aria-hidden
      className={cn("relative block min-h-0 flex-1 overflow-hidden", className)}
      style={{ backgroundColor: picture.ground }}
      data-mock-allow="palette"
      data-mock-why="the painting's own color, under it until it paints: a picture does not follow the palette"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a static export serves the bundled file as it is. */}
      <img
        ref={ref}
        src={picture.small}
        alt=""
        width={SMALL_PICTURE_SIZE.width}
        height={SMALL_PICTURE_SIZE.height}
        decoding="async"
        onLoad={onArrive}
        className="img-arrive absolute inset-0 h-full w-full object-cover"
      />
    </span>
  );
}
