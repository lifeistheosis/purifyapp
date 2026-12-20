"use client";

import Link from "next/link";
import { useLayoutEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";

import { dropPrepaint, readOrder, subscribeOrder } from "@/lib/discover/doorOrder";

/** One of Discover's doors on a phone, as a tile: its picture and its name. */
export type TileDoor = {
  href: string;
  /** Its name, a <T> island drawn by the server. */
  title: ReactNode;
  picture: string;
  focus?: string;
  /** The tiny preview, drawn blurred until the picture has come. */
  preview?: string;
  /** Chat's unread dot, beside the name as the band drew it. */
  badge?: ReactNode;
  /** What is new in the section, beside the name, never in it. */
  count?: ReactNode;
};

/**
 * Discover on one screen (2.1, round 12, item 2, his yes of 2026-12-20 to the drawing,
 * `docs/plans/v2.1/suggestions/round-12/item-02.patch`): the library's doors two across, each its
 * picture and its name, so every door stands on the first screen. The descriptions are what
 * each page says at its top.
 *
 * In the reader's own order, kept on the device (lib/discover/doorOrder.ts) and laid on the tiles
 * before the first paint by the same small script the list has ([data-door-tiles]). A tile is not
 * moved here: a hold and a drag across two columns is another hand than a list's. Arrange sections
 * turns the tiles into today's list, where a section is held and moved (./DiscoverLibrary.tsx).
 */
export function DoorTiles({ doors }: { doors: TileDoor[] }) {
  const first = useMemo(() => doors.map((d) => d.href), [doors]);
  const firstKey = first.join("\n");
  const orderKey = useSyncExternalStore(subscribeOrder, () => readOrder(first).join("\n"), () => firstKey);
  const byHref = useMemo(() => new Map(doors.map((d) => [d.href, d])), [doors]);

  // Once the tiles draw the kept order in their own markup, the pre-paint's style goes.
  useLayoutEffect(() => {
    if (orderKey === readOrder(first).join("\n")) dropPrepaint();
  }, [orderKey, first]);

  return (
    <ul data-door-tiles="" className="grid grid-cols-2 gap-3">
      {orderKey.split("\n").map((href, i) => {
        const door = byHref.get(href);
        if (!door) return null;
        return (
          <li key={href} data-door={href}>
            <Link href={href} data-door-tile="" className="press-card block">
              <span className="dark-island relative block aspect-[16/9] overflow-hidden rounded-[16px] bg-night-deep">
                {/* The picture as one layer, faded toward the name by a mask, as a band's is
                    (components/ui/BandPicture.tsx, .tile-picture in app/globals.css): a shade laid
                    over it let a hair of the picture show round the bottom corners. */}
                <span aria-hidden data-tile-picture="" className="tile-picture absolute inset-0 bg-night-soft">
                  {door.preview ? (
                    <span aria-hidden className="absolute inset-0 scale-110 bg-cover bg-center blur-md" style={{ backgroundImage: `url(${door.preview})` }} />
                  ) : null}
                  {/* eslint-disable-next-line @next/next/no-img-element -- a static export serves files as they are. */}
                  <img
                    src={door.picture}
                    alt=""
                    loading={i < 6 ? "eager" : "lazy"}
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                    style={{ objectPosition: door.focus ?? "50% 30%" }}
                  />
                </span>
                <span className="absolute inset-x-0 bottom-0 flex items-end gap-1.5 px-3 pb-2.5">
                  {/* A word longer than the tile is wide (Georgian's, Greek's) wraps inside it, never runs off. */}
                  <span data-tile-name="" className="relative min-w-0 break-words hyphens-auto font-heading text-[16px] font-bold leading-[1.15] text-paper">
                    {door.title}
                    {door.badge}
                  </span>
                  {door.count ?? null}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
