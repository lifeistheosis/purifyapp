"use client";

// A gathering as a tile: its cover, and under it its name and how many lines it keeps (update notes, N12: it was a row of
// words, and only a gathering kept whole had a picture). The cover grows into the head of the gathering's page as it opens
// (`data-carry`, lib/ui/routeMotion.ts).

import Link from "next/link";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import type { Florilegium } from "@/lib/florilegium/florilegium";
import { gatheringHref } from "@/lib/florilegium/href";
import { gatheringPictures } from "@/lib/florilegium/pictures";

import { GatheringCover } from "./Cover";
import { useLargeLetters } from "./LineBand";

/** The name of a gathering's picture, the same where it lifts from and where it lands. */
export const gatheringCarry = (id: string) => `gathering:${id}`;

export function GatheringTile({ f, native, lazy }: { f: Florilegium; native: boolean; lazy?: boolean }) {
  const { t, tn } = useTranslate();
  // With large letters a tile has the whole width, and a cover as tall as it is wide would be a screen of its own.
  const wide = useLargeLetters();
  return (
    <Link href={gatheringHref(f.id)} data-gathering={f.id} className="press-card flex h-full flex-col overflow-hidden rounded-[14px] bg-card">
      <span data-carry={gatheringCarry(f.id)} className={cn("relative block overflow-hidden rounded-t-[14px]", wide ? "aspect-[11/6]" : "aspect-square")}>
        <GatheringCover pictures={gatheringPictures(f, native)} frame={wide ? 11 / 6 : 1} lazy={lazy} className="absolute inset-0" mark={44} />
      </span>
      <span className="grid gap-0.5 px-3.5 pb-3.5 pt-3">
        <span className="line-clamp-2 text-body font-semibold leading-[1.25] text-ink" data-mock-allow="cut" data-mock-why="a reader's own name for a gathering, after two lines">
          <bdi>{f.title}</bdi>
        </span>
        <span className="ui-line tabular-nums">{f.items.length > 0 ? tn("study.florilegium.lineCount", f.items.length) : t("florNew.noLines")}</span>
      </span>
    </Link>
  );
}
