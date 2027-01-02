import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { cn } from "@/lib/cn";
import { serviceArt } from "@/lib/prayers/serviceArt";

/**
 * A prayer page's icon on its dark plate (1.7): the cover system of the
 * owner's pattern 6 ("a real icon on a dark plate"), in the shape an icon
 * is painted, three wide by four tall.
 *
 * The icons are the app's own (about 550 by 800 pixels), so the largest
 * plate here, 120 by 160, is never drawn past their pixels on a phone. The
 * head of every icon is at its top, which is where the crop keeps.
 *
 * The plate is decoration beside the page's own words, so it is hidden from
 * assistive technology: the title is read where it is written.
 */
export type ArtSize = "sm" | "md";

const BOX: Record<ArtSize, string> = {
  sm: "w-12 rounded-[8px]",
  md: "w-[120px] rounded-[14px]",
};

export function ArtPlate({ id, size, head = false, className }: { id: string; size: ArtSize; /** At the head of a prayer's page: whatever picture led here lands in it. */ head?: boolean; className?: string }) {
  const art = serviceArt(id);
  return (
    <span
      aria-hidden
      // The plate travels: out of a row or a tile that opens this icon's
      // page, and into the place the same icon has there, found by the
      // icon's own address (lib/ui/routeMotion.ts, 1.9).
      data-carry={art.src}
      data-carry-into={head ? "" : art.src}
      className={cn("relative block aspect-[3/4] shrink-0 overflow-hidden bg-night-soft", BOX[size], className)}
    >
      {/* Whole on its plate, or not yet at all (build 85, note 52). */}
      <ArrivingImage
        src={art.src}
        loading={size === "sm" ? "lazy" : "eager"}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-top"
      />
      <span className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-paper/10" />
    </span>
  );
}
