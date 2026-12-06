"use client";

import Link from "next/link";
import { NewGlow, NewPill } from "@/components/library/NewMarks";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { ScrollRail } from "@/components/ui/ScrollRail";
import { formatDuration } from "@/lib/chants/media";
import { chantLineFacts } from "@/lib/chants/lineFacts";
import { chantTitleKey, kindKey, traditionKey } from "@/lib/chants/names";
import type { ChantIndexRow, ChantTradition } from "@/lib/chants/types";

import { ChantCover, languagesOf } from "./ChantCover";

/** The chant the 2.0 tour stops on: Agni Parthene, new in 2.0. */
const TOUR_CHANT = "agni-parthene";

/**
 * A row of chants under a name (1.7): this week's tone, the feast, the
 * Psalms, short chants, related chants. Several chants make a rail of
 * covers that scrolls sideways; one chant is one wide row, never a rail of
 * one with an empty run beside it. A row with none is not drawn at all.
 */
export function ChantRow({ heading, rows, id }: { heading: string; rows: ChantIndexRow[]; id: string }) {
  if (rows.length === 0) return null;
  return (
    <section aria-labelledby={`chants-row-${id}`} className="mt-9">
      <p id={`chants-row-${id}`} role="heading" aria-level={2} className="font-sans text-ui font-semibold text-paper">
        {heading}
      </p>
      {rows.length === 1 ? (
        <div className="mt-3">
          <ChantListItem row={rows[0]} />
        </div>
      ) : (
        <ScrollRail as="ul" className="-mx-5 mt-3" trackClassName="gap-3 px-5" snap>
          {rows.map((r) => (
            <li key={r.slug} className="w-[148px]">
              <ChantCard row={r} />
            </li>
          ))}
        </ScrollRail>
      )}
    </section>
  );
}

/** A chant as a cover with its name under it, for a rail. */
export function ChantCard({ row }: { row: ChantIndexRow }) {
  const { t } = useTranslate();
  const title = t(chantTitleKey(row.key));
  return (
    <Link href={`/chants/${row.slug}`} className="press-card group block">
      {/* New in the library, until it is opened (build 102 note 5): the edge round the cover, the word under it. */}
      <span className="relative block rounded-[12px]">
        <ChantCover cover={row.cover} languages={languagesOf(row.variants)} size="card" className="w-full rounded-[12px]" />
        <NewGlow href={`/chants/${row.slug}`} />
      </span>
      <NewPill href={`/chants/${row.slug}`} className="mt-2" />
      <span className="mt-2 block line-clamp-2 font-sans text-detail font-semibold leading-snug text-paper">{title}</span>
      <span className="mt-0.5 block truncate font-sans text-caption text-paper/50">{metaOf(row, t).join(" · ")}</span>
    </Link>
  );
}

/**
 * A chant as one calm row: a small cover, the name, its tradition and length.
 * In a list chosen by tradition, the line is that tradition's (lineFacts).
 */
export function ChantListItem({ row, tradition = null }: { row: ChantIndexRow; tradition?: ChantTradition | null }) {
  const { t } = useTranslate();
  const title = t(chantTitleKey(row.key));
  return (
    <Link
      href={`/chants/${row.slug}`}
      // The 2.0 tour's stop on the new chant (lib/whatsNew/tour.ts): its row in a list that runs down the
      // page, never a cover in a rail, which can stand past the screen's side.
      data-tour={row.slug === TOUR_CHANT ? "agni-parthene" : undefined}
      className="tap-press relative flex items-center gap-3 rounded-[12px] py-1.5 motion-safe:transition-colors hover:bg-paper/[0.04]"
    >
      {/* New in the library, until it is opened (build 102 note 5). */}
      <NewGlow href={`/chants/${row.slug}`} />
      <ChantCover cover={row.cover} size="thumb" className="w-12 shrink-0 rounded-[8px]" />
      <span className="min-w-0 flex-1">
        <NewPill href={`/chants/${row.slug}`} className="mb-0.5" />
        <span className="block truncate font-sans text-ui font-semibold text-paper">{title}</span>
        <span className="mt-0.5 block truncate font-sans text-caption text-paper/50">{metaOf(row, t, tradition).join(" · ")}</span>
      </span>
      <ChevronRight size={16} className="shrink-0 text-paper/40 rtl:-scale-x-100" />
    </Link>
  );
}

/** Tradition, kind, tone and length, the facts a list shows of a chant: a chosen tradition's own, where one is chosen. */
export function metaOf(
  row: ChantIndexRow,
  t: (key: string, vars?: Record<string, string | number>) => string,
  tradition: ChantTradition | null = null,
): string[] {
  const facts = chantLineFacts(row, tradition);
  return [
    facts.tradition ? t(traditionKey(facts.tradition)) : null,
    t(kindKey(row.kind)),
    row.tone ? t("chants.tone", { n: row.tone }) : null,
    formatDuration(facts.seconds),
  ].filter((x): x is string => Boolean(x));
}
