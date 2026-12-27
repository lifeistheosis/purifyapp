import { notFound } from "next/navigation";

import { NextAdmin } from "@/components/admin/next/NextAdmin";
import ahead from "@/data/release/ahead.json";
import baseline from "@/data/release/content-baseline.json";
import board from "@/data/work/board.json";
import { getAdminUser } from "@/lib/admin/access";
import { ownIds } from "@/lib/release/ahead.mjs";
import { currentContentIds } from "@/lib/release/contentIds.server";
import { minimumProgress, nextVersion, type ContentIds } from "@/lib/release/updateMinimum";
import type { Board } from "@/lib/work/board";

// The admin redrawn, section by section, for his yes (his word, 2026-12-23; docs/plans/v2.1/admin-next/README.md):
// the real board, what the next update really holds, the shop's public pieces, and made-up figures for the rest. Same posture as
// app/admin/strategy-preview: always fresh, never indexed, a 404 for anyone but an admin in production, and
// stashed out of the native export with the rest of app/admin.
export const dynamic = "force-dynamic";
export const metadata = {
  title: "The admin, redrawn",
  robots: { index: false, follow: false },
};

const PAGES = ["home", "messages", "readers", "community", "shop", "money", "pipeline", "releases", "services", "traffic", "email", "strategy"] as const;

export default async function NextAdminPreviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  const q = await searchParams;
  const page = PAGES.find((p) => p === q.page) ?? "home";
  const version = nextVersion(baseline.version);
  const next = { version, progress: minimumProgress(baseline.ids as ContentIds, ownIds(currentContentIds(), ahead, version)) };
  return <NextAdmin board={board as Board} next={next} theme={q.theme === "light" ? "light" : "dark"} start={page} />;
}
