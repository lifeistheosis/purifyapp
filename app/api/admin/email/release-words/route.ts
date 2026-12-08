import { NextResponse } from "next/server";

import { getAdminUser } from "@/lib/admin/access";
import { RELEASE_WORDS_KEY, ReleaseWordsSchema, readReleaseWords, wordsOf, wordsViolations } from "@/lib/email/releaseWords";
import { explainViolations } from "@/lib/push/doctrine";
import { rateLimited } from "@/lib/security/ratelimit";
import { createAdminClient } from "@/lib/supabase/admin";
import { RELEASE_EMAIL } from "@/lib/whatsNew/releaseEmail";

/**
 * The release email's words, from the admin's Email page (lib/email/releaseWords.ts;
 * his word, 2026-12-08: "make it changeable, I guess, if needed"). Admins only.
 *
 *   GET     the code's words and his saved ones, for the editor
 *   POST    save his words for this release (the letter's shape stays the code's)
 *   DELETE  back to the code's words
 *
 * Website only: the admin tree never ships in the apps.
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const words = await readReleaseWords(createAdminClient());
  return NextResponse.json({
    base: wordsOf(RELEASE_EMAIL),
    words: words && words.version === RELEASE_EMAIL.version ? words : null,
  });
}

export async function POST(req: Request) {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (await rateLimited(`release-words:${adminUser.id}`, 300, 30)) {
    return NextResponse.json({ error: "Too many saves just now." }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const parsed = ReleaseWordsSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Each line needs words, and none may be too long." }, { status: 400 });
  const words = parsed.data;
  if (words.version !== RELEASE_EMAIL.version) {
    return NextResponse.json({ error: `These words are for ${words.version}; the release email is ${RELEASE_EMAIL.version}'s.` }, { status: 409 });
  }
  if (words.points.length !== RELEASE_EMAIL.points.length) {
    return NextResponse.json({ error: "The letter has a fixed number of points; change their words, not how many there are." }, { status: 400 });
  }
  const bad = wordsViolations(words);
  if (bad.length) return NextResponse.json({ error: `These words would not pass the email rules. ${explainViolations(bad)}` }, { status: 422 });
  const { error } = await createAdminClient()
    .from("site_settings")
    .upsert(
      { key: RELEASE_WORDS_KEY, value: words, updated_at: new Date().toISOString(), updated_by_email: adminUser.email ?? null },
      { onConflict: "key" },
    );
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const adminUser = await getAdminUser();
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const { error } = await createAdminClient().from("site_settings").delete().eq("key", RELEASE_WORDS_KEY);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
