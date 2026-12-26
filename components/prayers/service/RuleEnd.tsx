"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Lampada } from "@/components/ui/icons/Lampada";

/**
 * The end of a rule (1.9, build 93 note 14, his words: "instead of just a
 * generic amen button, make it so that when you scroll past the bottom, it
 * creates like an animation ... for when they complete the prayers").
 *
 * Reaching the end is what completes the rule: the last prayer carried past
 * the reading place, as every prayer before it is counted
 * (./usePassedSteps.ts). There is no Amen button to press. When the rule
 * becomes complete during the visit, the end answers once (`moment`): the
 * click in the hand the completion already gives, the candle drawn in from
 * the line it stands on, "Glory to God. The rule is complete for today."
 * settling in. Nothing moves after it, nothing loops, and nothing stands
 * behind it (.claude/rules/design.md, "No spotlight, no glow"). A rule
 * already complete when the page opens shows the same end at rest, with no
 * moment: it was said once. With motion off it is all simply there
 * (globals.css, "A finish, the same at every end").
 *
 * The end keeps its height from the first paint, so nothing under it moves
 * when its words come.
 *
 * Reset is not here since 2.1 (the fifty, 7, his yes of 2026-12-14): under
 * the closing line, where a thumb rests after the last prayer, one stray tap
 * undid the day. It stands beside the day's mark at the head of the page
 * (./ServiceHeader.tsx).
 */
export function RuleEnd({
  complete,
  moment,
  wallLeft,
}: {
  /** Every prayer of the rule kept for today. */
  complete: boolean;
  /** The rule became complete during this visit: the end answers once. */
  moment: boolean;
  /** The line said where the names from the prayer wall were let go, when they were. */
  wallLeft: string | null;
}) {
  const { t } = useTranslate();
  return (
    <div
      data-rule-end=""
      data-moment={moment ? "" : undefined}
      className="mt-4 flex min-h-[15rem] flex-col items-center gap-3 border-t border-paper/10 pt-8 text-center"
    >
      {complete ? (
        <>
          <div aria-hidden className="rule-complete-lamp">
            <Lampada size={32} />
          </div>
          <p role="status" data-rule-complete-words="" className="font-serif text-body italic leading-[1.6] text-paper/80">
            {t("prayers.reader.complete")}
          </p>
          {wallLeft ? (
            <div data-rule-complete-after="" className="flex flex-col items-center gap-3">
              <p className="font-sans text-caption text-paper/55">{wallLeft}</p>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
