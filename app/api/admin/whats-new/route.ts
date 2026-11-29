import { NextResponse } from "next/server";

import { getOwnerUser } from "@/lib/owner/access";
import { createAdminClient } from "@/lib/supabase/admin";
import { normaliseItems } from "@/lib/whatsNew/updateHierarchy";

export const dynamic = "force-dynamic";

/**
 * The published notes as the table holds them, for his editing in place on
 * /whats-new (2.0; his word of 2026-11-29, "if a moderator is signed in ensure
 * im able to easy click and edit anything on the what-new page", and his call:
 * him alone). The owner only: anyone else, a moderator too, is answered 403,
 * and the page then draws no Edit at all. His saves go through the admin tab's
 * own route (/api/admin/patch-notes/actions, note-upsert), so the two cannot
 * disagree about a note.
 */
export async function GET() {
  const owner = await getOwnerUser();
  if (!owner) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const supa = createAdminClient();
  const { data, error } = await supa.from("patch_notes").select("*").eq("status", "published");
  // A note can only be edited in the table: with the table unreachable the page shows the file, and no Edit.
  if (error) return NextResponse.json({ owner: true, notes: [], error: error.message });

  const notes = ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    id: String(r.id),
    version: String(r.version ?? ""),
    name: typeof r.name === "string" ? r.name : "",
    kind: typeof r.kind === "string" ? r.kind : "",
    date: typeof r.date === "string" ? r.date.slice(0, 10) : "",
    title: typeof r.title === "string" ? r.title : "",
    blurb: typeof r.blurb === "string" ? r.blurb : "",
    items: normaliseItems(r.items),
  }));
  return NextResponse.json({ owner: true, notes });
}
