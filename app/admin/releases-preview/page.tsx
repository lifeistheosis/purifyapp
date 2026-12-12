import { notFound } from "next/navigation";

import { ReleasesPreview } from "@/components/admin/releases/ReleasesPreview";
import boardJson from "@/data/changelog/board.json";
import { getAdminUser } from "@/lib/admin/access";
import { previewState, samplePlan, sampleToday, type PreviewState, type ReleasesSample } from "@/lib/admin/releasesPreview";
import { checkDrop, tally } from "@/lib/drop/check";
import { wholeNote } from "@/lib/drop/compose";
import { CURRENT_DROP } from "@/lib/drop/current";
import { liveDrop } from "@/lib/drop/live";
import { displayDateToIso } from "@/lib/whatsNew/dates";
import { ENTRIES } from "@/lib/whatsNew/entries";
import { itemText } from "@/lib/whatsNew/updateHierarchy";
import { RELEASE_EMAIL } from "@/lib/whatsNew/releaseEmail";

// Releases on made-up marks, inside the real admin shell, openable on a dev machine: the drawing he says
// yes or no to. Open it at #tab=drop. The posture of app/admin/shell-preview: always fresh, never
// indexed, a 404 to anyone but an admin in production, and it sends and stores nothing: every write to
// the site's routes is answered in the browser (lib/admin/releasesPreview.ts, held by its test). The check
// and the whole note are worked out here, on the server, so the notes stay out of the browser's scripts.
// scripts/native-build.mjs stashes the whole app/admin tree.

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Releases preview",
  robots: { index: false, follow: false },
};

/**
 * The notes as What's New held them. "out" draws 2.0 as it stood on 2026-12-12: the table's 2.0 note
 * without the apostolic line the file's note has, so the check refuses the point that quotes it.
 */
function notesAsLive(state: PreviewState): typeof ENTRIES {
  const quoted = state === "out" ? (CURRENT_DROP?.points ?? []).find((p) => p.id === "apostolic-line")?.from[0] : undefined;
  if (!quoted) return ENTRIES;
  return ENTRIES.map((e) => (e.version === quoted.version ? { ...e, items: e.items.filter((item) => itemText(item) !== quoted.has) } : e));
}

function sample(state: PreviewState): ReleasesSample | null {
  const drop = CURRENT_DROP;
  if (!drop) return null;
  const now = liveDrop(drop, samplePlan(state), [drop.version]);
  const entries = notesAsLive(state);
  const at = (day: string) => `${day}T12:00:00Z`;
  return {
    state,
    findings: checkDrop(now, { entries, email: RELEASE_EMAIL, today: sampleToday(state) }),
    counts: tally(now),
    whole: wholeNote(drop, ENTRIES),
    // Every note with its own words, as the table holds them; 2.0's name is the one he gave it in Admin.
    notes: ENTRIES.map((e, i) => ({
      id: `n${i}`,
      version: e.version,
      name: e.version === "2.0" ? "A New Chapter" : "",
      kind: e.kind ?? "",
      date: displayDateToIso(e.date) ?? e.date,
      title: "",
      blurb: e.blurb ?? "",
      items: e.items,
      status: "published",
      published_at: at(e.date),
      updated_at: at(e.date),
      updated_by_email: null,
    })),
    board: (boardJson as { week: string; date: string; eyebrow: string; headline: string; body: string[] }[]).slice(0, 3).map((b, i) => ({
      id: `b${i}`,
      ...b,
      status: "published",
      published_at: at(b.date),
      updated_at: at(b.date),
      updated_by_email: null,
    })),
  };
}

export default async function ReleasesPreviewPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const isDev = process.env.NODE_ENV === "development";
  const admin = await getAdminUser();
  if (!isDev && !admin) notFound();
  const s = sample(previewState((await searchParams).state));
  if (!s) notFound();
  return <ReleasesPreview sample={s} />;
}
