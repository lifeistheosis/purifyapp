import { randomUUID } from "node:crypto";

import { NextResponse } from "next/server";

import { logActivity } from "@/lib/admin/activityLog";
import { getAdminUser } from "@/lib/admin/access";
import { createAdminClient } from "@/lib/supabase/admin";
import { WHATS_NEW_BUCKET, WHATS_NEW_MAX_BYTES, WHATS_NEW_TYPES } from "@/lib/whatsNew/pictures";

export const dynamic = "force-dynamic";

/**
 * A before or an after for a line of a note (2.0; his word of 2026-11-29, "allow
 * us to upload before and after images"). Every admin's, the owner and each
 * moderator, as the editing in place is (his word of the same day: "able to
 * edit this screen on whats new when signed into a moderator account"). Multipart, `file`: a JPEG, PNG or WebP of 4 MB or less, kept in the
 * whats-new bucket (his SQL of 2026-11-29) under the month it came, and
 * answered with its public address, which the line then carries. Nothing is
 * written from the page itself: the service role writes here, never the reader.
 */
export async function POST(req: Request) {
  const editor = await getAdminUser();
  if (!editor) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form data." }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ error: "Choose a picture." }, { status: 400 });
  }
  const ext = WHATS_NEW_TYPES[file.type];
  if (!ext) return NextResponse.json({ error: "Use a JPEG, PNG, or WebP image." }, { status: 400 });
  if (file.size > WHATS_NEW_MAX_BYTES) return NextResponse.json({ error: "A picture must be 4 MB or less." }, { status: 400 });

  const admin = createAdminClient();
  const path = `${new Date().toISOString().slice(0, 7)}/${randomUUID()}.${ext}`;
  const { error } = await admin.storage
    .from(WHATS_NEW_BUCKET)
    .upload(path, await file.arrayBuffer(), { contentType: file.type, upsert: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const url = admin.storage.from(WHATS_NEW_BUCKET).getPublicUrl(path).data.publicUrl;
  void logActivity({
    actorEmail: editor.email ?? null,
    action: "whats_new.picture",
    entityType: "storage_object",
    entityId: `${WHATS_NEW_BUCKET}/${path}`,
    detail: { bytes: file.size, type: file.type },
  });
  return NextResponse.json({ ok: true, url });
}
