import { NextResponse } from "next/server";

import ahead from "@/data/release/ahead.json";
import baseline from "@/data/release/content-baseline.json";
import roadmap from "@/data/release/roadmap.json";
import { getAdminUser } from "@/lib/admin/access";
import type { NextUpdate, RoadmapState } from "@/lib/admin/strategy";
import { DROPS } from "@/lib/drop/current";
import { ownIds } from "@/lib/release/ahead.mjs";
import { currentContentIds } from "@/lib/release/contentIds.server";
import { minimumProgress, nextVersion, type ContentIds } from "@/lib/release/updateMinimum";

// The counter for the next update on the admin's Strategy (his word, 2026-12-09: "a counter for
// the next or upcoming update"; CLAUDE.md, "A minimum for every update"): what it has added
// against the last store build, its drop day when one is set, and its parts. What stands on the
// website and is not in its build is the update's after it (data/release/ahead.json), so the count is
// the note's own. His alone, in the admin; readers never see it. Reads files only, so it answers the
// same on every load.

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getAdminUser();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const next = nextVersion(baseline.version);
  const body: NextUpdate = {
    shipped: baseline.version,
    version: next,
    day: DROPS[next]?.day ?? null,
    progress: minimumProgress(baseline.ids as ContentIds, ownIds(currentContentIds(), ahead, next)),
    items: roadmap.version === next ? roadmap.items.map((i) => ({ ...i, state: i.state as RoadmapState })) : [],
  };
  return NextResponse.json(body);
}
