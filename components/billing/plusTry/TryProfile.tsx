"use client";

// Try profile extras (r3-07 A): the Community profile card as the profile
// editor's live card draws it (components/community/profile/ProfileEditor.tsx,
// from ProfileCard.tsx's own pieces, r3-28 A since 1.8): the banner at the
// top, the effect behind the words, the picture in its frame, the name, and
// the card in a two-colour theme. Under it, the frames, the effects and the
// themes, to try each on, in the editor's own tile (PieceTile.tsx).
//
// It is the reader's own card where there is one: a signed-in reader's
// profile is read (lib/profile/client.ts, fetchMyProfile, a read and nothing
// more) and dressed here, the way the editor lets every reader try a look on
// before Plus. Nothing is saved: the server keeps Plus's looks for
// subscribers alone (lib/profile/cosmetics.ts, visibleCosmetics), and a
// preview sends it nothing.

import { useEffect, useMemo, useState } from "react";

import type { TryProps } from "@/components/billing/PlusTry";
import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { ProfileAboutDoor, ProfileFace, ProfileTop, profileSurface, surfaceClass } from "@/components/community/profile/ProfileCard";
import { FACE, PieceTile, type Plate } from "@/components/community/profile/PieceTile";
import { ProfileEffect } from "@/components/community/profile/ProfileEffect";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { fetchMyProfile } from "@/lib/profile/client";
import { DECORATIONS, EFFECTS, SEASONAL_DECORATIONS, SEASONAL_EFFECTS, THEMES, inSeason, type Cosmetics } from "@/lib/profile/cosmetics";
import { useMyPicture } from "@/lib/profile/myPicture";
import type { MyProfile } from "@/lib/profile/publicProfile";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { holdStillAway } from "@/lib/ui/stillWhileAway";

import { TryStrip, TrySwitch, TryWindow } from "./TryKit";

type Kind = "frame" | "effect" | "theme";

const NONE: Cosmetics = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: null, effect: null };

/** The strip's tile is as wide as the editor's on a phone. */
const TILE = "w-[92px] shrink-0";

/** A plate in a theme's two colours. */
function dressed(primary: string, accent: string): Plate {
  const surface = profileSurface({ ...NONE, themePrimary: primary, themeAccent: accent });
  return { className: surfaceClass(surface), style: surface.style };
}

/** The look a preview opens in: a frame, the lamp beside the picture, and a quiet theme. */
const FIRST = { decoration: "halo", effect: "candlelight", theme: "theophany" } as const;

export default function TryProfile({ row }: TryProps) {
  const { t } = useTranslate();
  const me = useMyPicture();
  const [profile, setProfile] = useState<MyProfile | null>(null);
  const [kind, setKind] = useState<Kind>("frame");
  const [decoration, setDecoration] = useState<string | null>(FIRST.decoration);
  const [effect, setEffect] = useState<string | null>(FIRST.effect);
  const [theme, setTheme] = useState<string | null>(FIRST.theme);

  // The reader's own card, when they are signed in.
  useEffect(() => {
    if (!readLocalSessionUser()) return;
    let live = true;
    void fetchMyProfile().then((r) => {
      if (live && r.ok) setProfile(r.profile);
    });
    return () => {
      live = false;
    };
  }, []);

  const [now] = useState(() => new Date());
  const frames = useMemo(() => [...DECORATIONS, ...SEASONAL_DECORATIONS.filter((d) => inSeason(d, now))], [now]);
  const effects = useMemo(() => [...EFFECTS, ...SEASONAL_EFFECTS.filter((e) => inSeason(e, now))], [now]);
  const chosenTheme = THEMES.find((th) => th.id === theme) ?? null;

  const name = profile?.name ?? (me.state === "in" ? me.name : t("nav.you"));
  const avatar = profile?.avatar ?? (me.state === "in" ? me.picture : null);
  const cosmetics: Cosmetics = {
    ...(profile?.cosmetics ?? NONE),
    decoration,
    effect,
    themePrimary: chosenTheme?.primary ?? null,
    themeAccent: chosenTheme?.accent ?? null,
  };
  const shown = {
    name,
    handle: profile?.handle ?? "",
    avatar,
    status: profile?.status ?? null,
    badges: profile?.badges ?? [],
    cosmetics,
    clergy: profile?.clergy ?? null,
    bio: profile?.bio ?? null,
    patronSaint: profile?.patronSaint ?? null,
    favoriteVerse: profile?.favoriteVerse ?? null,
    joinedAt: profile?.joinedAt ?? null,
    parish: profile?.parish ?? null,
    links: profile?.links ?? [],
    private: false,
  };
  const surface = profileSurface(cosmetics);
  // What a tile stands on: the card as it is dressed now, small.
  const plate: Plate = { className: surfaceClass({ ...surface, island: true }), style: surface.style };

  return (
    // Everything here holds still while it is off screen (lib/ui/stillWhileAway.ts).
    <div ref={holdStillAway}>
      <TryWindow label={t(row.name)}>
        <div className="px-4 pb-16 pt-5">
          <div
            className={cn("relative overflow-hidden rounded-2xl border shadow-xl", surfaceClass(surface), surface.themed ? "border-white/10" : "border-paper/10")}
            style={surface.style}
          >
            <ProfileEffect effect={cosmetics.effect} quiet />
            <div className="relative z-10 px-4 pb-5 pt-9">
              <ProfileTop cosmetics={cosmetics} height={220} />
              <ProfileFace profile={shown} nameAs="p" compact />
              {/* What they wrote about themselves, when there is a profile to read. */}
              {profile ? (
                <div className="mt-5">
                  <ProfileAboutDoor profile={shown} />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </TryWindow>

      <TrySwitch
        label={t(row.name)}
        value={kind}
        onChange={setKind}
        options={[
          { id: "frame", label: t("profile.frame") },
          { id: "effect", label: t("profile.effect") },
          { id: "theme", label: t("profile.theme") },
        ]}
      />

      {kind === "frame" ? (
        <TryStrip label={t("profile.frame")}>
          {frames.map((d) => (
            <PieceTile
              key={d}
              as="toggle"
              on={decoration === d}
              label={t(`profile.frameName.${d}`)}
              plate={plate}
              onClick={() => setDecoration(decoration === d ? null : d)}
              className={TILE}
            >
              <CommunityAvatar name={name} url={avatar} size={FACE} decoration={d} />
            </PieceTile>
          ))}
        </TryStrip>
      ) : kind === "effect" ? (
        <TryStrip label={t("profile.effect")}>
          {effects.map((fx) => (
            <PieceTile
              key={fx}
              as="toggle"
              on={effect === fx}
              label={t(`profile.effectName.${fx}`)}
              plate={plate}
              onClick={() => setEffect(effect === fx ? null : fx)}
              className={TILE}
            >
              <ProfileEffect effect={fx} />
            </PieceTile>
          ))}
        </TryStrip>
      ) : (
        <TryStrip label={t("profile.theme")}>
          {THEMES.map((th) => (
            <PieceTile
              key={th.id}
              as="toggle"
              on={theme === th.id}
              label={t(`profile.theme.${th.id}`)}
              plate={dressed(th.primary, th.accent)}
              onClick={() => setTheme(theme === th.id ? null : th.id)}
              className={TILE}
            />
          ))}
        </TryStrip>
      )}
    </div>
  );
}
