// The 2.0 banner (his word, 2026-12-05 with the moonlit church: "this is gonna be the banner for our
// new update also v2.0 (find a way to incorporate images in our updates and patch notes and banners
// for announcements etc)"; his yes to the drawing about 19:55 UTC: "yes for all"). The plan and the
// drawing are docs/plans/v2.0/update-images.md and its folder. Every test here fails on the code
// before it, which had no release picture at all.

import fs from "node:fs";
import path from "node:path";

import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { RELEASE_HIGHLIGHTS } from "@/lib/whatsNew/highlights";
import { BANNER_CARRY, RELEASE_BANNER } from "@/lib/whatsNew/banner";

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");

describe("the release's picture", () => {
  it("is the release's own, cut to the art's 16:9 at 1600 by 900, small enough to ship inside the apps", async () => {
    expect(RELEASE_BANNER).not.toBeNull();
    const banner = RELEASE_BANNER!;
    expect(banner.version).toBe(RELEASE_HIGHLIGHTS.version);
    expect([banner.width, banner.height]).toEqual([1600, 900]);
    for (const src of [banner.webp, banner.avif]) {
      const file = path.join(process.cwd(), "public", src);
      expect(fs.existsSync(file), src).toBe(true);
      expect(fs.statSync(file).size, src).toBeLessThan(100_000);
      const meta = await sharp(file).metadata();
      expect([meta.width, meta.height], src).toEqual([1600, 900]);
    }
    // Its words say what is in it, plainly, with no em dash.
    expect(banner.alt).toMatch(/church/i);
    expect(banner.alt).not.toMatch(/—/);
  });

  it("stands over the bell's pinned update, and carries into the head of What's new", () => {
    // The bell's pinned card (2.1, components/nav/bell/BellRows.tsx): the picture, then its words under it, never on it.
    const bell = read("components/nav/bell/BellRows.tsx");
    expect(bell).toContain("<ReleaseBannerPicture banner={RELEASE_BANNER} carry={{ from: BANNER_CARRY }} />");
    expect(bell.indexOf("carry={{ from: BANNER_CARRY }}")).toBeLessThan(bell.indexOf("{eyebrow}</span>"));
    expect(bell).toContain('eyebrow={t("whatsnew.highlights.eyebrow")}');
    const page = read("app/(app)/whats-new/page.tsx");
    expect(page).toContain("<ReleaseBannerPicture banner={RELEASE_BANNER} carry={{ into: BANNER_CARRY }} label />");
    expect(page).toMatch(/<figure data-release-banner="" className="dark-island relative mb-8 w-full overflow-hidden rounded-\[22px\] bg-night-soft">/);
    // One name for the move, on both ends.
    expect(BANNER_CARRY).toBe("release:banner");
    expect(read("components/whats-new/ReleaseBannerPicture.tsx")).toContain("data-carry={carry.from} data-carry-into={carry.into}");
  });
});
