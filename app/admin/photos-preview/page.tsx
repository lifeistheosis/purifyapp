import { notFound } from "next/navigation";

import { PhotosPreview } from "@/components/admin/shop/PhotosPreview";
import { getAdminUser } from "@/lib/admin/access";

// The product editor's photos on the shop's own pictures, openable on a dev machine: the drawing he says yes or no
// to (his word, 2026-12-15: "can you make this design better. allow me to easily paste in photos or drag in
// photos"). The posture of the other admin previews: always fresh, never indexed, a 404 to anyone but an admin in
// production, and it sends and stores nothing (components/admin/shop/PhotosPreview.tsx answers the upload and the
// cut-out in the browser). scripts/native-build.mjs stashes the whole app/admin tree.

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Photos preview",
  robots: { index: false, follow: false },
};

export default async function PhotosPreviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  const { state } = await searchParams;
  return <PhotosPreview state={typeof state === "string" ? state : null} />;
}
