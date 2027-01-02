"use client";

import Link from "next/link";
import { useState } from "react";

import { Medal } from "@/components/community/profile/ProfileBadges";
import { ProfileFoot, ProfileHead, profileSurface, surfaceClass } from "@/components/community/profile/ProfileHead";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ProfileHero } from "@/components/profile/ProfileHero";
import { READER_PICTURE } from "@/components/profile/ReaderIdentity";
import { cn } from "@/lib/cn";
import { isBadgeId } from "@/lib/profile/badges";
import { useMyCard } from "@/lib/profile/myCard";
import { readerName } from "@/lib/profile/readerName";
import { readLocalSessionUser } from "@/lib/supabase/localSession";

const EDIT = "/account/profile/edit";

/**
 * Who the reader is, once: their profile's own head, as others see it when they tap the name, and the one way to change
 * it, where Follow stands for anyone else (N41). A tap anywhere on it opens the editor: the button's own ground is
 * the whole of it.
 *
 * On a phone it is the page's first part and lies to both of its edges, under the bar (`whole`): the band is as wide as
 * the screen, and a theme's own hem closes it before the page goes on. In the column beside a computer's page it is a card.
 *
 * The picture that travels from You lands on the card's own (lib/ui/routeMotion.ts, carryIn).
 *
 * Where the website cannot say what the card holds, the name and picture the device knows stand in its place, with the
 * name still to be changed (ProfileHero). While it is being asked, on a first visit, the page holds the card's outline
 * (ReaderCardOutline).
 */
export function ReaderCard({ whole = false, className }: { whole?: boolean; className?: string }) {
  const { t } = useTranslate();
  const card = useMyCard({ fresh: true });
  const [me] = useState(() => readLocalSessionUser());
  if (!card) return me ? <ProfileHero uid={me.id} initialDisplayName={readerName(me)} /> : null;

  const surface = profileSurface(card.cosmetics);
  const badges = card.badges.filter((b) => isBadgeId(b.id));
  return (
    <div
      data-profile-community="card"
      data-lies={whole ? undefined : ""}
      className={cn("relative overflow-hidden", whole ? "pf-whole" : "rounded-[22px]", surfaceClass(surface), className)}
      style={surface.style}
    >
      <ProfileHead
        profile={card}
        size={whole ? "full" : "card"}
        nameAs="p"
        carryInto={READER_PICTURE}
        actions={
          <Link href={EDIT} className="ui-quiet ui-on after:absolute after:inset-0 after:z-10">
            {t("profile.edit")}
          </Link>
        }
      />
      {badges.length ? (
        <div role="list" aria-label={t("profile.badgesLabel")} className="mt-4 flex flex-wrap gap-2 px-[var(--side)]">
          {badges.map((b) => (
            <span key={b.id} role="listitem" aria-label={t(`profile.badge.${b.id}`)} className="shrink-0">
              <Medal id={b.id} size={40} />
            </span>
          ))}
        </div>
      ) : null}
      <div className={whole && !surface.themed ? "h-2" : "h-5"} />
      <ProfileFoot cosmetics={card.cosmetics} />
    </div>
  );
}
