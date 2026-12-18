import { notFound } from "next/navigation";

import { PackingPreview } from "@/components/admin/eikonBox/PackingPreview";
import { getAdminUser } from "@/lib/admin/access";

// The EIKON Box's whole packing screen, its costs and its shopping list, on sample counts, purchases and members
// (docs/plans/shop/eikon-box-packing.md, part 5), openable on a dev machine: the drawing he says yes or no to. The
// posture of the other admin previews: always fresh, never indexed, a 404 to anyone but an admin in production, and it
// sends and stores nothing. scripts/native-build.mjs stashes the whole app/admin tree.

export const dynamic = "force-dynamic";
export const metadata = {
  title: "EIKON Box preview",
  robots: { index: false, follow: false },
};

export default async function EikonBoxPreviewPage() {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  return <PackingPreview />;
}
