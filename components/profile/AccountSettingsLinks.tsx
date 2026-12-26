"use client";

// Desktop settings-list for the signed-in account dashboard.
//
// Surfaces the same quick links the mobile "You" surface carries in its
// SettingsList (Diptychs, Notifications, Privacy, Support, What's new,
// About, Sign out), so the desktop dashboard reads as the same family.
// "Account & security" is omitted here because the dashboard this renders
// on *is* that destination; Security / Data / Sessions live in the tab bar.

import { SettingsList, type SettingsItem } from "@/components/mobile/SettingsList";
import { SettingsGlyph as Glyph } from "@/components/mobile/SettingsGlyph";
import { eikonBoxEnabled } from "@/lib/eikonBox/flags";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { usePremiumTier } from "@/lib/entitlements/usePremiumTier";

export function AccountSettingsLinks() {
  const { t } = useTranslate();
  const tier = usePremiumTier();

  // In his order (2026-11-29): "What's New, Premium, Settings, Privacy, About,
  // Support, Sign Out". Your rule went, its names now said on Prayers' own door
  // to it (components/prayers/NamesYouCarry.tsx), and Prayer campaigns, which
  // Pray together and the reader's profile carry; Export your library stands in
  // Settings. On the phone's You (components/mobile/YouMobile.tsx) the same two
  // went, with 2.0's batch.
  const items: SettingsItem[] = [
    {
      label: t("nav.whatsNew"),
      href: "/whats-new",
      hint: t("whatsnew.releaseNotes"),
      icon: <Glyph kind="bolt" />,
    },
    {
      label: "Purify Plus",
      href: "/pricing",
      hint: t("support.wayPlus.body"),
      icon: <Glyph kind="quill" />,
    },
    // Mirrors the mobile "You" list: the Pro perk sits directly under the
    // tier it belongs to, and is hidden entirely for everyone else.
    ...(eikonBoxEnabled() && tier === "pro"
      ? [
          {
            label: t("ui.claimYourEikonBox"),
            href: "/account/eikon-box",
            hint: t("ui.thisMonthsBoxAndWhere"),
            icon: <Glyph kind="box" />,
          } satisfies SettingsItem,
        ]
      : []),
    {
      label: t("settings.title"),
      href: "/settings",
      hint: t("ui.readingTheCalendarLanguage"),
      icon: <Glyph kind="bolt" />,
    },
    {
      label: t("footer.privacy"),
      href: "/privacy",
      hint: t("ui.whatWeRecordAndWhat"),
      icon: <Glyph kind="lock" />,
    },
    {
      label: t("nav.about"),
      href: "/about",
      hint: t("ui.whatPurifyIsAndWhy"),
      icon: <Glyph kind="cross" />,
    },
    {
      label: t("nav.supportPurify"),
      href: "/support",
      hint: t("ui.helpKeepTheWorkGoing"),
      icon: <Glyph kind="heart" />,
    },
    {
      label: t("common.signOut"),
      href: "/signout",
      destructive: true,
      icon: <Glyph kind="signout" />,
    },
  ];

  return (
    <section className="mt-8">
      <p className="font-sans text-caption font-semibold text-paper/55 mb-4">
        {t("nav.account")}
      </p>
      <SettingsList items={items} />
    </section>
  );
}

// Inline icon set shared in spirit with YouMobile's Glyph, so the desktop
// rows carry the same left-affordance as their mobile counterparts.
