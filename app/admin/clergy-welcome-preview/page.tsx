import { notFound } from "next/navigation";

import { getAdminUser } from "@/lib/admin/access";

import { ClergyWelcomePreview } from "./ClergyWelcomePreview";

// A priest's welcome, drawn for his yes (docs/plans/v2.1/priest-welcome/README.md) by its own component on the app's own
// sheet, for a made-up priest. Same posture as the admin's other previews: a 404 for anyone but an admin in production,
// and stashed out of the native export with app/admin.
export const dynamic = "force-dynamic";
export const metadata = { title: "A priest's welcome, preview", robots: { index: false, follow: false } };

export default async function ClergyWelcomePreviewPage() {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  return <ClergyWelcomePreview />;
}
