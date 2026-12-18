"use client";

import { SegmentedSwitch } from "@/components/ui/SegmentedSwitch";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { setOtOriginal, useOtOriginal, type OtOriginal } from "@/lib/bible/otOriginal";
import whyTheGreek from "@/data/reading/why-the-greek.json";

/** Our own answer, shown once a priest has read it (data/reading/why-the-greek.json, on the clergy review list). */
const WHY_REVIEWED = whyTheGreek.review.status === "reviewed";

/**
 * Over an Old Testament chapter with the interlinear on: which original stands beside the verses, the
 * Greek or the Hebrew, and one quiet line on what it is (2.1, his word of 2026-12-18; lib/bible/otOriginal.ts).
 * The Greek comes first and is chosen until the reader chooses the Hebrew. Under the Greek, "Why the
 * Greek?" opens a short answer in place; it is our own summary, so a priest reads it before it ships
 * (docs/plans/v2.1/greek-first/README.md). Under the Hebrew, its own note as it stood (HebrewHeadNote, HebrewNote.tsx), which follows this as it always stood.
 * No box and no rule beside either: the lines stand on their own type.
 */
export function OtOriginalHead() {
  const { t } = useTranslate();
  const choice = useOtOriginal();
  const items: { id: OtOriginal; label: string }[] = [
    { id: "greek", label: t("bible.ot.greek") },
    { id: "hebrew", label: t("bible.ot.hebrew") },
  ];
  return (
    <div data-ot-original={choice} className={choice === "greek" ? "mb-6 font-sans" : "mb-3 font-sans"}>
      <SegmentedSwitch label={t("bible.ot.choose")} items={items} selected={choice} onSelect={setOtOriginal} idBase="ot-original" />
      <div id={`ot-original-panel-${choice}`} role="tabpanel" aria-labelledby={`ot-original-tab-${choice}`} className={choice === "greek" ? "mt-3" : undefined}>
        {choice === "greek" ? (
          <>
            <p className="text-detail leading-[1.55] text-paper/65">{t("bible.ot.greekHead")}</p>
            {WHY_REVIEWED ? (
            <details className="group/why" data-fold-glide="">
              <summary className="inline-flex min-h-[44px] cursor-pointer list-none items-center font-sans text-detail font-semibold text-paper/80 underline decoration-paper/30 underline-offset-4 [&::-webkit-details-marker]:hidden">
                {t("bible.ot.why")}
              </summary>
              <p className="pb-1 text-detail leading-[1.6] text-paper/75">
                {t("bible.ot.whyAnswer")}
              </p>
            </details>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
