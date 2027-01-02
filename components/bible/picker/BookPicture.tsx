"use client";

import { useState, useSyncExternalStore } from "react";

import { Print } from "@/components/ui/Print";
import { ART } from "@/lib/art/art";
import { bookIcon } from "@/lib/bible/bookIcon";
import { cn } from "@/lib/cn";
import { coversVersion, subscribeCovers } from "@/lib/readAloud/covers";

/** Where the open book lies in our drawing of the Bible: what a small square of it shows. */
const BOOK_AT = "77% 100%";

/**
 * A book's own icon, or our drawing of the open Bible where it has none (lib/bible/bookIcon.ts). The name beside it says which
 * book, so the picture is quiet. In the apps both are in the bundle, so neither waits for a signal.
 */
export function BookPicture({ slug, className }: { slug: string; className?: string }) {
  // The website can name another picture for a book (lib/readAloud/covers.ts).
  useSyncExternalStore(subscribeCovers, coversVersion, () => 0);
  const icon = bookIcon(slug);
  const [lost, setLost] = useState<string | null>(null);
  if (icon && icon.full !== lost) {
    return (
      <span aria-hidden className={cn("bp-pic", className)}>
        <picture>
          {icon.small ? <source type="image/avif" srcSet={icon.small} /> : null}
          <img src={icon.full} alt="" width={264} height={264} decoding="async" onError={() => setLost(icon.full)} />
        </picture>
      </span>
    );
  }
  const art = ART.bible;
  return (
    <span aria-hidden className={cn("bp-pic bp-drawn", className)}>
      <Print src={art.webp} avif={art.avif} at={BOOK_AT} />
      <picture>
        <source type="image/avif" srcSet={art.avif} />
        <img src={art.webp} alt="" width={art.width} height={art.height} decoding="async" className="printed" style={{ objectPosition: BOOK_AT }} />
      </picture>
    </span>
  );
}
