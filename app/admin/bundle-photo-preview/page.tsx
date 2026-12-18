import { notFound } from "next/navigation";

import { BundlePhotoPreview } from "@/components/admin/shop/BundlePhotoPreview";
import { getAdminUser } from "@/lib/admin/access";

// A bundle's photo made from its items' photos (docs/plans/shop/bundle-photo.md), openable on a dev machine: the drawing he
// says yes or no to. The posture of the other admin previews: always fresh,
// never indexed, a 404 to anyone but an admin in production, and it sends and stores nothing.
// scripts/native-build.mjs stashes the whole app/admin tree.

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Bundle photo preview",
  robots: { index: false, follow: false },
};

export default async function BundlePhotoPreviewPage() {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  return <BundlePhotoPreview />;
}
