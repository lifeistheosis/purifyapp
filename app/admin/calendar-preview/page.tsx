import { notFound } from "next/navigation";

import { CalendarPreview } from "@/components/admin/calendar/CalendarPreview";
import { getAdminUser } from "@/lib/admin/access";

// The clean calendar on sample days, openable on a dev machine: the drawing he says yes or no to.
// The posture of app/admin/costs-preview: always fresh, never indexed, a 404 to anyone but an admin
// in production, reads nothing. scripts/native-build.mjs stashes the whole app/admin tree.

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Calendar preview",
  robots: { index: false, follow: false },
};

export default async function CalendarPreviewPage() {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  return <CalendarPreview />;
}
