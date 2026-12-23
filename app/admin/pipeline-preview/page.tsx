import { notFound } from "next/navigation";

import { PipelinePreview } from "@/components/admin/pipeline/PipelinePreview";
import board from "@/data/work/board.json";
import { getAdminUser } from "@/lib/admin/access";
import type { Board } from "@/lib/work/board";

// The pipeline's first version, for his yes (his word, 2026-12-23; docs/plans/v2.1/pipeline/README.md): the
// real board, in the admin as it would be organised. Same posture as app/admin/strategy-preview: always
// fresh, never indexed, a 404 for anyone but an admin in production, and stashed out of the native export
// with the rest of app/admin.
export const dynamic = "force-dynamic";
export const metadata = {
  title: "Pipeline preview",
  robots: { index: false, follow: false },
};

export default async function PipelinePreviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  const q = await searchParams;
  return <PipelinePreview board={board as Board} theme={q.theme === "light" ? "light" : "dark"} />;
}
