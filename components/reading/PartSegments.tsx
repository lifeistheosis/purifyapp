"use client";

import Link from "next/link";

/** One part of what is read: how it is called aloud, and the way to it, an address or what a tap does. */
export type Segment = { name: string; href?: string; onGo?: () => void };

/**
 * The parts of a reading as a bar of segments, the one in view lit, each a tap away: a study's (components/theology/
 * StudyReader.tsx) and the guide to a first Liturgy's (components/start/walk/). Under the page's bar on a phone; over the
 * words from a tablet up. A part with an address takes the place of the one in view in the way back, so Back leaves the
 * reading and does not walk its parts.
 */
export function PartSegments({ label, part, parts }: { label: string; part: number; parts: Segment[] }) {
  return (
    <nav
      aria-label={label}
      data-part-segments=""
      data-under-bar=""
      className="fixed inset-x-0 top-12 below-topbar z-20 bg-page px-5 pb-1.5 md:static md:bg-transparent md:px-0"
    >
      <ol className="mx-auto flex w-full max-w-[680px] gap-[5px]">
        {parts.map(({ name, href, onGo }, i) => {
          const n = i + 1;
          const same = {
            "aria-label": name,
            "aria-current": n === part ? ("step" as const) : undefined,
            className: "hit-44 flex h-6 w-full items-center",
          };
          const bar = <span data-state={n < part ? "read" : n === part ? "current" : "ahead"} className="part-segment w-full" />;
          return (
            <li key={n} className="flex-1">
              {href ? (
                <Link href={href} replace {...same}>
                  {bar}
                </Link>
              ) : (
                <button type="button" onClick={onGo} {...same}>
                  {bar}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
