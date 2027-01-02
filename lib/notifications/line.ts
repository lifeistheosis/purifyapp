"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";

import { clockLine } from "./clock";
import { useKeptNotifications, type KeptReminders } from "./kept";

/** When the prayers come, "Morning 7:00 AM · Evening 9:00 PM", the one that is on alone; null with neither. */
export function prayersLine(reminders: KeptReminders | undefined, t: (key: string) => string, locale: string): string | null {
  if (reminders?.kind !== "subscribed") return null;
  const said = (["morning", "evening"] as const).flatMap((which) => {
    const at = reminders.times[which];
    return at ? [`${t(`prayers.push.${which}`)} ${clockLine(at, locale)}`] : [];
  });
  return said.join(" · ") || null;
}

/**
 * What Settings' row "Notifications" says under its name. From what the page
 * last read on this device (./kept.ts), so the row asks nothing of its own;
 * before anything was read here, or with neither prayer on, what the page
 * holds.
 */
export function useNotificationsLine(): string {
  const { t, locale } = useTranslate();
  return prayersLine(useKeptNotifications()?.reminders, t, locale) ?? t("settings.notificationsHint");
}
