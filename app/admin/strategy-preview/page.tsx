import { notFound } from "next/navigation";

import { StrategyPreview } from "@/components/admin/strategy/StrategyPreview";
import { getAdminUser } from "@/lib/admin/access";

// The Strategy page he said yes to on 2026-12-09, drawn by its own component
// on made-up numbers (docs/plans/v2.0/admin-review.md, "15. Strategy"). ?state=loading
// shows it before its reads land. Same posture as
// app/admin/money-preview: always fresh, never indexed, a 404 for anyone but
// an admin in production, and stashed out of the native export with the rest
// of app/admin.
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Strategy preview",
  robots: { index: false, follow: false },
};

export default async function StrategyPreviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  const q = await searchParams;
  return <StrategyPreview theme={q.theme === "light" ? "light" : "dark"} state={q.state === "loading" ? "loading" : "full"} />;
}
