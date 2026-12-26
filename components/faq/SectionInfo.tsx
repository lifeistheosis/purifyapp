"use client";

import Link from "next/link";
import { useId, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Info } from "@/components/ui/icons/Info";
import { TOP_ICON, TOP_PLATE } from "@/components/nav/topPlate";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/cn";
import { SECTION_FAQ, sectionTitleKey, type SectionId } from "@/lib/faq/sectionFaq";
import { haptic } from "@/lib/ui/motion";

import { WriteToUs } from "./WriteToUs";

/** The button's own look: the top's one round button (components/nav/topPlate.ts), in the bar's own ink, as its search is. */
export const SECTION_INFO_BUTTON = `${TOP_PLATE} text-paper/70 transition-colors hover:text-paper focus-visible:outline-2 focus-visible:outline-paper focus-visible:outline-offset-2`;

/**
 * A section's "i" and its most-asked questions (2.0; his word of 2026-11-30
 * and his yes to the drawings the same day: docs/plans/v2.0/section-faq.md).
 * The Info glyph in the bar's own ink and target, at the end of the section's
 * top row (beside the title on Prayers and the Bible, whose header holds Plus,
 * search and the bell); the questions in the shared sheet, up from the bottom
 * on a phone and a centred panel on a computer, in the house's motion. Each
 * answer opens in place, one at a time, and the last row goes to every
 * question on /faq. Not a pill, not a floating button, no stripe.
 */
export function SectionInfo({ section, className }: { section: SectionId; className?: string }) {
  const { t } = useTranslate();
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState<number | null>(null);
  const id = useId();
  const title = t(sectionTitleKey(section));
  const questions = SECTION_FAQ[section];

  return (
    <>
      <button
        type="button"
        data-section-info={section}
        // The 2.0 tour's stop on the Bible's (lib/whatsNew/tour.ts): every section's i carries it.
        data-tour="section-info"
        aria-label={title}
        // Named on hover on a computer, where the glyph stands among the bar's words.
        title={title}
        aria-haspopup="dialog"
        onClick={() => {
          haptic("light");
          setShown(null);
          setOpen(true);
        }}
        className={cn(SECTION_INFO_BUTTON, className)}
      >
        <Info size={TOP_ICON.size} strokeWidth={TOP_ICON.strokeWidth} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={title} desktop>
        <div data-section-faq={section}>
          {questions.map((item, i) => {
            const isOpen = shown === i;
            const answerId = `${id}-a${i}`;
            return (
              <div key={item.q} className={i ? "border-t border-paper/10" : undefined}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                  onClick={() => setShown(isOpen ? null : i)}
                  className="flex min-h-11 w-full items-center justify-between gap-3 py-3.5 text-start font-sans text-ui font-semibold text-paper"
                >
                  <span>{t(item.q)}</span>
                  <ChevronDown size={18} className={cn("shrink-0 text-paper/60 motion-safe:transition-transform motion-safe:duration-200", isOpen && "rotate-180")} />
                </button>
                {isOpen ? (
                  <div id={answerId} className="space-y-3 pb-3.5">
                    {item.a.map((key) => (
                      <p key={key} className="font-sans text-ui leading-relaxed text-paper/75">
                        {t(key)}
                      </p>
                    ))}
                    {item.write ? (
                      <WriteToUs
                        onClick={() => setOpen(false)}
                        className="inline-flex min-h-11 items-center font-sans text-ui text-paper underline decoration-paper/30 underline-offset-4 hover:decoration-paper"
                      />
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })}
          <Link
            href="/faq"
            onClick={() => setOpen(false)}
            className="flex min-h-11 w-full items-center justify-between gap-3 border-t border-paper/10 py-3.5 font-sans text-ui font-semibold text-paper"
          >
            <span>{t("sectionFaq.all")}</span>
            <ChevronRight size={16} className="shrink-0 text-paper/60 rtl:-scale-x-100" />
          </Link>
        </div>
      </Sheet>
    </>
  );
}
