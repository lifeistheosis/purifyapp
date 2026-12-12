import { notFound } from "next/navigation";

import { getAdminUser } from "@/lib/admin/access";

import { LeavingPreview } from "./LeavingPreview";

// The one question for a member who turned Plus's renewal off, drawn for his yes
// (docs/plans/v2.1/keep-and-convert.md) by its own component on the app's own sheet.
// ?state=thanks shows the thank-you. Same posture as the admin's other previews: a 404 for
// anyone but an admin in production, and stashed out of the native export with app/admin.
export const dynamic = "force-dynamic";
export const metadata = { title: "Leaving question preview", robots: { index: false, follow: false } };

export default async function LeavingPreviewPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  const q = await searchParams;
  return <LeavingPreview thanks={q.state === "thanks"} />;
}
