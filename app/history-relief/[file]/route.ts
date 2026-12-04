import fs from "node:fs";
import path from "node:path";

/**
 * The cities' reliefs for the Plus look of the Step by step journey (2.0, the
 * website first; docs/plans/v2.0/history-journey.md): a city's land in its own
 * colours, shaded, and its sea's depth, as two pictures on the ground's own box
 * (/history-relief/constantinople-relief-land.webp and -sea.webp). Made from
 * NASA's SRTM and NOAA's ETOPO 2022, both in the public domain, by
 * scripts/maps/build_constantinople_relief.py, which says how. The stage
 * (components/history/EventJourney.tsx) asks for them only for a reader with
 * Plus, and lays them under the ground's own shore.
 *
 * The website's alone until 2.1: the apps' export leaves it out
 * (scripts/native-build.mjs, STASH_PATHS), as it leaves out the journey.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

const RELIEF_FILES = ["constantinople-relief-land.webp", "constantinople-relief-sea.webp"] as const;

export function generateStaticParams() {
  return RELIEF_FILES.map((file) => ({ file }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  if (!(RELIEF_FILES as readonly string[]).includes(file)) return new Response("Not found", { status: 404 });
  const body = fs.readFileSync(path.join(process.cwd(), "data", "maps", file));
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
