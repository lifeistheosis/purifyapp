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
import { BANNER_CARRY, RELEASE_BANNERS, bannerOf } from "@/lib/whatsNew/banner";

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");

describe("the release's picture", () => {
  it("is the release's own or none, never another release's (his word, 2026-12-18)", () => {
    // "it should not show v2.0 as the latest version on the v2.1 version": a build shows its own
    // release's picture, and while that release has none chosen, none.
    const own = RELEASE_BANNERS.find((b) => b.version === RELEASE_HIGHLIGHTS.version) ?? null;
    expect(bannerOf(RELEASE_HIGHLIGHTS.version)).toBe(own);
    expect(bannerOf(`${RELEASE_HIGHLIGHTS.version}.1`), "a patch wears its release's").toBe(own);
    expect(bannerOf("99.0")).toBeNull();
    expect(new Set(RELEASE_BANNERS.map((b) => b.version)).size).toBe(RELEASE_BANNERS.length);
    // Newest first, as the list says.
    const order = RELEASE_BANNERS.map((b) => b.version.split(".").map(Number));
    for (let i = 1; i < order.length; i++) {
      const [a, b] = [order[i - 1], order[i]];
      expect(a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]), `${RELEASE_BANNERS[i - 1].version} before ${RELEASE_BANNERS[i].version}`).toBe(true);
    }
  });

  it("is, for 2.1, the church in the mist (his yes, 2026-12-18: \"Use the mist church\")", () => {
    const own = RELEASE_BANNERS.find((b) => b.version === "2.1");
    expect(own?.webp).toBe("/whats-new/2.1/banner.webp");
    expect(own?.alt).toMatch(/church/i);
    expect(own?.alt).toMatch(/mist/i);
    expect(bannerOf("2.1")).toBe(own);
  });

  it("each is cut to the art's 16:9 at 1600 by 900, small enough to ship inside the apps", async () => {
    expect(RELEASE_BANNERS.map((b) => b.version)).toContain("2.0");
    for (const banner of RELEASE_BANNERS) {
      expect([banner.width, banner.height], banner.version).toEqual([1600, 900]);
      for (const src of [banner.webp, banner.avif]) {
        expect(src.startsWith(`/whats-new/${banner.version}/`), src).toBe(true);
        const file = path.join(process.cwd(), "public", src);
        expect(fs.existsSync(file), src).toBe(true);
        expect(fs.statSync(file).size, src).toBeLessThan(100_000);
        const meta = await sharp(file).metadata();
        expect([meta.width, meta.height], src).toEqual([1600, 900]);
      }
      // Its words say what is in it, plainly, with no em dash.
      expect(banner.alt.trim(), banner.version).not.toBe("");
      expect(banner.alt).not.toMatch(/—/);
    }
    expect(RELEASE_BANNERS[RELEASE_BANNERS.length - 1].alt).toMatch(/church/i);
  });

  it("stands over the bell's pinned update, and carries into the head of What's new", () => {
    // The bell's pinned card (2.1, components/nav/bell/BellRows.tsx): the picture, then its words under it, never on it.
    const bell = read("components/nav/bell/BellRows.tsx");
    expect(bell).toContain("<ReleaseBannerPicture banner={banner} carry={{ from: BANNER_CARRY }} />");
    expect(bell).toContain("const banner = update ? bannerOf() : null;");
    expect(bell.indexOf("carry={{ from: BANNER_CARRY }}")).toBeLessThan(bell.indexOf("{eyebrow}</span>"));
    // The version the card is about, not the build's: until its day the card is the one before it (lib/whatsNew/opens.ts).
    expect(bell).toContain('eyebrow={t("notifications.updateLine", { version: update.detail ?? "" })}');
    const page = read("app/(app)/whats-new/page.tsx");
    expect(page).toContain("<ReleaseBannerPicture banner={banner} carry={{ into: BANNER_CARRY }} label />");
    expect(page).toContain("const banner = bannerOf(release);");
    expect(page).toMatch(/<figure data-release-banner="" className="dark-island relative w-full overflow-hidden rounded-\[22px\] bg-night-soft">/);
    // One name for the move, on both ends.
    expect(BANNER_CARRY).toBe("release:banner");
    expect(read("components/whats-new/ReleaseBannerPicture.tsx")).toContain("data-carry={carry.from} data-carry-into={carry.into}");
  });
});
