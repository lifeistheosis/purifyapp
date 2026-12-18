// Purify's YouTube videos for the bell (2.1, his word of 2026-12-18: "when we post on YouTube, we're gonna actually
// showcase that on the notifications. That's gonna be one of the things that is pinned alongside the latest update").
// The website reads the channel's own public feed (no key, no account) and hands the newest videos to the apps
// (app/api/notifications/videos); each picture comes through the website too, so no reader's phone asks YouTube for
// anything until they choose to watch.

/**
 * The channel's id ("UC" and 22 more), from the link he sends (his answer the same day: "Yes, I'll send the link").
 * Null until then: the bell pins no video and the update takes the whole width.
 */
export const YOUTUBE_CHANNEL_ID: string | null = null;

/** How many of the newest videos the bell is handed: the newest pinned, the rest in its list. */
export const VIDEOS_SHOWN = 6;

export type FeedVideo = { id: string; title: string; published: string };

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
export const isVideoId = (id: string): boolean => VIDEO_ID.test(id);
export const isChannelId = (id: string): boolean => /^UC[A-Za-z0-9_-]{22}$/.test(id);

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&apos;": "'" };
const decode = (s: string) =>
  s
    .replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&(amp|lt|gt|quot|apos|#39);/g, (m) => ENTITIES[m] ?? m);

const field = (entry: string, tag: string) => {
  const m = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`).exec(entry);
  return m ? decode(m[1].trim()) : "";
};

/** The channel feed's videos, newest first: each with a well-formed id, a title and a time. */
export function parseChannelFeed(xml: string, limit = VIDEOS_SHOWN): FeedVideo[] {
  const out: FeedVideo[] = [];
  for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const entry = m[1];
    const id = field(entry, "yt:videoId");
    const title = field(entry, "title");
    const published = field(entry, "published");
    if (!isVideoId(id) || !title || !Number.isFinite(Date.parse(published))) continue;
    out.push({ id, title: title.slice(0, 140), published: new Date(published).toISOString() });
  }
  return out.sort((a, b) => Date.parse(b.published) - Date.parse(a.published)).slice(0, limit);
}
