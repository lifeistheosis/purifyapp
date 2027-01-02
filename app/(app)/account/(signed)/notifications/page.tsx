import { NotificationsScreen } from "@/components/notifications/NotificationsScreen";

export const metadata = { title: "Notifications" };

/**
 * Everything Purify sends a reader outside the app, each with its own switch
 * (N55). Settings' row "Notifications" leads here.
 *
 * Server shell only: its parts read and write on the device at runtime, so
 * the page ships into the apps' export like its neighbours.
 */
export default function NotificationsPage() {
  return (
    <div className="ui-narrow">
      <NotificationsScreen />
    </div>
  );
}
