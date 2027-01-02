// Silver Night in the app (2.0): one picture per place, never a holy icon
// recreated, and the method of docs/brand/art/IMPLEMENT.md held where it can be
// read. Discover's doors and the Plus pages wear theirs for every reader since
// 2.1; the rest of the set waits for his yes (lib/art/art.ts, ART_LIVE).
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ANSWER_ART, ART, ART_LIVE, DOOR_ART, carryKey, doorArt } from "../art";
import { ANSWER_PICTURES } from "@/lib/onboarding/pictures";

const ROOT = path.join(__dirname, "..", "..", "..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");

describe("Silver Night's pictures", () => {
  it("are the same for every reader, Testers mode or not: Discover's doors lit, the rest dark, and never the tops of the pages (his no, 2026-12-24)", () => {
    expect(ART_LIVE).toBe(false);
    // Testers mode lit the rest until 2026-12-24, and showed him the app as no reader sees it.
    expect(read("lib/art/useArt.ts")).not.toMatch(/useTesting|isTesting/);
    expect(read("components/discover/DoorTiles.tsx")).not.toMatch(/useArt|ART_LIVE/);
  });

  it("each place's picture is in public/art, in AVIF and WebP, at its stated size and described", async () => {
    const sharp = (await import("sharp")).default;
    for (const [key, art] of Object.entries(ART)) {
      for (const file of [art.webp, art.avif]) expect(fs.existsSync(path.join(ROOT, "public", file)), `${key}: ${file}`).toBe(true);
      const meta = await sharp(path.join(ROOT, "public", art.webp)).metadata();
      expect([meta.width, meta.height], key).toEqual([art.width, art.height]);
      expect(art.alt.length, key).toBeGreaterThan(20);
    }
  });

  it("a door opens a place Discover has, and an answer is one onboarding asks", () => {
    const discover = read("components/mobile/DiscoverMobile.tsx");
    for (const href of Object.keys(DOOR_ART)) expect(discover, href).toContain(`href: "${href}"`);
    for (const answer of Object.keys(ANSWER_ART)) expect(Object.keys(ANSWER_PICTURES), answer).toContain(answer);
    // Every one of Discover's twelve doors has its own picture now.
    for (const href of ["/saints", "/reading", "/history", "/councils", "/theology", "/chants", "/calendar", "/walkthroughs", "/shop", "/community", "/start", "/parishes"]) expect(doorArt(href), href).not.toBeNull();
    expect(doorArt("/nowhere")).toBeNull();
  });

  it("the Plus pages show our own library to every reader, whether the rest of the set is lit or not (his yes, 2026-12-27)", () => {
    // Drawn once, in the card that says why Plus exists (KeptCard), and that card stands on every page of Plus.
    const card = read("components/billing/KeptPaywall.tsx");
    for (const own of ["src={ART.plus.webp}", "width={ART.plus.width}", "height={ART.plus.height}"]) expect(card, own).toContain(own);
    for (const file of ["components/premium/PlanScreen.tsx", "components/billing/PlusPaywall.tsx", "components/billing/UpgradeModal.tsx"]) expect(read(file), file).toContain("<KeptCard");
    for (const file of ["components/premium/PlanScreen.tsx", "components/billing/KeptPaywall.tsx", "components/billing/PlusPaywall.tsx"]) expect(read(file), file).not.toMatch(/useArt|ART_LIVE|premium\/scribe/);
  });

  it("a place's head takes the picture under the place's own name", () => {
    expect(read("components/art/ArtHead.tsx")).toContain("data-carry-into={carryKey(place)}");
    expect(carryKey("start")).toBe("place:start");
    expect(read("components/start/StartHere.tsx")).toContain('<ArtHead\n            place="start"');
    expect(read("components/parishes/ParishFinderList.tsx")).toContain('<ArtHead place="parish" />');
  });

  it("the icons, the works and the saints stand in their own colours, always", () => {
    // "it's all grey? what's up with that" (his word, 2026-12-24, on Theology's icons in Testers mode): while the set
    // was on, a rule had turned every other picture in the app black and white.
    expect(fs.existsSync(path.join(ROOT, "components/art/ArtRoot.tsx"))).toBe(false);
    for (const file of ["app/globals.css", "app/layout.tsx", "components/layout/RootFrame.tsx"]) expect(read(file), file).not.toMatch(/data-art(?![-\w])|dataset\.art\b/);
    expect(read("app/globals.css")).not.toMatch(/img\[src\^="\/(saints|icons|theology|sections|history|covers)\/"\][\s\S]{0,2000}?grayscale/);
  });

  it("each place with room for one wears its picture as its head", () => {
    const heads: Record<string, string> = {
      saints: "app/(app)/saints/page.tsx",
      reading: "components/reading/ReadingRoom.tsx",
      history: "app/(app)/history/page.tsx",
      councils: "app/(app)/councils/page.tsx",
      theology: "app/(app)/theology/page.tsx",
      chants: "components/chants/ChantsHome.tsx",
      calendar: "app/(app)/calendar/page.tsx",
      walkthroughs: "app/(app)/walkthroughs/page.tsx",
      start: "components/start/StartHere.tsx",
      parish: "components/parishes/ParishFinderList.tsx",
    };
    for (const [place, file] of Object.entries(heads)) expect(read(file), file).toMatch(new RegExp(`<ArtHead\\s+place="${place}"`));
    // Community wears none since 2.1 (his Yes of 2026-12-26); its door on Discover keeps its own.
    expect(read("components/community/CommunityHead.tsx")).not.toMatch(/<img\b|<ArrivingImage\b|<ArtHead\b|\bART\b/);
    expect(DOOR_ART["/community"]).toBe("chat");
    // The shop opens on a featured piece of its own: no second picture over it.
    expect(read("components/shop/ShopHomeClient.tsx")).not.toContain("<ArtHead");
  });

  it("a head stays dark on every palette, its words in the palette's own tokens", () => {
    const src = read("components/art/ArtHead.tsx");
    expect(src).toContain("dark-island");
    expect(src).not.toMatch(/#[0-9a-fA-F]{3,8}\b|text-white|text-black/);
  });

  it("a head's mist drifts at a steady speed and stands still with less motion", () => {
    const css = read("app/globals.css");
    expect(css).toMatch(/\.art-drift::after \{[^}]*animation: art-drift \d+s linear infinite alternate;/);
    expect(css).toContain(':where([data-motion="reduce"]) .art-drift::after {\n animation: none;');
  });
});
