"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useInterlinearDrawn } from "@/lib/bible/interlinear";
import { GREEK_FIRST, useOtOriginal } from "@/lib/bible/otOriginal";

/**
 * Said only to a reader who has the Greek turned on, in an Old Testament
 * chapter where Swete's Septuagint and Brenton's English cannot be paired
 * verse for verse (greekAlignment in lib/bible/greekText.ts): why the Greek
 * is not beside the verses here, so its absence does not read as a fault.
 */
export function GreekNumberingNote() {
  const { t } = useTranslate();
  const on = useInterlinearDrawn();
  // From 2.1 the Greek's note is said only while the Greek is the original chosen (lib/bible/otOriginal.ts).
  const choice = useOtOriginal();
  if (!on || (GREEK_FIRST && choice !== "greek")) return null;
  return (
    <p className="mb-8 rounded-md border border-paper/10 bg-paper/[0.03] px-4 py-3 font-sans text-detail leading-[1.55] text-paper/65">
      {t("bible.greekNumberedApart")}
    </p>
  );
}
