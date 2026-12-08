import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { DoctrineViolation } from "@/lib/push/doctrine";
import type { ReleaseEmail } from "@/lib/whatsNew/releaseEmail";

import { checkEmailCopy } from "./doctrine";

/**
 * The release email's words, changeable from the admin's Email page (his word,
 * 2026-12-08: "revamp the specific release email so it just shows image rather
 * than like text ... And I guess make it changeable, I guess, if needed").
 *
 * The letter's shape stays the code's (lib/whatsNew/releaseEmail.ts: its
 * picture, its points in their order, each point's screen); what he may change
 * is its words: the line before the points, each point's name and text, and
 * the line after them. Saved as one row of site_settings (the admin's named
 * settings, written with the service role), laid over the code's words point
 * by point when the email is drafted (lib/email/campaignDrafts.ts), so the
 * email he reads, the test he sends himself and the email readers get are one.
 * A change made for one release never touches another's letter.
 *
 * Words that break the email rules (lib/email/doctrine.ts: an em dash, an
 * exclamation mark, the clock, praise) are refused when he saves them, by the
 * same check the send runs (lib/email/campaignStart.ts), so he hears it then
 * and not at the send.
 */
export const RELEASE_WORDS_KEY = "release_email_words";

const line = (max: number) => z.string().trim().min(1).max(max);

export const ReleaseWordsSchema = z.object({
  version: z.string().regex(/^\d+\.\d+(?:\.\d+)?$/),
  intro: line(300),
  closing: line(300),
  points: z.array(z.object({ name: line(80), text: line(500) })).max(10),
});
export type ReleaseWords = z.infer<typeof ReleaseWordsSchema>;

/** The words he can change, as the code has them: what the editor opens on, and what Reset goes back to. */
export function wordsOf(base: ReleaseEmail): ReleaseWords {
  return { version: base.version, intro: base.intro, closing: base.closing, points: base.points.map((p) => ({ name: p.name, text: p.text })) };
}

/** The code's letter with his words laid over it, point by point. Words saved for another release are not used. */
export function withWords(base: ReleaseEmail, words: ReleaseWords | null): ReleaseEmail {
  if (!words || words.version !== base.version) return base;
  return {
    ...base,
    intro: words.intro || base.intro,
    closing: words.closing || base.closing,
    points: base.points.map((p, i) => ({ ...p, name: words.points[i]?.name || p.name, text: words.points[i]?.text || p.text })),
  };
}

/** What the send would refuse in these words: the release email's own bar (naming what was built is allowed). */
export function wordsViolations(words: ReleaseWords): DoctrineViolation[] {
  const body = [words.intro, ...words.points.flatMap((p) => [p.name, p.text]), words.closing].join("\n");
  // The subject is the code's, not his, so it is not his to pass or fail here.
  return checkEmailCopy({ subject: "Purify", body }, { naming: true });
}

/** His saved words, or null when there are none (or the row cannot be read, when the code's words stand). */
export async function readReleaseWords(admin: SupabaseClient): Promise<ReleaseWords | null> {
  try {
    const { data, error } = await admin.from("site_settings").select("value").eq("key", RELEASE_WORDS_KEY).maybeSingle();
    if (error || !data) return null;
    const parsed = ReleaseWordsSchema.safeParse((data as { value: unknown }).value);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
