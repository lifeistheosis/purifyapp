"use client";

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { NewFirst, NewGlow } from "@/components/library/NewMarks";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { chantLineFacts } from "@/lib/chants/lineFacts";
import { formatDuration } from "@/lib/chants/media";
import { chantTitleKey, kindKey, traditionKey } from "@/lib/chants/names";
import { chantCarry, chantHref } from "@/lib/chants/neighbours";
import type { ChantIndexRow } from "@/lib/chants/types";

import { ChantIcon } from "./ChantIcon";

/**
 * A chant as one row of a list (1.7): its icon, whole, its name, its tradition and length. Since 2.2 it stands in one
 * place, the related chants under a chant's About; the library itself is an icon each (ChantsHome.tsx). The icon is
 * carried into the page it opens, as from there.
 */
export function ChantListItem({ row }: { row: ChantIndexRow }) {
  const { t } = useTranslate();
  const page = `/chants/${row.slug}`;
  return (
    <Link href={chantHref(row.slug)} className="ui-row relative">
      {/* New in the library, until it is opened (build 102 note 5). */}
      <NewGlow href={page} />
      <ChantIcon cover={row.cover} size="tile" carry={chantCarry(row.slug)} className="my-3 aspect-[4/5] w-12 rounded-[10px]" />
      <span className="ui-words">
        {t(chantTitleKey(row.key))}
        <small>
          <NewFirst href={page} runsOn>
            {metaOf(row, t).join(" · ")}
          </NewFirst>
        </small>
      </span>
      <ChevronRight size={16} className="rtl:-scale-x-100" />
    </Link>
  );
}

/** Tradition, kind, tone and length, the facts a list shows of a chant. */
export function metaOf(row: ChantIndexRow, t: (key: string, vars?: Record<string, string | number>) => string): string[] {
  const facts = chantLineFacts(row, null);
  return [
    facts.tradition ? t(traditionKey(facts.tradition)) : null,
    t(kindKey(row.kind)),
    row.tone ? t("chants.tone", { n: row.tone }) : null,
    formatDuration(facts.seconds),
  ].filter((x): x is string => Boolean(x));
}
