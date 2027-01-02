import type { CSSProperties } from "react";

import { Print } from "@/components/ui/Print";
import { headSize } from "@/lib/prayers/headIcon";
import type { QuestionPicture as Picture } from "@/lib/start/questions";

/**
 * A question's picture, whole: an icon as it is, and the last one's drawing in the look's own two colors. All have one area
 * (`--h`, lib/prayers/headIcon.ts), so none is larger for being narrow. The one on a card goes along into the one at the head
 * of its page: `carry` says which of the two this is (lib/ui/routeMotion.ts).
 */
export function QuestionPicture({ picture, carry, className }: { picture: Picture; carry: "from" | "into"; className: string }) {
  const { src, width, height, drawn } = picture;
  const travels = carry === "from" ? { "data-carry": src } : { "data-carry-into": src };
  const size = { "--h": headSize(picture).h, aspectRatio: `${width} / ${height}` } as CSSProperties;
  const first = carry === "into";
  if (!drawn) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- the app's own file, whole
      <img src={src} alt="" width={width} height={height} decoding="async" fetchPriority={first ? "high" : undefined} data-prayer-icon={first ? "" : undefined} {...travels} style={size} className={className} />
    );
  }
  return (
    <span aria-hidden data-prayer-icon={first ? "" : undefined} {...travels} style={size} className={`start-drawing ${className}`}>
      <Print src={src} avif={drawn.avif} />
      {/* eslint-disable-next-line @next/next/no-img-element -- the app's own file, whole */}
      <img src={src} alt="" width={width} height={height} decoding="async" className="printed" />
    </span>
  );
}
