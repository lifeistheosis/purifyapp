import { chapterInterlinear, chapterOfFile, interlinearFiles } from "@/lib/bible/chapterExtras";
import { packColumns } from "@/lib/bible/interlinearColumns";
import { packInterlinear } from "@/lib/bible/interlinearPack";
import { loadChapter } from "@/lib/bible/load";
import { IS_STATIC_EXPORT } from "@/lib/platform/buildTarget";

/**
 * The Greek beside one chapter, as a file: /bible-data/interlinear/john/1.json.
 *
 * Its words are packed (1.9, lib/bible/interlinearPack.ts) and unpacked as
 * they are read, so the reader sees the objects it always did.
 *
 * `force-static` and generateStaticParams make each one a FILE, written at
 * build time, so it ships inside the apps and is read with no network, the
 * way app/search-corpus.json is. The reader fetches it only when the Greek is
 * switched on (lib/bible/chapterData.ts). Why it is not a prop of the chapter
 * page any more is in lib/bible/chapterExtras.ts.
 *
 * Deliberately NOT under app/api: scripts/native-build.mjs stashes that whole
 * tree out of the export.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return interlinearFiles();
}

export async function GET(_req: Request, { params }: { params: Promise<{ book: string; file: string }> }) {
  const { book, file } = await params;
  const chapter = chapterOfFile(file);
  const data = chapter === null ? null : await chapterInterlinear(book, chapter);
  if (!data) return new Response("Not found", { status: 404 });
  // The apps' own files leave out the words the app has beside them (lib/bible/interlinearColumns.ts). The website's stay
  // as they were: a page open since before a deploy reads them with the code it came with.
  if (IS_STATIC_EXPORT) {
    const words = new Map(((await loadChapter(book, chapter!))?.verses ?? []).map((v) => [v.n, v.text]));
    return Response.json(packColumns(data, (n) => words.get(n)));
  }
  // Packed: each word a short array, not an object (lib/bible/interlinearPack.ts).
  return Response.json(packInterlinear(data), { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } });
}
