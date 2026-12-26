"use client";

import Link from "next/link";
import { useLayoutEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";

import type { Art } from "@/lib/art/art";
import { cn } from "@/lib/cn";
import { dropPrepaint, readOrder, subscribeOrder } from "@/lib/discover/doorOrder";
import { saidOrthodox } from "@/lib/onboarding/readerType";
import { readBackground, readLevel } from "@/lib/onboarding/state";
import { useSpace } from "@/lib/onboarding/useSpace";

/** One of Discover's doors, as a tile. */
export type TileDoor = {
  href: string;
  /** Its name, a <T> island drawn by the server. */
  title: ReactNode;
  /** The app's own line about what is inside, under the picture. */
  line: ReactNode;
  /** The place's own picture (lib/art/art.ts). */
  art: Art;
  /** The tiny preview, drawn blurred until the picture has come. */
  preview?: string;
  /** Community's unread dot, on the name. */
  badge?: ReactNode;
  /** What is new in the section, beside the name, never in it. */
  count?: ReactNode;
};

/**
 * Discover's doors: each place's own picture two across, its name on the picture's dark foot and the
 * app's line under it (his word, 2026-12-24, on this design as Testers mode showed it: "can you make this
 * design the standard? just remove the text for orthodox christians since they already know it"). One
 * component for the phone and the computer (`wide`: three across, then four). The record, with the reason
 * for each choice: docs/plans/v2.1/discover-pictures.md.
 *
 * The line is left out for a reader who has said they are Orthodox (lib/onboarding/readerType.ts,
 * saidOrthodox), and stays for everyone else, a visitor who has said nothing among them.
 *
 * In the reader's own order, kept on the device (lib/discover/doorOrder.ts). The page's own small script
 * lays the order, and the line's absence, before the first paint, so nothing moves as the page starts. A
 * tile is not moved here: a hold and a drag across two columns is another hand than a list's. Arrange
 * sections turns the tiles into a list, where a section is held and moved (./DiscoverLibrary.tsx).
 */
export function DoorTiles({ doors, wide = false }: { doors: TileDoor[]; wide?: boolean }) {
  const first = useMemo(() => doors.map((d) => d.href), [doors]);
  const firstKey = first.join("\n");
  const orderKey = useSyncExternalStore(subscribeOrder, () => readOrder(first).join("\n"), () => firstKey);
  const byHref = useMemo(() => new Map(doors.map((d) => [d.href, d])), [doors]);
  const { level, background } = useSpace();
  const lines = !saidOrthodox(level, background);

  // Once the tiles draw the kept order and the lines in their own markup, the pre-paint's style goes.
  useLayoutEffect(() => {
    if (orderKey === readOrder(first).join("\n") && lines === !saidOrthodox(readLevel(), readBackground())) dropPrepaint();
  }, [orderKey, first, lines]);

  return (
    <ul
      data-door-tiles={wide ? undefined : ""}
      data-door-grid={wide ? "" : undefined}
      // Two across on a phone; three on a tablet, where all twelve stand on one screen.
      className={cn("grid grid-cols-2 gap-3", wide ? "md:grid-cols-3 md:gap-5 xl:grid-cols-4" : "min-[700px]:grid-cols-3 min-[700px]:gap-4")}
    >
      {orderKey.split("\n").map((href, i) => {
        const door = byHref.get(href);
        if (!door) return null;
        return (
          <li key={href} data-door={href}>
            <Link href={href} data-door-tile="" className="press-card block">
              <span className="dark-island relative block aspect-[4/3] overflow-hidden rounded-[20px] bg-night-deep">
                {/* The picture as one layer, faded toward the name by a mask, as a band's is
                    (components/ui/BandPicture.tsx, .tile-picture in app/globals.css): a shade laid
                    over it let a hair of the picture show round the bottom corners. */}
                <span aria-hidden data-tile-picture="" className="tile-picture absolute inset-0 bg-night-soft">
                  {door.preview ? (
                    <span aria-hidden className="absolute inset-0 scale-110 bg-cover bg-center blur-md" style={{ backgroundImage: `url(${door.preview})` }} />
                  ) : null}
                  <picture>
                    <source type="image/avif" srcSet={door.art.avif} />
                    <img
                      src={door.art.webp}
                      alt=""
                      width={door.art.width}
                      height={door.art.height}
                      // The ten a phone's first screen shows, drawn with the page and never after it: in the apps they
                      // are ready before the tap (lib/nav/readyAhead.ts).
                      loading={i < 10 ? "eager" : "lazy"}
                      decoding={i < 10 ? "sync" : "async"}
                      className="absolute inset-0 h-full w-full object-cover"
                      style={{ objectPosition: door.art.focus ?? "50% 50%" }}
                    />
                  </picture>
                </span>
                <span className="tile-foot absolute inset-x-0 bottom-0 flex items-end px-[clamp(11px,3.4vw,14px)] pb-3">
                  {/* The name follows the tile's width, so a small phone shows the same tile, only smaller. A word
                      still longer than it is wide (Georgian's, Greek's) wraps inside it, never runs off. */}
                  <span data-tile-name="" className="relative min-w-0 break-words hyphens-auto font-heading text-[clamp(15px,4.15vw,17px)] font-bold leading-[1.15] text-paper">
                    {door.title}
                    {door.badge}
                  </span>
                  {door.count ?? null}
                </span>
              </span>
              {lines ? (
                // Its own foot is the wider gap a row with words under it needs, so the rows close up where it is left out.
                <span data-door-line="" className={cn("mt-2 block px-0.5 pb-2 font-sans text-caption leading-[1.4] text-paper/70", wide && "md:pb-3")}>
                  {door.line}
                </span>
              ) : null}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
