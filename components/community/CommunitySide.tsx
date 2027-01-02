"use client";

import Link from "next/link";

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
      <p role="heading" aria-level={2} className="font-heading font-semibold text-title-sm leading-snug text-paper">
        {t("profile.plusNudgeTitle")}
      </p>
      <p className="mt-1.5 font-sans text-detail leading-relaxed text-paper/65">{t("profile.plusNudgeBody")}</p>
      <div className="mt-4 flex items-center gap-5 px-2" aria-hidden="true">
        {SAMPLE_FRAMES.map((d) => (
          <CommunityAvatar key={d} name={profile.name} url={profile.avatar} size={36} decoration={d} />
        ))}
      </div>
      <button type="button" onClick={() => upgrade.open("profile")} className={"tap-press ui-quiet ui-on mt-4 w-full"}>
        {t("profile.plusNudgeCta")}
      </button>
    </div>
  );
}
