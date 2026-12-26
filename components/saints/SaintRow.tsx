import Link from "next/link";
import type { CSSProperties } from "react";

import { NewFirst, NewGlow, NewUntilOpened } from "@/components/library/NewMarks";
import { T } from "@/components/i18n/T";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import type { Saint } from "@/lib/saints/saints";
import { useRowsNow } from "@/lib/ui/useRowsNow";

import { FeastDays } from "./FeastDays";
import { SaintIcon } from "./SaintIcon";

/**
 * A saint as one row of the Saints page's long list, its third layer (Suggestions round 10, item 3; his yes of
 * 2026-12-18 to the page in three layers, "The Saints page honestly looks good. I like it"): the icon at the patron
 * chooser's size (48 by 64), the name, the feast. Every saint as a tall card made the list about 124 screens long on a
 * phone; as rows it is about a quarter of that, the same saints in the same order. No prefetch, as the card had none
 * (a page of 300 links would fetch them all).
 */
export function SaintRow({ saint }: { saint: Saint }) {
  const href = `/saints/${saint.slug}`;
  return (
    <Link
      href={href}
      prefetch={false}
      data-saint-row={saint.slug}
      className="press-card group relative flex min-h-[64px] items-center gap-3 rounded-lg px-2 py-2 text-start hover:bg-paper/[0.04]"
    >
      <NewGlow href={href} />
      <SaintIcon saint={saint} size="xs" />
      <span className="min-w-0 flex-1">
        <span lang="en" dir="ltr" className="block font-sans text-ui font-semibold leading-snug text-paper rtl:text-right">
          {saint.name}
        </span>
        {/* A saint with no feast day named (Theophilus of Antioch: none in a calendar we can read) has no line for one. */}
        {saint.feastDays.length ? (
          <span data-saint-feast="" className="mt-0.5 block font-sans text-caption text-paper/60">
            <NewFirst href={href}>
              <T k="saints.feastLabel" /> <FeastDays days={saint.feastDays.slice(0, 1)} brief />
            </NewFirst>
          </span>
        ) : (
          <NewUntilOpened href={href} className="mt-0.5 block font-sans text-caption" />
        )}
      </span>
      <ChevronRight size={16} aria-hidden className="shrink-0 text-paper/45 rtl:-scale-x-100" />
    </Link>
  );
}

/** The rows a page just asked for draws with itself: past the first screen of a phone, and of a computer's three columns. */
const FIRST_ROWS = 18;

/**
 * Every saint the kinds and centuries above have chosen, as rows: one column on a phone, two on a tablet, three on a
 * computer, where one row stretched across would leave a name far from its arrow. The rows' pictures stand on the
 * page's edge: each row's own padding, for its press, bleeds (-mx-2). Windowed (cv-row, app/globals.css).
 */
export function SaintRows({ saints }: { saints: readonly Saint[] }) {
  // A page just asked for shows its first rows at once, and the rest a moment after (lib/ui/useRowsNow.ts).
  const now = useRowsNow(saints.length, FIRST_ROWS);
  const rest = saints.length - now;
  return (
    <>
      <ul data-saint-rows="" className="-mx-2 grid grid-cols-1 gap-x-6 gap-y-1 md:grid-cols-2 lg:grid-cols-3">
        {saints.slice(0, now).map((s) => (
          <li key={s.slug} className="cv-row">
            <SaintRow saint={s} />
          </li>
        ))}
      </ul>
      {/* Their room, held, so nothing moves as they come: a row is 64px and its gap 4, in one, two or three columns. */}
      {rest > 0 ? (
        <div
          aria-hidden
          data-saint-rest=""
          style={{ "--rest": rest } as CSSProperties}
          className="h-[calc(var(--rest)*68px)] md:h-[calc(var(--rest)*34px)] lg:h-[calc(var(--rest)*22.7px)]"
        />
      ) : null}
    </>
  );
}
