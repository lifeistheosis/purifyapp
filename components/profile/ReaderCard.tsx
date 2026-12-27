"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";

import { Medal } from "@/components/community/profile/ProfileBadges";
import { ProfileFace, ProfileTop, profileSurface, surfaceClass } from "@/components/community/profile/ProfileCard";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ProfileHero } from "@/components/profile/ProfileHero";
import { READER_PICTURE } from "@/components/profile/ReaderIdentity";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { cn } from "@/lib/cn";
import { isBadgeId } from "@/lib/profile/badges";
import { useMyCard } from "@/lib/profile/myCard";
import { readerName } from "@/lib/profile/readerName";
import { readLocalSessionUser } from "@/lib/supabase/localSession";

const EDIT = "/account/profile/edit";

/** The Pro cross draws its ring in the crimson token: on the small plates it is the ink. */
const INK = { "--color-crimson": "var(--color-paper)" } as CSSProperties;

/**
 * Who the reader is, once: their card as others see it when they tap the name, and the one way to change it.
 *
 * Profile said it twice. At its top stood the picture, the name, the patron and the badges, with an Edit that changes
 * the name and nothing else; under them "Your Community profile" drew the picture, the name and the badges again, with
 * an "Edit profile" that changes everything but the name. The card is the fuller of the two, so it stays, and the name
 * is the editor's first field.
 *
 * The picture that travels from You lands on the card's own (lib/ui/routeMotion.ts, carryIn).
 *
 * Where the website cannot say what the card holds, the name and picture the device knows stand in its place, with the
 * name still to be changed (ProfileHero). While it is being asked, on a first visit, the page holds the card's outline
 * (ReaderCardOutline).
 */
export function ReaderCard({ className }: { className?: string }) {
  const { t } = useTranslate();
  const card = useMyCard({ fresh: true });
  const [me] = useState(() => readLocalSessionUser());
  if (!card) return me ? <ProfileHero uid={me.id} initialDisplayName={readerName(me)} /> : null;

  const surface = profileSurface(card.cosmetics);
  const badges = card.badges.filter((b) => isBadgeId(b.id));
  return (
    <Link
      href={EDIT}
      data-profile-community="card"
      className={cn(
        "tap-press block overflow-hidden rounded-[20px] border",
        surfaceClass(surface),
        surface.themed ? "border-white/10" : "border-paper/10",
        className,
      )}
      style={surface.style}
    >
      <div className="relative px-4 pt-8">
        <ProfileTop cosmetics={card.cosmetics} height={190} />
        <ProfileFace profile={card} nameAs="p" picture={88} carryInto={READER_PICTURE} />
        {badges.length ? (
          <div role="list" aria-label={t("profile.badgesLabel")} className="relative -mb-3 mt-0.5 flex h-[53px] flex-wrap items-center justify-center gap-2.5 overflow-hidden py-3">
            {badges.map((b) => (
              <span key={b.id} role="listitem" className="shrink-0">
                <span role="img" aria-label={t(`profile.badge.${b.id}`)} className="you-mark grid size-[29px] place-items-center rounded-full text-paper" style={INK}>
                  <Medal id={b.id} size={29} />
                </span>
              </span>
            ))}
          </div>
        ) : null}
        <p className="relative -mx-4 mt-4 flex min-h-11 items-center justify-center gap-1.5 border-t border-paper/10 font-sans text-detail font-semibold text-paper/85">
          {t("profile.edit")}
          <ChevronLeft size={15} aria-hidden className="shrink-0 -scale-x-100 opacity-60 rtl:scale-x-100" />
        </p>
      </div>
    </Link>
  );
}
