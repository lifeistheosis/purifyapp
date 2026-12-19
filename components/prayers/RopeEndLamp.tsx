import type { CSSProperties } from "react";

import { PurifyMark } from "@/components/ui/PurifyMark";

/**
 * The rope's end (components/prayers/PrayerRope.tsx): Purify's own mark, the three-bar cross, in the rule's soft pool,
 * lit where the last knot was held (app/globals.css "The end of a rope"). Until 2026-12-19 it was the rule's lampada
 * (./service/RuleEnd.tsx); the owner, on the rope's end: "replace the candle with our logo". It answers once, as it
 * comes; the pool grows to rest and nothing moves after it. Placed by its parent on the knot in hand, down the side or
 * Up close.
 */
export function RopeEndLamp({ className, style }: { className: string; style?: CSSProperties }) {
  return (
    <div aria-hidden data-rope-end="" data-moment="" className={className} style={style}>
      <div className="rule-complete-lamp">
        <div className="rule-complete-pool" />
        <PurifyMark size={30} />
      </div>
    </div>
  );
}
