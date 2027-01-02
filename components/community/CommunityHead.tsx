"use client";

import type { ReactNode } from "react";

import { PrayTalkSwitch } from "@/components/community/PrayTalkSwitch";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import type { CommunityHalf, PrayDoor } from "@/lib/community/halves";

/**
 * The head of Community: the page's name, the bell, and the one switch, Pray
 * together and Talk together (2.1, notes 44 and 46: the one design's page name
 * and choice). The same over both: the picture that stood behind the name in
 * Pray together went, since an icon stands whole now and no word lies on it
 * (components/community/pray/NineHead.tsx).
 *
 * The switch is not drawn in a group's thread, which is a conversation of
 * its own with its own way back out; and since 1.9 it is the door to Pray
 * together, drawn only where there is something behind it for this reader
 * (lib/community/halves.ts, prayDoor). On a phone it has a line of its own.
 * While the app waits to hear, its place there is kept empty, so the page under
 * it does not move when the switch comes; a switch that comes into a kept place
 * fades in, and a place kept for nothing closes (app/globals.css, "The door to
 * Pray together"). From a tablet up it stands in the name's own line, which is
 * as high without it, so nothing has to be kept and nothing moves (until 2.1
 * the whole page dropped 56px there when the answer was late).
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
  return (
    <header className="mx-auto grid w-full max-w-[720px] grid-cols-[minmax(0,1fr)_auto] items-center px-5 pt-5 md:grid-cols-[minmax(0,1fr)_minmax(0,380px)_auto] md:pt-10 lg:max-w-[1060px]">
      <h1 className="flex min-h-[44px] min-w-0 items-center text-title text-ink">{t("community.title")}</h1>
      {bell ? <div className="ms-3 md:col-start-3 md:row-start-1">{bell}</div> : null}
      {door === "open" ? (
        <div className={cn("col-span-2 mt-3 md:col-span-1 md:col-start-2 md:row-start-1 md:mt-0", arrives && "community-door-arrives")}>
          <PrayTalkSwitch half={half} onChoose={onChoose} idBase={idBase} />
        </div>
      ) : door === "none" ? null : (
        // The switch's place, and nothing in it: the same two measures the
        // switch and its wrapper wear (mt-3 above, 44px), so the two are one
        // size whatever the reader's text size makes of a rem.
        <div aria-hidden data-door-place={door} className="community-door-place col-span-2 mt-3 h-[44px] md:hidden" />
      )}
    </header>
  );
}
