"use client";

import Link from "next/link";
import { useLayoutEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";

import { Print } from "@/components/ui/Print";
import type { Art } from "@/lib/art/art";
import { dropPrepaint, readOrder, subscribeOrder } from "@/lib/discover/doorOrder";
import { saidOrthodox } from "@/lib/onboarding/readerType";
import { readBackground, readLevel } from "@/lib/onboarding/state";
import { useSpace } from "@/lib/onboarding/useSpace";

/** One of Discover's doors, as a tile. */
export type TileDoor = {
  href: string;
  /** Its name, a <T> island drawn by the server. */
  title: ReactNode;
  /** Two to four words on what is inside, under the name. */
  line: ReactNode;
  /** The place's own picture (lib/art/art.ts). */
  art: Art;
  /** The tiny preview, drawn blurred until the picture has come. */
  preview?: string;
  /** The name its picture travels under, into the head of its own page (lib/ui/routeMotion.ts, data-carry). */
  carry?: string;
  /** Community's unread dot, on the name. */
  badge?: ReactNode;
  /** What is new in the section, beside the name, never in it. */
  count?: ReactNode;
};

/**
 * Discover's doors on a computer: each place's own picture with its name and a line of two to four words inside it
 * (2.1, note 66; his words: "put the text in the box and then make the box bigger rather than under"), two across and
 * three from 1024. The phone draws the same doors as a wall (./DoorWall.tsx), with the same pictures, names, lines and
 * marks. The pictures: docs/plans/v2.1/discover-pictures.md.
 *
 * The line is left out for a reader who has said they are Orthodox (lib/onboarding/readerType.ts,
 * saidOrthodox), and stays for everyone else, a visitor who has said nothing among them.
 *
 * In the reader's own order, kept on the device (lib/discover/doorOrder.ts). The page's own small script
 * lays the order, and the line's absence, before the first paint, so nothing moves as the page starts.
 */
export function DoorTiles({ doors }: { doors: TileDoor[] }) {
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
    <ul data-door-grid="" className="grid grid-cols-2 gap-5 lg:grid-cols-3">
      {orderKey.split("\n").map((href, i) => {
        const door = byHref.get(href);
        if (!door) return null;
        return (
          <li key={href} data-door={href}>
            <Link href={href} data-door-tile="" className="press-card block">
              <span className="tile relative block aspect-[16/9] overflow-hidden rounded-[22px]">
                {/* The picture as one layer, faded toward the name by a mask, as a band's is
                    (components/ui/BandPicture.tsx, .tile-picture in app/globals.css): a shade laid
                    over it let a hair of the picture show round the bottom corners. */}
                <span aria-hidden data-tile-picture="" className="tile-picture absolute inset-0">
                  {door.preview ? (
                    <span aria-hidden className="printed absolute inset-0 scale-110 bg-cover bg-center blur-md pointer-events-none" style={{ backgroundImage: `url(${door.preview})` }} />
                  ) : null}
                  <Print src={door.art.webp} avif={door.art.avif} at={door.art.focus} />
                  <picture>
                    <source type="image/avif" srcSet={door.art.avif} />
                    <img
                      src={door.art.webp}
                      alt=""
                      width={door.art.width}
                      height={door.art.height}
                      // The first rows are drawn with the page and never after it.
                      loading={i < 9 ? "eager" : "lazy"}
                      decoding={i < 9 ? "sync" : "async"}
                      className="printed absolute inset-0 h-full w-full object-cover"
                      style={{ objectPosition: door.art.focus ?? "50% 50%" }}
                    />
                  </picture>
                </span>
                <span className="tile-foot absolute inset-x-0 bottom-0 block px-5 pb-[18px]">
                  <span className="flex items-end">
                    {/* A word longer than the tile is wide (Georgian's, Greek's) wraps inside it, never runs off. */}
                    <span data-tile-name="" className="relative min-w-0 text-balance break-words hyphens-auto font-sans text-title-sm font-semibold leading-[1.15] tracking-[-0.015em] text-paper">
                      {door.title}
                      {door.badge}
                    </span>
                    {door.count ?? null}
                  </span>
                  {lines ? (
                    <span data-door-line="" className="relative mt-1.5 block font-sans text-ui leading-[1.35] text-paper/70">
                      {door.line}
                    </span>
                  ) : null}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
