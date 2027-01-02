import type { CSSProperties } from "react";

import { ProfileBand } from "@/components/community/profile/ProfileHead";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import type { Cosmetics } from "@/lib/profile/cosmetics";

/** The cloth of a reader who has chosen none: what stands there until theirs is known. */
const NONE: Cosmetics = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: null, effect: null };

/** The head alone: the plain cloth, the round, and a line each for the name, the handle and the status. */
export function HeadOutline({ size, round }: { size: "full" | "card" | "low"; round?: number }) {
  return (
    <div aria-hidden data-profile-outline="head" className="pf-head" data-size={size} style={round ? ({ "--m": `${round}px` } as CSSProperties) : undefined}>
      <ProfileBand cosmetics={NONE} still />
      <div className="pf-row">
        <span className="pf-disc">
          <Skeleton weight="mid" rounded="rounded-full" className="size-full" />
        </span>
      </div>
      <div className="pf-words">
        <Skeleton weight="strong" className="h-8 w-40" />
        <Skeleton weight="faint" className="mt-2 h-4 w-28" />
        <Skeleton weight="faint" className="mt-3 h-4 w-60 max-w-full" />
      </div>
    </div>
  );
}

/**
 * The reader's card and the tray under it, while nothing is known of them on this device yet: their first visit from
 * it (lib/profile/myCard.ts, useMyCardAwaited). Each stands in for one piece at that piece's own height, so what is
 * under it does not move when it comes: the card's as a reader with a status and badges has it, the tray's always.
 */
export function CardOutline({ whole = false }: { whole?: boolean }) {
  return (
    <div aria-hidden data-profile-outline="card" data-lies={whole ? undefined : ""} className={cn("pf-ground overflow-hidden", whole ? "pf-whole" : "rounded-[22px]")}>
      <HeadOutline size={whole ? "full" : "card"} />
      <div className="mt-4 h-10" />
      <div className={whole ? "h-2" : "h-5"} />
    </div>
  );
}

export function TrayOutline() {
  return <div aria-hidden data-profile-outline="tray" className="ui-card p-0 h-[199px]" />;
}
