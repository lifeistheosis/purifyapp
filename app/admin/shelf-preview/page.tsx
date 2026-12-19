import { notFound } from "next/navigation";

import { ShelfPreview } from "@/components/admin/shop/ShelfPreview";
import { getAdminUser } from "@/lib/admin/access";

// The Catalogue's shelf on the shop's live pieces, sample costs (docs/plans/shop/shelf-photos.md), openable on a dev
// machine: the drawing he says yes or no to. The posture of the other admin previews: always fresh, never indexed, a
// 404 to anyone but an admin in production, and it sends and stores nothing. scripts/native-build.mjs stashes the
// whole app/admin tree.

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Shelf preview",
  robots: { index: false, follow: false },
};

export default async function ShelfPreviewPage() {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  return <ShelfPreview />;
}
