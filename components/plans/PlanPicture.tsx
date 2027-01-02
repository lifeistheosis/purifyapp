"use client";

import { CoverArt } from "@/components/player/CoverArt";
import { cn } from "@/lib/cn";
import { planCover } from "@/lib/plans/cover";
import { headCut } from "@/lib/plans/heads";
import type { ReadingPlan } from "@/lib/plans/plans";
import { useCoversVersion } from "@/lib/readAloud/useCovers";

/**
 * The picture a plan wears (lib/plans/cover.ts), with the saint's whole head in it and nothing over it: the leaf beside the
 * plan's name, or with `tile` the square over its words on the plans' list. It travels from the list into the plan's own page
 * and back (`into`, lib/ui/routeMotion.ts).
 */
export function PlanPicture({ plan, into = false, tile = false }: { plan: ReadingPlan; into?: boolean; tile?: boolean }) {
  useCoversVersion();
  const { src, fallback } = planCover(plan);
  return (
    <span
      aria-hidden
      data-plan-picture=""
      {...(into ? { "data-carry-into": src } : { "data-carry": src })}
      className={cn("pointer-events-none block", tile ? "pl-tile-picture" : "pl-picture")}
    >
      <CoverArt src={src} fallback={fallback} size={tile ? 240 : 420} style={headCut(src)} />
    </span>
  );
}
