import type { CSSProperties } from "react";

import { Lampada } from "@/components/ui/icons/Lampada";

/**
 * The rope's end (components/prayers/PrayerRope.tsx): the rule's own lampada and its soft pool, lit where the last knot
 * was held (./service/RuleEnd.tsx, app/globals.css "The end of a rope"). It answers once, as it comes; the pool grows
 * to rest and nothing moves after it. Placed by its parent on the knot in hand, down the side or Up close.
 */
export function RopeEndLamp({ className, style }: { className: string; style?: CSSProperties }) {
  return (
    <div aria-hidden data-rope-end="" data-moment="" className={className} style={style}>
      <div className="rule-complete-lamp">
        <div className="rule-complete-pool" />
        <Lampada size={32} />
      </div>
    </div>
  );
}
