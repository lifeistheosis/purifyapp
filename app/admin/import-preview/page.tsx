import { notFound } from "next/navigation";

import { ImportPreview } from "@/components/admin/shop/ImportPreview";
import { getAdminUser } from "@/lib/admin/access";

// The product import card on made-up data, openable on a dev machine: the drawing he says yes or no to
// (his word, 2026-12-12: "can we refine the product import design and system and make it more
// minimalist and easier, and more i say automatic"). The posture of the other admin previews: always
// fresh, never indexed, a 404 to anyone but an admin in production, and it sends and stores nothing
// (components/admin/shop/ImportPreview.tsx answers the reader and the save in the browser).
// scripts/native-build.mjs stashes the whole app/admin tree.

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Import preview",
  robots: { index: false, follow: false },
};

export default async function ImportPreviewPage() {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  return <ImportPreview />;
}
