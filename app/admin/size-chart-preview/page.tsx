import { notFound } from "next/navigation";

import { SizeChartPreview } from "@/components/admin/shop/SizeChartPreview";
import { getAdminUser } from "@/lib/admin/access";

// A product's size chart in Purify's style (docs/plans/shop/size-chart.md), openable on a dev machine: the drawing he
// says yes or no to. The posture of the other admin previews: always fresh,
// never indexed, a 404 to anyone but an admin in production, and it sends and stores nothing.
// scripts/native-build.mjs stashes the whole app/admin tree.

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Size chart preview",
  robots: { index: false, follow: false },
};

export default async function SizeChartPreviewPage() {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  return <SizeChartPreview />;
}
