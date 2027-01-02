"use client";

import Link from "next/link";
import { useLayoutEffect, useMemo, useRef, useSyncExternalStore, type CSSProperties } from "react";

import { useBarOverPicture } from "@/components/mobile/barOverPicture";
import { Print } from "@/components/ui/Print";
import { dropPrepaint, readOrder, subscribeOrder } from "@/lib/discover/doorOrder";
import { cutStyle, placeOf } from "@/lib/discover/doorWall";
import { saidOrthodox } from "@/lib/onboarding/readerType";
import { readBackground, readLevel } from "@/lib/onboarding/state";
import { useSpace } from "@/lib/onboarding/useSpace";

import type { TileDoor } from "./DoorTiles";
import "./door-wall.css";

/**
 * Discover on a phone (2.1, N26 and N30): the whole library on a screen and a little more.
 *
 * Why it stands so. Until now a door was one wide picture after another, so a first screen held three of twelve and
 * the rest had to be looked for. An Orthodox church answers the same question with its icon screen: one great
 * picture, and under it a wall of arches, each its own. So the reader's first door is the great picture, from the
 * top of the screen and melting into the page, as Today, Prayers and You open; the next are windows, three across;
 * the last, Find a parish, is the smallest. The drawings are the ones they were, with the light they were given.
 *
 * The order is the reader's own (lib/discover/doorOrder.ts), and with it the size: what they put first stands great.
 * A name stands in its picture, where the drawing has melted into the ground, and a line of two to four words under
 * it for a reader who has not said they are Orthodox (his words of 2026-12-24; lib/onboarding/readerType.ts).
 *
 * One thing moves with the finger: the great picture goes up slower than the page. The windows stand still, since
 * rows that moved under the thumb stuttered on his phone (components/reading/room.module.css).
 */
export function DoorWall({ doors }: { doors: TileDoor[] }) {
  const first = useMemo(() => doors.map((d) => d.href), [doors]);
  const firstKey = first.join("\n");
  const orderKey = useSyncExternalStore(subscribeOrder, () => readOrder(first).join("\n"), () => firstKey);
  const byHref = useMemo(() => new Map(doors.map((d) => [d.href, d])), [doors]);
  const { level, background } = useSpace();
  const lines = !saidOrthodox(level, background);
  const order = orderKey.split("\n");

  // The bar lies clear over the great picture as the page opens, where its sky has faded into the page, and closes as soon
  // as the page moves: the brightest of a drawing came up behind the bar's own name.
  const picture = useRef<HTMLSpanElement>(null);
  const edge = useRef<HTMLSpanElement>(null);
  useBarOverPicture(picture, edge);

  // Once the wall draws the kept order and the lines in its own markup, the pre-paint's style goes.
  useLayoutEffect(() => {
    if (orderKey === readOrder(first).join("\n") && lines === !saidOrthodox(readLevel(), readBackground())) dropPrepaint();
  }, [orderKey, first, lines]);

  return (
    <ul data-door-tiles="" data-lines={lines ? "" : undefined} className="door-wall">
      {order.map((href, i) => {
        const door = byHref.get(href);
        if (!door) return null;
        const place = placeOf(i, order.length);
        return (
          <li key={href} data-door={href} data-place={place} suppressHydrationWarning style={cutStyle(door.art) as CSSProperties}>
            <Link href={href} data-door-tile="" className="door press-card">
              <span ref={i === 0 ? picture : undefined} className="tile door-frame">
                <span aria-hidden data-tile-picture="" data-carry={door.carry} className="door-picture">
                  <span className="door-scene">
                    {door.preview ? <span className="door-preview printed" style={{ backgroundImage: `url(${door.preview})` }} /> : null}
                    <Print src={door.art.webp} avif={door.art.avif} at="var(--at)" />
                    <picture>
                      <source type="image/avif" srcSet={door.art.avif} />
                      <img
                        src={door.art.webp}
                        alt=""
                        width={door.art.width}
                        height={door.art.height}
                        // The first ten are drawn with the page and never after it, all a first screen shows: in the apps
                        // they are ready before the tap (lib/nav/readyAhead.ts).
                        loading={i < 10 ? "eager" : "lazy"}
                        decoding={i < 10 ? "sync" : "async"}
                        className="printed"
                      />
                    </picture>
                  </span>
                </span>
                {i === 0 ? <span aria-hidden ref={edge} className="door-edge" /> : null}
                <span data-carry-over="" className="door-words">
                  <span className="door-name">
                    {/* A word longer than its window (Georgian's, Greek's) is parted inside it, never cut. */}
                    <span data-tile-name="">
                      {door.title}
                      {door.badge}
                    </span>
                    {door.count ?? null}
                  </span>
                  {lines ? (
                    <span data-door-line="" className="door-line">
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
