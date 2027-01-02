"use client";

import Link from "next/link";

import { MedalCase } from "@/components/community/profile/ProfileBadges";
import { ProfileAbout } from "@/components/community/profile/ProfileCard";
import { ProfileFoot, ProfileHead, profileSurface, surfaceClass } from "@/components/community/profile/ProfileHead";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { profileDoors } from "@/lib/profile/doors";
import type { PublicProfile } from "@/lib/profile/publicProfile";

/**
 * A profile on its own page (app/(app)/u/[handle]): the same piece as in Community (ProfileHead.tsx, ProfileCard.tsx),
 * standing alone, with the way into Community at its head. The page reads no posts; Community has them.
 */
export function SharedProfile({ profile }: { profile: PublicProfile }) {
  const { t } = useTranslate();
  const surface = profileSurface(profile.cosmetics);
  const parts = profileDoors(profile, { posts: false });
  return (
    <div className="mx-auto w-full max-w-[560px]">
      <div data-lies="" className={cn("overflow-hidden rounded-[22px]", surfaceClass(surface))} style={surface.style}>
        <ProfileHead
          profile={profile}
          celebrating={Boolean(profile.nameDay)}
          actions={
            <Link href={`/community#@${profile.handle}`} className="ui-quiet ui-on">
              {t("profile.openInCommunity")}
            </Link>
          }
        />
        <div className="pf-body">
          {parts.includes("about") ? <ProfileAbout profile={profile} /> : null}
          {parts.includes("badges") ? (
            <section className="pf-part" aria-labelledby="profile-badges">
              <h3 id="profile-badges" className="ui-heading">{t("profile.tabBadges")}</h3>
              <MedalCase badges={profile.badges} />
            </section>
          ) : null}
        </div>
        <ProfileFoot cosmetics={profile.cosmetics} />
      </div>
    </div>
  );
}
