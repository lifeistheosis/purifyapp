"use client";

import type { ReactNode } from "react";

import { PrayTalkSwitch } from "@/components/community/PrayTalkSwitch";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ArrivingImage } from "@/components/ui/ArrivingImage";
import { ART } from "@/lib/art/art";
import { useArt } from "@/lib/art/useArt";
import { cn } from "@/lib/cn";
import type { CommunityHalf, PrayDoor } from "@/lib/community/halves";
import { TILE_PREVIEWS } from "@/lib/discover/tilePreviews.generated";

/** Community's own picture: Pentecost, the apostles together and given the words to speak (its tile on Discover). */
export const COMMUNITY_PICTURE = "/discover/tiles/chat.webp";

/**
 * The head of Community: the page's name, the bell, and the one switch, Pray
 * together and Talk together (2.1, note 44: the one design's page name and
 * choice).
 *
 * In Pray together the Pentecost icon fades in behind the name and melts into
 * the page (app/globals.css, "Community: Pray together and Talk together"), and
 * the campaign running now sits under the switch (PrayTogether), gone when none
 * runs. Talk together is the plain head.
 *
 * The switch is not drawn in a group's thread, which is a conversation of
 * its own with its own way back out; and since 1.9 it is the door to Pray
 * together, drawn only where there is something behind it for this reader
 * (lib/community/halves.ts, prayDoor). While the app waits to hear, the
 * switch's place is kept empty, so the page under it does not move when the
 * switch comes; a switch that comes into a kept place fades in, and a place
 * kept for nothing closes (app/globals.css, "The door to Pray together").
 */
export function CommunityHead({
  half,
  onChoose,
  door,
  arrives = false,
  bell,
  idBase,
}: {
  half: CommunityHalf;
  onChoose: (next: CommunityHalf) => void;
  /** The door to Pray together; "none" in a group's thread. */
  door: PrayDoor;
  /** The switch comes into a place that was kept for it. */
  arrives?: boolean;
  /** The bell, for a reader with an account (CommunityBell). */
  bell: ReactNode;
  idBase: string;
}) {
  const { t } = useTranslate();
  const onPicture = half === "pray" && (door === "open" || door === "waiting");
  // Silver Night: the place's own picture in the head's place (2.0, lib/art/art.ts); no old preview under it.
  const artOn = useArt();
  const preview = artOn ? undefined : TILE_PREVIEWS[COMMUNITY_PICTURE]?.src;

  return (
    <div className={cn("community-head relative", onPicture && "community-on-picture")}>
      {onPicture ? (
        <div aria-hidden data-community-picture="" className="community-head-picture pointer-events-none absolute inset-x-0 top-0 mx-auto h-[300px] max-w-[760px] overflow-hidden">
          {/* Its tiny preview, blurred, at once: the head is never an empty
              box while the picture comes (Discover's tiles do the same). */}
          {preview ? (
            <span className="absolute inset-0 scale-110 bg-cover bg-center blur-md" style={{ backgroundImage: `url(${preview})` }} />
          ) : null}
          {/* The head's entrance moves the frame; the picture in it waits
              unseen until it is whole and decoded, then fades in over the
              preview, never a band at a time (build 85, note 52). */}
          <span className="community-head-img absolute inset-0">
            <ArrivingImage
              src={artOn ? ART.chat.webp : COMMUNITY_PICTURE}
              width={507}
              height={396}
              decoding="async"
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover object-[50%_34%]"
            />
          </span>
          <span className="community-head-shade absolute inset-0" />
        </div>
      ) : null}

      <header className="relative mx-auto w-full max-w-[720px] px-5 pt-5 md:pt-10 lg:max-w-[1060px]">
        <div className="flex min-h-[44px] items-center justify-between gap-3">
          <h1 className="community-head-title text-title text-ink">{t("community.title")}</h1>
          {bell}
        </div>
        {door === "open" ? (
          // On a computer as wide as the posts under it: the reader's own card and the room before it are left clear.
          <div className={cn("mt-3 lg:me-[calc(300px+var(--spacing)*10)]", arrives && "community-door-arrives")}>
            <PrayTalkSwitch half={half} onChoose={onChoose} idBase={idBase} />
          </div>
        ) : door === "none" ? null : (
          // The switch's place, and nothing in it: the same two measures the
          // switch and its wrapper wear (mt-3 above, 44px), so the two are one
          // size whatever the reader's text size makes of a rem.
          <div aria-hidden data-door-place={door} className="community-door-place mt-3 h-[44px]" />
        )}
      </header>
    </div>
  );
}
