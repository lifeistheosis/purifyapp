"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { NewFirst, NewGlow, NewUntilOpened } from "@/components/library/NewMarks";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { ScrollRail } from "@/components/ui/ScrollRail";
import { cn } from "@/lib/cn";
import { formatDuration } from "@/lib/chants/media";
import { chantHref } from "@/lib/chants/neighbours";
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
export function ChantRow({
  heading,
  rows,
  id,
  action,
  language = null,
}: {
  heading: string;
  rows: ChantIndexRow[];
  id: string;
  /** At the heading's end: a shelf's Play all (2.1). Every heading keeps its height, so shelves line up. */
  action?: ReactNode;
  /** The language chosen on the Chants home: each chant opens on its version in it (2.1). */
  language?: string | null;
}) {
  if (rows.length === 0) return null;
  // A shelf (the Chants home, 2.1) holds a place for its action, so every shelf's heading is one height.
  const shelf = action !== undefined;
  return (
    <section aria-labelledby={`chants-row-${id}`} className={shelf ? "mt-7" : "mt-9"}>
      <div className={cn("flex items-center justify-between gap-3", shelf && "min-h-11")}>
        <p id={`chants-row-${id}`} role="heading" aria-level={2} className="font-sans text-ui font-semibold text-paper">
          {heading}
        </p>
        {action}
      </div>
      {rows.length === 1 ? (
        <div className={shelf ? "mt-1" : "mt-3"}>
          <ChantListItem row={rows[0]} language={language} />
        </div>
      ) : (
        <ScrollRail as="ul" className={cn("-mx-5", shelf ? "mt-2" : "mt-3")} trackClassName="gap-3 px-5 scroll-px-5" snap>
          {rows.map((r) => (
            <li key={r.slug} className="w-[148px]">
              <ChantCard row={r} language={language} />
            </li>
          ))}
        </ScrollRail>
      )}
    </section>
  );
}

/** A chant as a cover with its name under it, for a rail. */
export function ChantCard({ row, language = null }: { row: ChantIndexRow; language?: string | null }) {
  const { t } = useTranslate();
  const title = t(chantTitleKey(row.key));
  return (
    <Link href={chantHref(row.slug, language)} className="press-card group block">
      {/* New in the library, until it is opened (build 102 note 5): the edge round the cover, the word under it. */}
      <span className="relative block rounded-[12px]">
        <ChantCover cover={row.cover} languages={languagesOf(row.variants)} size="card" className="w-full rounded-[12px]" />
        <NewGlow href={`/chants/${row.slug}`} />
      </span>
      <span className="mt-2 block line-clamp-2 font-sans text-detail font-semibold leading-snug text-paper">{title}</span>
      <NewUntilOpened href={`/chants/${row.slug}`} className="mt-0.5 block truncate font-sans text-caption text-paper/50">
        {metaOf(row, t).join(" · ")}
      </NewUntilOpened>
    </Link>
  );
}

/**
 * A chant as one calm row: a small cover, the name, its tradition and length.
 * In a list chosen by tradition, the line is that tradition's (lineFacts).
 */
export function ChantListItem({
  row,
  tradition = null,
  language = null,
}: {
  row: ChantIndexRow;
  tradition?: ChantTradition | null;
  /** The language chosen on the Chants home: the chant opens on its version in it (2.1). */
  language?: string | null;
}) {
  const { t } = useTranslate();
  const title = t(chantTitleKey(row.key));
  return (
    <Link
      href={chantHref(row.slug, language)}
      // The 2.0 tour's stop on the new chant (lib/whatsNew/tour.ts): its row in a list that runs down the
      // page, never a cover in a rail, which can stand past the screen's side.
      data-tour={row.slug === TOUR_CHANT ? "agni-parthene" : undefined}
      className="tap-press relative flex items-center gap-3 rounded-[12px] py-1.5 motion-safe:transition-colors hover:bg-paper/[0.04]"
    >
      {/* New in the library, until it is opened (build 102 note 5). */}
      <NewGlow href={`/chants/${row.slug}`} />
      <ChantCover cover={row.cover} size="thumb" className="w-12 shrink-0 rounded-[8px]" />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-sans text-ui font-semibold text-paper">{title}</span>
        <span className="mt-0.5 block truncate font-sans text-caption text-paper/50">
          <NewFirst href={`/chants/${row.slug}`} runsOn>
            {metaOf(row, t, tradition).join(" · ")}
          </NewFirst>
        </span>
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
