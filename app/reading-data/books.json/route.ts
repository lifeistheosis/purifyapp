import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";
import { shelfFile } from "@/lib/reading/shelf";

/**
 * The shelf Your books draws its rows from (2.0, lib/reading/yourBooks.ts): every book of the Fathers
 * with its title, cover and saint, fetched once by the page (components/reading/YourBooks.tsx) and never
 * handed over as a prop, so the page carries none of it (AGENTS.md, "A page carries what it shows").
 * Static, and in the apps' export, where the page fetches it from the app itself.
 */
export const dynamic = "force-static";

export function GET() {
  return Response.json(shelfFile(IS_STATIC_EXPORT), {
    headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" },
  });
}
