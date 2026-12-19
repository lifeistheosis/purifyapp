import { notFound } from "next/navigation";

import { StockPreview } from "@/components/admin/shop/StockPreview";
import { getAdminUser } from "@/lib/admin/access";

// The shop's stock on its live pieces and sample counts (docs/plans/shop/stock.md), openable on a dev machine: the
// drawing he says yes or no to. The posture of the other admin previews: always fresh, never indexed, a 404 to anyone
// but an admin in production, and it sends and stores nothing. scripts/native-build.mjs stashes the whole app/admin tree.

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Stock preview",
  robots: { index: false, follow: false },
};

export default async function StockPreviewPage() {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  return <StockPreview />;
}
