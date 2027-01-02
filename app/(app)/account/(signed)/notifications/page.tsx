import { ChurchDays } from "@/components/notifications/ChurchDays";
import { AlertSwitches } from "@/components/profile/AlertSwitches";
import { EmailPreferences } from "@/components/profile/EmailPreferences";
import { PushOptIn } from "@/components/profile/PushOptIn";

export const metadata = { title: "Notifications" };

/**
 * Everything Purify sends a reader outside the app, each with its own switch
 * (N55): the two prayers as windows on their hours, then the Church's own
 * days (a test build, for now), then Community, the shop and updates, then
 * email. Settings' row "Notifications" leads here.
 *
 * Server shell only: they read and write on the device at runtime, so
 * the page ships into the apps' export like its neighbours.
 */
export default function NotificationsPage() {
  return (
    <div className="ui-narrow">
      <PushOptIn />
      <ChurchDays className="mt-3" />
      <AlertSwitches className="mt-3" />
      <EmailPreferences className="mt-8" />
    </div>
  );
}
