import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(p, "utf8");

describe("a bundle's photo, built into its card (docs/plans/shop/bundle-photo.md)", () => {
  const cards = read("components/admin/shop/TypeCards.tsx");
  it("offers it on a bundle that holds two or more types, with the admin's own background remover", () => {
    expect(cards).toContain("{heldOf(i).length >= 2 ? (");
    expect(cards).toContain("Make the bundle&apos;s photo");
    // In the browser alone, with its progress (his word, 2026-12-18: "buggy"): nothing stored until Save.
    expect(cards).toContain("cut={cutToAddress}");
    expect(read("lib/shop/cutter.ts")).toContain("const png = await cutOut(await got.blob(), (step) => onStep(cutterLine(step)));");
  });
  it("saves it to the shop's photos and gives it to the bundle, before the bundle's other photos", () => {
    expect(cards).toContain('await fetch("/api/admin/shop/media", { method: "POST", body })');
    expect(cards).toContain("option_value: { [apart]: name }");
    expect(cards).toContain("[...photos.slice(0, first), made, ...photos.slice(first)]");
  });
  it("has the editor keep a photo the cards made, as a row of its own", () => {
    const tab = read("components/admin/tabs/ShopTab.tsx");
    expect(tab).toContain("media: photos.map((ph) => {");
    expect(tab).toContain("const was = prev.media.find((m) => m.media_url === ph.media_url);");
  });
});
