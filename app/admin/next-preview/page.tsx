import { notFound } from "next/navigation";

import { NextAdmin } from "@/components/admin/next/NextAdmin";
import board from "@/data/work/board.json";
import { getAdminUser } from "@/lib/admin/access";
import type { Board } from "@/lib/work/board";

// The admin redrawn, section by section, for his yes (his word, 2026-12-23; docs/plans/v2.1/admin-next/README.md):
// the real board, and the shop's public pieces with made-up costs and sales. Same posture as
// app/admin/strategy-preview: always fresh, never indexed, a 404 for anyone but an admin in production, and
// stashed out of the native export with the rest of app/admin.
export const dynamic = "force-dynamic";
export const metadata = {
  title: "The admin, redrawn",
  robots: { index: false, follow: false },
};

export default async function NextAdminPreviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  const q = await searchParams;
  return <NextAdmin board={board as Board} theme={q.theme === "light" ? "light" : "dark"} start={q.page === "pipeline" ? "pipeline" : "shop"} />;
}
