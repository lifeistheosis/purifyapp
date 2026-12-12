"use client";

import { useState } from "react";

import { ChoiceRow } from "@/components/community/profile/ProfileChoosers";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";

/**
 * One question for a member who has turned Plus's renewal off (his word, 2026-12-11: "make it show
 * up on the app as an actual pop-up with like presets already there ... super clean, super easy to
 * actually understand ... simplify it to the easiest extent"; docs/plans/v2.1/keep-and-convert.md).
 *
 * The house's own sheet and choice rows: one question, five answers a tap each, a quiet Not now,
 * and a thank-you that says when their Plus ends. Shown once, the first time they open Purify after
 * turning renewal off. Never a discount, never guilt, never anything between them and the store.
 *
 * DRAWN FOR HIS YES (app/admin/leaving-preview). Not yet shown to readers: when he says yes, its
 * words move into the app's messages and it is wired to `plusEndsOn` (lib/billing/revenuecat.ts).
 */

export const LEAVING_REASONS = ["too-expensive", "not-using", "missing", "trying", "other"] as const;
export type LeavingReason = (typeof LEAVING_REASONS)[number];

export const LEAVING_WORDS = {
  title: "Why did you cancel Plus?",
  lead: "One tap helps us make Purify better.",
  reasons: {
    "too-expensive": "Too expensive",
    "not-using": "Not using it enough",
    missing: "Missing something I wanted",
    trying: "Just trying it out",
    other: "Something else",
  } as Record<LeavingReason, string>,
  notNow: "Not now",
  thanks: "Thank you",
  endsOn: (day: string) => `Your Plus stays until ${day}.`,
  done: "Done",
};

export function LeavingQuestion({
  open,
  endsOn,
  onAnswer,
  onClose,
  answered: answeredAtFirst = null,
}: {
  open: boolean;
  /** The day their Plus ends, as the reader reads a day ("Jan 8"). */
  endsOn: string;
  onAnswer: (reason: LeavingReason) => void;
  onClose: () => void;
  /** For the drawing: open on the thank-you. */
  answered?: LeavingReason | null;
}) {
  const [answered, setAnswered] = useState<LeavingReason | null>(answeredAtFirst);
  const w = LEAVING_WORDS;
  return (
    <Sheet open={open} onClose={onClose} title={answered ? w.thanks : w.title} bodyClassName="space-y-4">
      {answered ? (
        <div className="space-y-5 pb-2" data-leaving="thanks">
          <p className="font-sans text-ui text-paper/80">{w.endsOn(endsOn)}</p>
          <Button variant="inverse" className="min-h-11 w-full" onClick={onClose}>
            {w.done}
          </Button>
        </div>
      ) : (
        <div className="space-y-4 pb-2" data-leaving="question">
          <p className="font-sans text-detail text-paper/70">{w.lead}</p>
          <ul className="space-y-0.5">
            {LEAVING_REASONS.map((r) => (
              <ChoiceRow
                key={r}
                on={false}
                onClick={() => {
                  setAnswered(r);
                  onAnswer(r);
                }}
              >
                <span className="min-w-0 flex-1 font-sans text-ui text-paper">{w.reasons[r]}</span>
              </ChoiceRow>
            ))}
          </ul>
          <div className="flex justify-center">
            <button type="button" onClick={onClose} className="inline-flex min-h-11 items-center px-4 font-sans text-detail text-paper/70 underline-offset-4 hover:underline">
              {w.notNow}
            </button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
