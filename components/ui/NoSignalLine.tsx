"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";

/**
 * Try again, answered with no connection (Gate 2.1-1, finding 1; Gate 2.1-2). The gate's tap walk, offline, found
 * Try again changing nothing on the campaigns' pages, the moderation queue, the ambassador's page and the shop's
 * stores: with no signal a read fails at once, and the card it was tapped on stands as it was (it asks behind the
 * card, lib/ui/__tests__/retryKeepsCard.test.ts), so a reader on a train meets a dead button.
 *
 * The house's answer is Community's, since the 1.9 gate (components/community/CommunityClient.tsx, the feed's card):
 * under the button, "No signal. Check your connection and try again." (auth.noSignal, in all 21 languages), again at
 * each tap, while the last read had no answer at all. The page loads by itself, or at the next tap, once the
 * connection is back. A server that answered with a failure is not a lost signal, so a card draws this line only for
 * a read that had no answer.
 *
 * Its place is held from the card's first frame by the same words unseen, so they come into it and nothing below
 * moves (Gate 4, Updates 93: the line grew the card at the first tap, and what stood under it dropped 56px in one
 * frame). The live region stands from the first frame too, so each tap's words are heard as they come.
 */
export function NoSignalLine({ tries, className }: { tries: number; className?: string }) {
  const { t } = useTranslate();
  return (
    <p role="status" data-no-signal="" className={cn("grid font-sans text-ui text-paper/70", className)}>
      <span aria-hidden="true" className="invisible col-start-1 row-start-1">
        {t("auth.noSignal")}
      </span>
      {tries > 0 ? (
        <span key={tries} className="rise-in col-start-1 row-start-1">
          {t("auth.noSignal")}
        </span>
      ) : null}
    </p>
  );
}
