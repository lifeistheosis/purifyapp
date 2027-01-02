import { GATHERED, menOf } from "@/lib/history/lines";
import { LINES_OPEN } from "@/lib/history/linesOpen";
import { manView } from "@/lib/history/lineViews";
import type { MenFile } from "@/lib/history/man";

/**
 * One Church's men who have no page among the saints, as a file: /history-data/constantinople.json. The apps carry one page
 * for all of them and read each man from here (components/history/line/ManFromQuery.tsx), so it opens with no network. Written
 * at build time and never under app/api, which the export leaves out (scripts/native-build.mjs).
 */
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => (LINES_OPEN ? GATHERED.map((church) => ({ file: `${church}.json` })) : []);

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const see = GATHERED.find((c) => `${c}.json` === file);
  if (!see) return new Response("Not found", { status: 404 });
  const views = menOf(see).map(manView);
  const { door, sources } = views[0];
  const list = views.reduce((least, v) => (v.sources.length < least.length ? v.sources : least), sources);
  const men: MenFile["men"] = {};
  for (const view of views) {
    const { sources: his, ...man } = { ...view, door: undefined };
    men[man.id] = { ...man, ...(his.length > list.length ? { sources: his } : {}) };
  }
  return Response.json({ door, sources: list, men } satisfies MenFile, {
    headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" },
  });
}
