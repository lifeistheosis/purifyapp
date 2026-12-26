import type { CSSProperties } from "react";

import { PurifyMark } from "@/components/ui/PurifyMark";

/**
 * The rope's end (components/prayers/PrayerRope.tsx): Purify's own mark, the three-bar cross, drawn in where the last
 * knot was held, sharp and with nothing behind it (app/globals.css, "A finish, the same at every end"). Until 2026-12-19
 * it was the rule's candle (./service/RuleEnd.tsx); the owner, on the rope's end: "replace the candle with our logo".
 * Until 2026-12-26 it stood in a soft pool of light, which he does not want in any design. It answers once, as it comes,
 * and nothing moves after it. Placed by its parent on the knot in hand, down the side or Up close.
 */
export function RopeEndLamp({ className, style }: { className: string; style?: CSSProperties }) {
  return (
    <div aria-hidden data-rope-end="" data-moment="" className={className} style={style}>
      <div className="rule-complete-lamp">
        <PurifyMark size={30} />
      </div>
    </div>
  );
}
