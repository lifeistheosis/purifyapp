"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { openPhoneSettings } from "@/lib/push/phoneSettings";

/**
 * What stands over the switches of Settings, Notifications when none of them can be turned on here: why, and the way to
 * change it. A phone asks its reader once. After a no its own settings are the only way, so the button goes there; a
 * browser lets no page open its settings, so there the line says where to look.
 */
export function Blocked({ why, native }: { why: "denied" | "unsupported"; native: boolean }) {
  const { t } = useTranslate();
  if (why === "unsupported") {
    return <p className="ui-card ui-text mb-3">{t(native ? "onboard.reminders.unsupported" : "ui.yourBrowserDoesNotSupport")}</p>;
  }
  return (
    <div className="ui-card mb-3">
      <p className="ui-text font-semibold">{t(native ? "notices.blocked" : "notices.blockedBrowser")}</p>
      <p className="ui-line mt-1">{t(native ? "notices.allow" : "notices.allowBrowser")}</p>
      {native ? (
        <button type="button" onClick={() => void openPhoneSettings()} className="ui-quiet mt-4">
          {t("notices.openSettings")}
        </button>
      ) : null}
    </div>
  );
}
