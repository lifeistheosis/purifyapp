import type { ReleaseBanner } from "@/lib/whatsNew/banner";

/**
 * The release's picture at 16:9, to its frame's edge, as every Silver Night head is
 * (components/art/ArtHead.tsx). `carry` names it for the move from the bell into What's new:
 * "carry" on the card it leaves, "into" on the head it becomes.
 */
export function ReleaseBannerPicture({ banner, carry, label }: { banner: ReleaseBanner; carry: { from?: string; into?: string }; label?: boolean }) {
  return (
    <span data-carry={carry.from} data-carry-into={carry.into} className="relative block aspect-[16/9] w-full overflow-hidden bg-night-soft">
      <picture>
        <source type="image/avif" srcSet={banner.avif} />
        <img
          src={banner.webp}
          alt={label ? banner.alt : ""}
          width={banner.width}
          height={banner.height}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </picture>
      <span aria-hidden className="absolute inset-0 bg-black/25 pointer-events-none" />
    </span>
  );
}
