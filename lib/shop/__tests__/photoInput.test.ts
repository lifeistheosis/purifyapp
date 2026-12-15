import { describe, expect, it } from "vitest";

import { PHOTO_MAX_BYTES, PHOTO_TYPES, moveItem, photoFiles, photoKeys, photoLink } from "@/lib/shop/photoInput";
import { SHOP_MEDIA_MAX_INPUT_BYTES, SHOP_MEDIA_TYPES } from "@/lib/shop/shopMedia";

/**
 * The product photo editor's arithmetic (his word, 2026-12-15: "allow me to easily paste in photos or drag in
 * photos (multiple if available) and a simple reorganize image system and a easy photo as a cover"). The browser
 * walk of app/admin/photos-preview proves the editor; this holds the parts it is made of.
 */

const file = (name: string, type: string, size = 1000) => ({ name, type, size });

describe("the photos the editor takes", () => {
  it("are the upload's own types and cap, so the editor never offers what the server refuses", () => {
    expect([...PHOTO_TYPES].sort()).toEqual(Object.keys(SHOP_MEDIA_TYPES).sort());
    expect(PHOTO_MAX_BYTES).toBe(SHOP_MEDIA_MAX_INPUT_BYTES);
  });

  it("keeps every photo pasted or dropped at once, in order, and names the rest", () => {
    const { photos, refused } = photoFiles([
      file("front.jpg", "image/jpeg"),
      file("notes.pdf", "application/pdf"),
      file("back.png", "image/png; charset=binary"),
      file("IMG_2034.HEIC", "image/heic"),
      file("side.webp", "image/webp"),
      file("huge.jpg", "image/jpeg", PHOTO_MAX_BYTES + 1),
      file("", "image/avif"),
      file("empty.png", "image/png", 0),
    ]);
    expect(photos.map((f) => f.name)).toEqual(["front.jpg", "back.png", "side.webp", ""]);
    expect(refused).toEqual(["notes.pdf", "IMG_2034.HEIC", "huge.jpg", "empty.png"]);
  });
});

describe("a pasted or dropped link", () => {
  it("is a photo when it is one address of a photo file, or on a seller's photo server", () => {
    expect(photoLink("  https://example.com/shop/cross.JPG?width=1200  ")).toBe("https://example.com/shop/cross.JPG?width=1200");
    expect(photoLink("https://img.kwcdn.com/product/fancy/abc123")).toBe("https://img.kwcdn.com/product/fancy/abc123");
    expect(photoLink("http://example.com/a.webp")).toBe("http://example.com/a.webp");
  });

  it("is left alone otherwise: words, two links, a product page, another scheme", () => {
    for (const t of [
      "",
      "a cross on a chain",
      "https://example.com/a.jpg https://example.com/b.jpg",
      "https://www.temu.com/orthodox-cross-pendant.html",
      "ftp://example.com/a.jpg",
      "javascript:alert(1)//.png",
      "https://notkwcdn.com/a",
    ]) {
      expect(photoLink(t), t).toBeNull();
    }
  });
});

describe("moving a photo", () => {
  const list = ["a", "b", "c", "d"];

  it("puts it where it is dropped, the rest keeping their order", () => {
    expect(moveItem(list, 2, 0)).toEqual(["c", "a", "b", "d"]);
    expect(moveItem(list, 0, 3)).toEqual(["b", "c", "d", "a"]);
    expect(moveItem(list, 1, 2)).toEqual(["a", "c", "b", "d"]);
  });

  it("changes nothing out of range, and never the list it was given", () => {
    expect(moveItem(list, -1, 2)).toEqual(list);
    expect(moveItem(list, 1, 9)).toEqual(list);
    expect(moveItem(list, 2, 2)).toEqual(list);
    expect(list).toEqual(["a", "b", "c", "d"]);
  });
});

describe("each photo's key", () => {
  it("is its address, with a count when the same photo is there twice", () => {
    expect(photoKeys(["x.jpg", "y.jpg", "x.jpg", "x.jpg"])).toEqual(["x.jpg", "y.jpg", "x.jpg#2", "x.jpg#3"]);
  });
});
