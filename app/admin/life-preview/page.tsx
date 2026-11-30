import { notFound } from "next/navigation";

import { LifePreview } from "@/components/billing/LifePreview";
import { getAdminUser } from "@/lib/admin/access";

// Plus for life on the pricing page, on sample quotes, openable on a dev machine: the drawing he
// says yes or no to. The posture of app/admin/calendar-preview: always fresh, never indexed, a 404
// to anyone but an admin in production, reads nothing. scripts/native-build.mjs stashes app/admin.

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Plus for life preview",
  robots: { index: false, follow: false },
};

export default async function LifePreviewPage() {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  return <LifePreview />;
}
