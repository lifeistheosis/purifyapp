import { notFound } from "next/navigation";

import { TypesPreview } from "@/components/admin/shop/TypesPreview";
import { getAdminUser } from "@/lib/admin/access";

// A product's Types in the admin's editor on made-up data, openable on a dev machine: the drawing he says yes or no
// to (the shop's variants, docs/plans/v2.1/shop-variants.md). The posture of the other admin previews: always fresh,
// never indexed, a 404 to anyone but an admin in production, and it sends and stores nothing.
// scripts/native-build.mjs stashes the whole app/admin tree.

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Types preview",
  robots: { index: false, follow: false },
};

export default async function TypesPreviewPage() {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  return <TypesPreview />;
}
