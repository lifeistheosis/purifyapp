"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import { useUpgradeModal } from "@/components/billing/UpgradeModal";
import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { ProfileHead, profileSurface, surfaceClass } from "@/components/community/profile/ProfileHead";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import type { Decoration } from "@/lib/profile/cosmetics";
import type { MyProfile } from "@/lib/profile/publicProfile";

/**
 * The column beside the feed on a wide screen: your own profile as others
 * see it, and, for a reader without Plus, what Plus adds to it.
 *
 * Desktop only. On a phone the feed is the whole screen, and your profile is
 * one tap away on your own picture in the composer.
 */

const ROOM = "(min-width: 1024px)";
const watchRoom = (told: () => void) => {
  const room = window.matchMedia(ROOM);
  room.addEventListener("change", told);
  return () => room.removeEventListener("change", told);
};

/** Whether the column has its place beside the feed (`lg`). A phone is not given cards to build that nobody sees: they were a fifth of the page. */
export function useSideColumn(): boolean {
  return useSyncExternalStore(
    watchRoom,
    () => window.matchMedia(ROOM).matches,
    () => false,
  );
}

export function MyProfileCard({ profile, onView }: { profile: MyProfile; onView: () => void }) {
  const { t } = useTranslate();
  const surface = profileSurface(profile.cosmetics);
  return (
    <div data-lies="" className={cn("overflow-hidden rounded-[22px]", surfaceClass(surface))} style={surface.style}>
      <ProfileHead profile={profile} size="small" nameAs="p" still />
      <div className="flex gap-2 p-4">
        <button type="button" onClick={onView} className="ui-quiet flex-1">
          {t("profile.view")}
        </button>
        <Link href="/account/profile/edit" className="ui-quiet ui-on flex-1">
          {t("profile.edit")}
        </Link>
      </div>
    </div>
  );
}

/** Three of the frames on the reader's own picture: the nudge shows, not tells. */
const SAMPLE_FRAMES: Decoration[] = ["halo", "laurel", "stars"];

export function PlusProfileNudge({ profile }: { profile: MyProfile }) {
  const { t } = useTranslate();
  const upgrade = useUpgradeModal();
  return (
    <div className="ui-card">
      <h2 className="ui-heading">{t("profile.plusNudgeTitle")}</h2>
      <p className="ui-line mt-1.5">{t("profile.plusNudgeBody")}</p>
      <div className="mt-4 flex items-center gap-5 px-2" aria-hidden="true">
        {SAMPLE_FRAMES.map((d) => (
          <CommunityAvatar key={d} name={profile.name} url={profile.avatar} size={36} decoration={d} />
        ))}
      </div>
      <button type="button" onClick={() => upgrade.open("profile")} className="tap-press ui-quiet ui-on mt-4 w-full">
        {t("profile.plusNudgeCta")}
      </button>
    </div>
  );
}
