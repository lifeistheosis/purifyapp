"use client";

import Link from "next/link";
import { useEffect } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { DayKeptBy } from "@/components/onboarding/DayFrame";
import { PartSegments } from "@/components/reading/PartSegments";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { reachPart } from "@/lib/start/liturgyPlan";
import { AT_END, GUIDE, READY, WALK, walkAt, walkHref } from "@/lib/start/walk";
import { useScrollAway } from "@/lib/ui/scrollAway";

import { WalkKind } from "./WalkKind";
import { WalkPart } from "./WalkPart";
import { WalkReady } from "./WalkReady";
import { WalkShort } from "./WalkShort";
import "./walk.css";

/** The bar's second line: "Part 2 of 6". */
export function WalkPartLine({ n }: { n: number }) {
  const { t } = useTranslate();
  return <p className="truncate font-sans text-detail font-medium leading-tight text-quiet">{t("paths.part", { n, total: WALK.length })}</p>;
}

/**
 * One page of Your first Liturgy (2.1, N27): a part, the parts over it as a bar of segments, and the next part under it. A part
 * takes the place of the one before it in the way back, as a study's do, so Back leads to the guide's first page from any of
 * them. The tab bar steps away while the reader reads on.
 */
export function WalkPage({ slug }: { slug: string }) {
  const { t } = useTranslate();
  const { n, part } = walkAt(slug)!;
  useScrollAway();
  useEffect(() => reachPart(n, AT_END), [n]);

  const next = part ? (
    <Link href={walkHref(n + 1)} replace data-walk-next="" className="ui-full tap-press w-full">
      {t("start.liturgy.ui.nextTo", { part: t(WALK[n]?.title ?? READY.title) })}
    </Link>
  ) : null;
  return (
    <section data-walk-page={part?.id ?? "ready"} className="prayer-page prayer-page-long walk">
      {/* A computer has no phone bar: the way back to the guide's first page. */}
      <div className="mx-auto hidden w-full max-w-[1040px] pb-3 md:block native-md-hidden">
        <Link href={GUIDE} className="ui-quiet ui-small hit-44">
          <ChevronLeft size={16} className="shrink-0 rtl:-scale-x-100" />
          {t("start.liturgy.title")}
        </Link>
      </div>
      {part ? (
        <>
          <PartSegments
            label={t("start.liturgy.ui.parts")}
            part={n}
            parts={WALK.map((p, i) => ({ name: `${t("paths.part", { n: i + 1, total: WALK.length })}: ${t(p.title)}`, href: walkHref(i + 1) }))}
          />
          {part.id === "before" ? (
            <WalkShort part={part}>{next}</WalkShort>
          ) : part.id === "customs" ? (
            <WalkKind part={part}>{next}</WalkKind>
          ) : (
            <WalkPart part={part}>{next}</WalkPart>
          )}
        </>
      ) : (
        <>
          <DayKeptBy done href={GUIDE} />
          <WalkReady />
        </>
      )}
    </section>
  );
}
