import { strongsHebrewFile } from "@/lib/bible/chapterExtras";

/**
 * Strong's Hebrew dictionary, whole, as one file: /bible-data/strongs-hebrew.json (2.1). Fetched the
 * first time a reader taps a Hebrew word and kept for every chapter after (lib/bible/chapterData.ts),
 * as the Greek's /bible-data/strongs.json is. The words' numbers come with each chapter's Hebrew.
 */
export const dynamic = "force-static";

export async function GET() {
  return Response.json(strongsHebrewFile(), {
    headers: { "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" },
  });
}
