"use client";

// What is said of a thing in the users' Vault (N86): its name, one line of what it is, and when it came. Most of it the app
// says already, in the same words: a badge's on a profile, a look's in Settings, a plan's on its page.

import { useCallback } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { recordDate } from "@/lib/profile/dates";
import { READING_THEMES } from "@/lib/reader/readingModes";
import type { Thing } from "@/lib/usersVault/things";
import { WALKS } from "@/lib/usersVault/walks";

import type { UsersVault } from "./useUsersVault";

export type ThingWords = {
  name: string;
  line: string | null;
  when: string | null;
  /** The name is the library's own English, whatever language the reader has. */
  english: boolean;
};

export function useThingWords(rows: UsersVault["rows"]): (thing: Thing) => ThingWords {
  const { t, locale } = useTranslate();
  return useCallback(
    (thing) => {
      const month = thing.day ? recordDate(thing.day, locale, { month: "long", year: "numeric" }) : null;
      const since = month ? t("profile.badgeSince", { date: month }) : null;
      const read = month ? t("vaultNew.readIn", { date: month }) : t("vaultNew.read");
      switch (thing.kind) {
        case "badge":
          return { name: t(`profile.badge.${thing.badge}`), line: t(`profile.badgeAbout.${thing.badge}`), when: thing.ahead ? t("profile.badgeToEarn") : since, english: false };
        case "book": {
          const row = rows[thing.book];
          return { name: row?.title ?? "", line: row?.saint ?? null, when: read, english: true };
        }
        case "plan":
          return { name: t(`plans.${thing.plan}.name`), line: t(`plans.${thing.plan}.body`), when: read, english: false };
        case "walk":
          return { name: WALKS.find((w) => w.walk === thing.walk)?.title ?? "", line: t("walk.walkedInFull"), when: thing.day ? t("walk.walkedOn", { date: recordDate(thing.day, locale, { day: "numeric", month: "long", year: "numeric" }) }) : null, english: true };
        case "look": {
          const mode = READING_THEMES.find((m) => m.id === thing.look);
          return {
            name: mode?.labelKey ? t(mode.labelKey) : (mode?.label ?? ""),
            line: thing.ahead ? t(thing.look === "councils" ? "earn.councilsLine" : "earn.cappadocianLine") : mode?.blurbKey ? t(mode.blurbKey) : null,
            when: thing.ahead ? t("profile.badgeToEarn") : since,
            english: false,
          };
        }
      }
    },
    [t, locale, rows],
  );
}
