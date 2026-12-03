import constantinople from "@/data/maps/constantinople.json";

/**
 * The cities' own grounds for the Step by step journey on an event's page
 * (2.0, the website first; lib/history/journey.ts): each city's shore, in the
 * history map's units from its own corner, fetched once by the stage
 * (components/history/EventJourney.tsx) and never handed over as a prop, as
 * app/history-land.json says why. Constantinople's is NASA's SRTM survey, in
 * the public domain (scripts/maps/build_constantinople.py).
 *
 * The website's alone until 2.1: the apps' export leaves it out
 * (scripts/native-build.mjs, STASH_PATHS), as it leaves out the journey.
 */
export const dynamic = "force-static";

export function GET() {
  return Response.json(
    { constantinople: { size: constantinople.size, land: constantinople.land } },
    { headers: { "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" } },
  );
}
