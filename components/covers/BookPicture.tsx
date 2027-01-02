"use client";

import type { CSSProperties } from "react";

import { Book } from "@/components/ui/icons/Book";
import { cn } from "@/lib/cn";
import { windowStyle } from "@/lib/reading/coverWindow";
import type { Card } from "@/lib/reading/select";

import { useCoverPicture } from "./useCoverPicture";
import { isWarm } from "./warmCovers";

/**
 * A book's cover in the Library (N24): simply its picture, four wide by five tall as the icons are cut, so nothing of it
 * is hidden. His word of 2026-10-17: "there's no actual card around the image ... it's simply the image".
 *
 * No words on it, no shade for them to stand on and no shadow behind it. The title stands under the picture, in the
 * reader's letters, whole. Until now it stood on the picture over two fades, and where the first ended and the second
 * began a thin line crossed the cover: the line in his photo.
 *
 * It arrives as the covers always did (useCoverPicture): whole, never in bands. Held (`hold`), its place is the page's own
 * color until then. A book with no picture of its own is a quiet plate with a book on it.
 *
 * It travels to the head of its book's page and back, known by its title (lib/ui/routeMotion.ts): the same name the covers
 * with words on them wear (components/covers/WorkCover.tsx).
 *
 * The picture is decoration: whoever shows it names the book beside it, or names the link.
 */
export function BookPicture({
  title,
  cover,
  className,
  priority = false,
  eager = false,
  hold = false,
  sync = false,
  onArrive,
  carry = true,
  style,
}: {
  title: string;
  cover?: Card["cover"];
  /** Its width and its corners; its height is its own. */
  className?: string;
  /** The one picture a screen opens on: loaded at once and first. */
  priority?: boolean;
  /** About to be seen: loaded now, not when it is reached. */
  eager?: boolean;
  /** Its place waits unseen for it. */
  hold?: boolean;
  /** Drawn in the same frame it is shown in: a page that lands while it turns. */
  sync?: boolean;
  onArrive?: () => void;
  /** Off where the same book stands on a page that turns: one of the two travels, and not both. */
  carry?: boolean;
  style?: CSSProperties;
}) {
  const src = cover?.src ?? null;
  const { drawn, shown, arrived, late, avif, img } = useCoverPicture(src, { asked: priority || eager, first: priority, onArrive });
  const { key, ...on } = img;
  const name = `cover:${title}`;
  return (
    <span
      aria-hidden
      data-cover=""
      data-cover-held={hold && !arrived ? "" : undefined}
      data-carry={carry ? name : undefined}
      data-carry-into={carry ? name : undefined}
      className={cn(
        "relative block aspect-[4/5] shrink-0 overflow-hidden bg-fill",
        hold && "motion-safe:transition-opacity motion-safe:duration-300 motion-safe:ease-[var(--ease-house)]",
        hold && !arrived && "opacity-0",
        className,
      )}
      style={style}
    >
      {src === null || (!shown && arrived) ? (
        <span className="absolute inset-0 grid place-items-center text-quiet">
          <Book size={28} />
        </span>
      ) : null}
      {drawn && src ? (
        <picture className="contents">
          {avif ? <source type="image/avif" srcSet={avif} /> : null}
          <img
            key={key}
            {...on}
            src={src}
            alt=""
            draggable={false}
            loading={priority || eager ? "eager" : "lazy"}
            decoding={sync || isWarm(src) ? "sync" : "async"}
            fetchPriority={priority ? "high" : undefined}
            data-cover-picture={shown ? "shown" : "waiting"}
            className={cn(
              "absolute inset-0 h-full w-full object-cover",
              (!hold || late) && "motion-safe:transition-opacity motion-safe:duration-300 motion-safe:ease-out",
              shown ? "opacity-100" : "opacity-0",
            )}
            style={cover?.crop ? windowStyle(cover.crop) : { objectPosition: `50% ${cover?.focusY ?? 22}%` }}
          />
        </picture>
      ) : null}
    </span>
  );
}
