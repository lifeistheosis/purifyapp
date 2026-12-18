import { isVideoId } from "@/lib/notifications/youtube";

type Ctx = { params: Promise<{ id: string }> };

/**
 * A video's picture, through the website (2.1, the bell's pinned video; lib/notifications/youtube.ts): fetched from
 * YouTube once a day and kept, so no reader's phone asks YouTube for it.
 */
export async function GET(_req: Request, { params }: Ctx) {
  const { id } = await params;
  if (!isVideoId(id)) return new Response("Not found.", { status: 404 });
  const res = await fetch(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`, { next: { revalidate: 86_400 } }).catch(() => null);
  if (!res?.ok) return new Response("Not found.", { status: 404 });
  return new Response(await res.arrayBuffer(), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800" },
  });
}
