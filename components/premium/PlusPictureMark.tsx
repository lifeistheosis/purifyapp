import { cn } from "@/lib/cn";
import { PlusCheck } from "@/components/premium/PremiumUI";

/**
 * A reader's own Plus or Pro, said quietly on their own picture: a small check
 * in the page's ink, ringed in the ground so it stands off the picture (2.1; his
 * yes of 2026-12-11 to docs/plans/v2.1/topbar-revamp/, "sure looks nice"). It
 * took the place of "Plus Activated", the widest thing on the computer's bar,
 * and of the phone's held "Plus" pill: a status, where a pill reads as a thing
 * to tap.
 *
 * The picture it sits on is the reader's own, shown to them alone (the
 * computer's bar, its phone menu, the You tab). What Community shows others is
 * the supporter mark beside a name, which the reader chooses in Settings
 * (components/community/SupporterMark.tsx); this mark is not that.
 *
 * Its parent is the picture's own box, positioned (`relative`).
 */
export function PlusPictureMark({ large = false }: { large?: boolean }) {
  return (
    <span
      aria-hidden
      data-plus-mark=""
      className={cn(
        "absolute flex items-center justify-center rounded-full bg-paper ring-2 ring-night",
        large ? "bottom-0 end-0 h-5 w-5" : "-bottom-0.5 -end-0.5 h-4 w-4",
      )}
    >
      <PlusCheck size={large ? 12 : 10} className="text-night" />
    </span>
  );
}
