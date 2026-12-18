import { notFound } from "next/navigation";

import { EmailPreview } from "@/components/admin/email/EmailPreview";
import { getAdminUser } from "@/lib/admin/access";

// The Email page redrawn, openable on a dev machine on made-up figures: the drawing he says yes or no to (his word,
// 2026-12-18, through the overseer: "The admin's Email page is ugly: redesign it, drawn for his yes first"). The
// posture of the other admin previews: always fresh, never indexed, a 404 to anyone but an admin in production, and
// it sends and reads nothing (components/admin/email/EmailPreview.tsx answers the page's reads in the browser).
// scripts/native-build.mjs stashes the whole app/admin tree.

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Email preview",
  robots: { index: false, follow: false },
};

export default async function EmailPreviewPage() {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  return <EmailPreview />;
}
