"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { AlertSwitches } from "@/components/profile/AlertSwitches";
import { EmailPreferences } from "@/components/profile/EmailPreferences";
import { PushOptIn } from "@/components/profile/PushOptIn";
import { LinkRow } from "@/components/settings/LitPanel";
import { User } from "@/components/ui/icons/User";
import { useDaysAlone } from "@/lib/notifications/withoutAccount";

import { ChurchDays } from "./ChurchDays";

/**
 * Everything Purify sends a reader outside the app, each with its own switch (N55): the two prayers as windows on their
 * hours, then the Church's own days (a test build, for now), then Community, the shop and updates, then email.
 *
 * With no account, in the apps: the days alone, which the phone says by itself, and the way to the rest.
 */
export function NotificationsScreen() {
  const { t } = useTranslate();
  const alone = useDaysAlone();
  if (alone) {
    return (
      <>
        <ChurchDays alone />
        <div className="ui-group mt-8">
          <LinkRow
            href="/signin?next=/account/notifications"
            icon={<User size={20} strokeWidth={1.7} />}
            label={t("common.signIn")}
            description={t("settings.notificationsHint")}
          />
        </div>
      </>
    );
  }
  return (
    <>
      <PushOptIn />
      <ChurchDays className="mt-3" />
      <AlertSwitches className="mt-3" />
      <EmailPreferences className="mt-8" />
    </>
  );
}
