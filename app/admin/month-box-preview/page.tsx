import { notFound } from "next/navigation";

import { MonthBoxPreview } from "@/components/admin/eikonBox/MonthBoxPreview";
import { getAdminUser } from "@/lib/admin/access";

// The EIKON Box's month's box and each person's, on sample members (docs/plans/shop/eikon-box-packing.md), openable on a dev machine: the drawing he
// says yes or no to. The posture of the other admin previews: always fresh,
// never indexed, a 404 to anyone but an admin in production, and it sends and stores nothing.
// scripts/native-build.mjs stashes the whole app/admin tree.

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Month box preview",
  robots: { index: false, follow: false },
};

export default async function MonthBoxPreviewPage() {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  return <MonthBoxPreview />;
}
