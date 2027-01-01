import { describe, expect, it } from "vitest";

import { READ_ALOUD_RECORDINGS } from "@/lib/readAloud/chapters";
import { buildCsp } from "@/lib/security/headers";
import { SHOP_VIDEO_BUCKET } from "@/lib/shop/shopVideo";

/** The hosts a page may take this kind of thing from, as the policy names them. */
const hosts = (kind: string) =>
  buildCsp("n").split("; ").find((d) => d.startsWith(`${kind} `))!.split(" ").slice(1).filter((s) => s.startsWith("https://"));
const allows = (kind: string, address: string) =>
  hosts(kind).some((h) => new RegExp(`^${h.replace(/[.]/g, "\\.").replace("*", "[a-z0-9-]+")}$`).test(new URL(address).origin));

/** What a page may play: its own files, Purify's recordings, and a shop piece's film, which lies where its pictures do. */
describe("what a page may play", () => {
  const FILM = `https://abcdefghijklmnop.supabase.co/storage/v1/object/public/${SHOP_VIDEO_BUCKET}/products/1-a-cross.mp4`;

  it("has a shop piece's film in it, from the storage its pictures come from", () => {
    expect(allows("media-src", FILM)).toBe(true);
    expect(allows("img-src", FILM.replace(".mp4", ".webp"))).toBe(true);
  });

  it("and the recordings, as before", () => {
    expect(allows("media-src", `${READ_ALOUD_RECORDINGS}/john/1.mp3`)).toBe(true);
  });

  it("and nothing else: no seller's own address, no other site", () => {
    expect(hosts("media-src")).toEqual(["https://audio.purifyapp.net", "https://*.supabase.co"]);
    for (const other of ["https://video.kwcdn.com/goods/abc.mp4", "https://supabase.co.example.com/a.mp4", "https://a.b.example/a.mp4"]) expect(allows("media-src", other), other).toBe(false);
  });
});
