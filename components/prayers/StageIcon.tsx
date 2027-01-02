import type { ComponentProps, CSSProperties } from "react";

import { headSize, type HeadIcon } from "@/lib/prayers/headIcon";

import "./prayer-pages.css";

/**
 * A prayer's icon, whole on its stage (.prayer-stage, ./prayer-pages.css), at the one size of them all. Whatever picture led
 * to the page lands in it (`data-carry-into`, lib/ui/routeMotion.ts), and at the end of a prayer said over the page the icon
 * comes back where it stands here (`data-prayer-icon`, screen/PrayerScreen.tsx).
 */
export function StageIcon({ icon, style, ...rest }: { icon: HeadIcon } & Omit<ComponentProps<"img">, "src" | "alt" | "width" | "height" | "className">) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- the app's own file, whole
    <img
      src={icon.src}
      alt=""
      width={icon.width}
      height={icon.height}
      decoding="async"
      fetchPriority="high"
      data-prayer-icon=""
      {...rest}
      style={{ "--h": headSize(icon).h, ...style } as CSSProperties}
      className="prayer-icon"
    />
  );
}
