// The bell's videos (2.1): read from the channel's own public feed, each with a well-formed id, its title said as
// written, newest first; and no channel until he sends its link.
import { describe, expect, it } from "vitest";

import { isChannelId, isVideoId, parseChannelFeed, VIDEOS_SHOWN, YOUTUBE_CHANNEL_ID } from "../youtube";

const entry = (id: string, title: string, published: string) =>
  `<entry><id>yt:video:${id}</id><yt:videoId>${id}</yt:videoId><title>${title}</title><published>${published}</published></entry>`;

describe("the channel's feed", () => {
  it("reads each video, newest first, its title said as written", () => {
    const xml = `<feed>${entry("aaaaaaaaaaa", "How the Psalter is prayed", "2026-12-01T10:00:00+00:00")}${entry("bbbbbbbbbbb", "The Creed &amp; the Councils", "2026-12-15T10:00:00+00:00")}</feed>`;
    expect(parseChannelFeed(xml)).toEqual([
      { id: "bbbbbbbbbbb", title: "The Creed & the Councils", published: "2026-12-15T10:00:00.000Z" },
      { id: "aaaaaaaaaaa", title: "How the Psalter is prayed", published: "2026-12-01T10:00:00.000Z" },
    ]);
  });

  it("leaves out an entry it cannot trust, and keeps no more than the bell shows", () => {
    const bad = `${entry("short", "A", "2026-12-01T10:00:00Z")}${entry("ccccccccccc", "", "2026-12-01T10:00:00Z")}${entry("ddddddddddd", "B", "not a date")}`;
    expect(parseChannelFeed(`<feed>${bad}</feed>`)).toEqual([]);
    const many = Array.from({ length: 10 }, (_, i) => entry(`v${String(i).padStart(10, "0")}`, `Video ${i}`, `2026-12-${String(i + 1).padStart(2, "0")}T10:00:00Z`)).join("");
    expect(parseChannelFeed(`<feed>${many}</feed>`)).toHaveLength(VIDEOS_SHOWN);
  });

  it("checks ids, and has no channel until his link is in", () => {
    expect(isVideoId("dQw4w9WgXcQ")).toBe(true);
    expect(isVideoId("../etc/pass")).toBe(false);
    expect(isChannelId("UC" + "a".repeat(22))).toBe(true);
    expect(isChannelId("@purify")).toBe(false);
    expect(YOUTUBE_CHANNEL_ID === null || isChannelId(YOUTUBE_CHANNEL_ID)).toBe(true);
  });
});
