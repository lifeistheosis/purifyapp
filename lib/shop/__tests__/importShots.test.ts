import { describe, expect, it } from "vitest";

import { handoffErrorOf, handoffOf, readAsk, readsInChrome } from "@/lib/shop/importHandoff";
import { coverAt, cutDone, keptUrls, makeCover, MAX_SHOTS, setOut, shotsFrom, shotsOf, undoCut } from "@/lib/shop/importShots";

// The import card's photos as he sets them (his yes, 2026-12-12, docs/plans/v2.1/import-next.md): Make cover,
// Leave out and Bring back, Remove background and Undo, in the order the shop will show them.

const four = shotsOf(["a", "b", "c", "d"], true);

describe("the card's photos", () => {
  it("keeps every photo, in the page's order, up to fifteen", () => {
    expect(keptUrls(four)).toEqual(["a", "b", "c", "d"]);
    expect(shotsOf(Array.from({ length: 20 }, (_, i) => `p${i}`), false)).toHaveLength(MAX_SHOTS);
  });

  it("makes any photo the cover and keeps the rest in their order", () => {
    expect(keptUrls(makeCover(four, 2))).toEqual(["c", "a", "b", "d"]);
    expect(keptUrls(makeCover(four, 0))).toEqual(["a", "b", "c", "d"]);
  });

  it("leaves a photo out and brings it back where it was", () => {
    const without = setOut(four, 0, true);
    expect(keptUrls(without)).toEqual(["b", "c", "d"]);
    expect(coverAt(without)).toBe(1);
    expect(keptUrls(setOut(without, 0, false))).toEqual(["a", "b", "c", "d"]);
  });

  it("a left-out photo made the cover comes back as the cover", () => {
    expect(keptUrls(makeCover(setOut(four, 3, true), 3))).toEqual(["d", "a", "b", "c"]);
  });

  it("puts a cut-out in the photo's place and Undo puts the photo back", () => {
    const cut = cutDone(shotsOf(["a", "b"], true), 1, "b-cut");
    expect(keptUrls(cut)).toEqual(["a", "b-cut"]);
    expect(cut[1]).toEqual({ url: "b-cut", ours: true, original: "b" });
    const again = cutDone(cut, 1, "b-cut-2");
    expect(again[1]!.original).toBe("b");
    expect(undoCut(again, 1)[1]).toEqual({ url: "b", ours: true });
  });

  it("reads back a list kept on this device, and refuses a broken one", () => {
    const kept = JSON.parse(JSON.stringify(cutDone(setOut(four, 2, true), 1, "b-cut")));
    expect(shotsFrom(kept)).toEqual(cutDone(setOut(four, 2, true), 1, "b-cut"));
    expect(shotsFrom([{ url: 3 }])).toBeNull();
    expect(shotsFrom("a")).toBeNull();
  });
});

describe("the extension's hand-over", () => {
  const page = `<html><head><title>x</title></head><body>${"y".repeat(80)}</body></html>`;

  it("takes a listing and drops the shop's session and tracking from its address", () => {
    expect(
      handoffOf({ purifyImportExt: true, kind: "listing", url: "https://www.temu.com/cross-g-601099.html?_x_sessn_id=abc&refer=x#top", html: page }),
    ).toEqual({ url: "https://www.temu.com/cross-g-601099.html", html: page });
  });

  it("refuses anything else", () => {
    expect(handoffOf(null)).toBeNull();
    expect(handoffOf({ purifyImport: "take" })).toBeNull();
    expect(handoffOf({ purifyImportExt: true, kind: "status", url: "https://a.com/p", html: page })).toBeNull();
    expect(handoffOf({ purifyImportExt: true, kind: "listing", url: "javascript:alert(1)", html: page })).toBeNull();
    expect(handoffOf({ purifyImportExt: true, kind: "listing", url: "https://a.com/p", html: "short" })).toBeNull();
    expect(handoffOf({ purifyImportExt: true, kind: "listing", url: "https://a.com/p", html: 5 })).toBeNull();
  });
});

// From 1.6.0 Import reads a Temu link in his Chrome by itself (his word, 2026-12-12: "i want the extension to
// automatically do this job seemlessly").
describe("a Temu link read in his Chrome", () => {
  it("is asked for on a Temu link, a share link too, when the extension reads", () => {
    expect(readsInChrome("https://www.temu.com/cross-g-601099.html", true)).toBe(true);
    expect(readsInChrome("https://share.temu.com/abc123", true)).toBe(true);
    expect(readsInChrome("https://share.temu.com/abc123", false)).toBe(false);
    expect(readsInChrome("https://www.aliexpress.us/item/1.html", true)).toBe(false);
    expect(readsInChrome("not a link", true)).toBe(false);
  });

  it("asks in its own words and takes only the extension's answer", () => {
    expect(readAsk("https://share.temu.com/abc123")).toEqual({ purifyImport: "read", url: "https://share.temu.com/abc123" });
    expect(handoffErrorOf({ purifyImportExt: true, kind: "readError", error: "Temu showed a check in the new tab." })).toBe("Temu showed a check in the new tab.");
    expect(handoffErrorOf({ purifyImportExt: true, kind: "listing", url: "https://a.com/p", html: "x" })).toBeNull();
    expect(handoffErrorOf({ kind: "readError", error: "x" })).toBeNull();
    expect(handoffErrorOf({ purifyImportExt: true, kind: "readError", error: "y".repeat(900) })).toHaveLength(300);
  });
});

