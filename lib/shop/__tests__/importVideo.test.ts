import { describe, expect, it } from "vitest";

import { parseListing, videosIn } from "../importListing";
import { isOurVideo, shopVideoExtension, SHOP_VIDEO_BUCKET } from "../shopVideo";

/**
 * A listing's video comes in with it (his word, 2026-12-12: "also import the video that's included in
 * the listing"). The reader takes video files only, never a player page; Temu's sits in the page's own
 * data with its slashes escaped, and comes only with the source pasted from a browser.
 */

const BASE = "https://shop.example/products/cross";

describe("the reader finds a page's video", () => {
  it("in the product's own data, the share tags and the page's video tags", () => {
    const html = `
      <script type="application/ld+json">{"@type":"Product","name":"Cross","video":{"@type":"VideoObject","contentUrl":"https://cdn.example/a.mp4"}}</script>
      <meta property="og:video" content="https://cdn.example/b.mp4">
      <video><source src="/media/c.webm" type="video/webm"></video>`;
    expect(videosIn(html, BASE)).toEqual(["https://cdn.example/a.mp4", "https://cdn.example/b.mp4", "https://shop.example/media/c.webm"]);
  });

  it("in a page's data with its slashes escaped, as Temu writes it", () => {
    const html = `<script>window.rawData={"goods":{"video":{"videoUrl":"https:\\/\\/video.kwcdn.com\\/goods\\/abc123.mp4?x=1"}}}</script>`;
    expect(videosIn(html, "https://www.temu.com/x.html")).toEqual(["https://video.kwcdn.com/goods/abc123.mp4?x=1"]);
  });

  it("takes files only, https only, each once, three at most", () => {
    const html = `
      <meta property="og:video" content="https://www.youtube.com/embed/xyz">
      <meta property="og:video" content="http://cdn.example/plain.mp4">
      <video src="https://cdn.example/d.mp4"></video>
      <video src="https://cdn.example/d.mp4?again=1"></video>
      <script>["https://cdn.example/e.mp4","https://cdn.example/f.mp4","https://cdn.example/g.mp4"]</script>`;
    expect(videosIn(html, BASE)).toEqual(["https://cdn.example/d.mp4", "https://cdn.example/e.mp4", "https://cdn.example/f.mp4"]);
  });

  it("goes into the listing, and a page without one has none", () => {
    expect(parseListing(`<title>Cross</title><meta property="og:video" content="https://cdn.example/a.mp4">`, BASE).videos).toEqual(["https://cdn.example/a.mp4"]);
    expect(parseListing("<title>Cross</title>", BASE).videos).toEqual([]);
  });
});

describe("the shop keeps only its own videos", () => {
  const SUPABASE = "https://abc.supabase.co";
  it("knows a video in our own storage from any other address", () => {
    expect(isOurVideo(`${SUPABASE}/storage/v1/object/public/${SHOP_VIDEO_BUCKET}/products/1-a.mp4`, SUPABASE)).toBe(true);
    expect(isOurVideo(`${SUPABASE}/storage/v1/object/public/shop-media/products/1-a.mp4`, SUPABASE)).toBe(false);
    expect(isOurVideo("https://video.kwcdn.com/goods/abc.mp4", SUPABASE)).toBe(false);
    expect(isOurVideo(`${SUPABASE}/storage/v1/object/public/${SHOP_VIDEO_BUCKET}/x.mp4`, undefined)).toBe(false);
  });

  it("takes a video by its type, or by its name when the server says nothing useful", () => {
    expect(shopVideoExtension("video/mp4", "a")).toBe("mp4");
    expect(shopVideoExtension("application/octet-stream", "clip.MOV")).toBe("mov");
    expect(shopVideoExtension("image/jpeg", "a.mp4")).toBeNull();
    expect(shopVideoExtension("text/html", "page")).toBeNull();
  });
});
