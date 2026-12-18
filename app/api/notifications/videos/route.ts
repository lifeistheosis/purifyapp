import { NextResponse } from "next/server";

import { corsPreflight, withCors } from "@/lib/api/cors";
import { parseChannelFeed, YOUTUBE_CHANNEL_ID } from "@/lib/notifications/youtube";

/**
 * Purify's newest YouTube videos, for the bell (2.1; lib/notifications/youtube.ts). Read from the channel's own
 * public feed at most once an hour, and empty until the channel is set. Each picture is the website's own address
 * (./thumb/[id]), so a reader's phone asks YouTube for nothing until they choose to watch.
 */
export async function GET(req: Request) {
  const cache = { "Cache-Control": "public, max-age=600, stale-while-revalidate=3600" };
  if (!YOUTUBE_CHANNEL_ID) return withCors(NextResponse.json({ videos: [] }, { headers: cache }), req);
  try {
    const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`feed ${res.status}`);
    const origin = new URL(req.url).origin;
    const videos = parseChannelFeed(await res.text()).map((v) => ({ ...v, picture: `${origin}/api/notifications/videos/thumb/${v.id}` }));
    return withCors(NextResponse.json({ videos }, { headers: cache }), req);
  } catch (e) {
    console.warn("[notifications] videos unread", e instanceof Error ? e.message : String(e));
    return withCors(NextResponse.json({ videos: [] }, { headers: { "Cache-Control": "public, max-age=60" } }), req);
  }
}

export const OPTIONS = corsPreflight;
