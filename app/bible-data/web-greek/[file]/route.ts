import { webGreekFile, webGreekFiles } from "@/lib/bible/webGreekFiles";

/**
 * Where the World English Bible's verses stand in the app's Greek, a book a
 * file: /bible-data/web-greek/john.json (2.0, lib/bible/webGreek.ts).
 *
 * `force-static` and generateStaticParams make each one a FILE, written at
 * build time, so it ships inside the apps and is read with no network, as the
 * interlinear's own files are (app/bible-data/interlinear). The reader fetches
 * it only when the WEB is read with the Greek on (lib/bible/chapterData.ts).
 * Deliberately NOT under app/api, which the native build sets aside.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return webGreekFiles();
}

export async function GET(_req: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const data = await webGreekFile(file);
  if (!data) return new Response("Not found", { status: 404 });
  return Response.json(data, { headers: { "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400" } });
}
