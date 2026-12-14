import { notFound } from "next/navigation";

import { LivePreview } from "@/components/admin/live/LivePreview";
import { getAdminUser } from "@/lib/admin/access";

// Traffic's Live on made-up readers, openable on a dev machine: the drawing he says yes or no to (his word,
// 2026-12-13: "lets revamp this systems design"). The posture of the other admin previews: always fresh, never
// indexed, a 404 to anyone but an admin in production, and it sends and stores nothing
// (components/admin/live/LivePreview.tsx answers the stats read in the browser).
// scripts/native-build.mjs stashes the whole app/admin tree.

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Live preview",
  robots: { index: false, follow: false },
};

export default async function LivePreviewPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  // ?tab=map: the Map view, whose Now list is Live's own.
  const { tab } = await searchParams;
  return <LivePreview tab={tab === "map" ? "map" : "live"} />;
}
