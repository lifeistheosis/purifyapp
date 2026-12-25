// The picture a release goes by (2.0, his word of 2026-12-05 with the moonlit church: "this is
// gonna be the banner for our new update also v2.0 (find a way to incorporate images in our
// updates and patch notes and banners for announcements etc)"; the plan is
// docs/plans/v2.0/update-images.md).
//
// One picture per release, shipped inside the apps so it stands offline: on the bell's pinned
// update, which carries it into the head of What's new (data-carry / data-carry-into,
// lib/ui/routeMotion.ts), at the head of the release letter, and in the drop kit. The 2.0
// picture is Purify's own, the same as Find a parish's in Silver Night (lib/art/art.ts), cut to
// 16:9 at the art's own sizes.

import { toldVersion } from "./opens";
import { featureRelease } from "./version";

export type ReleaseBanner = {
  version: string;
  webp: string;
  avif: string;
  width: number;
  height: number;
  /** Says what is in the picture, not what the release is. */
  alt: string;
};

/**
 * Every release's own picture, newest first. Each later release gets a picture of its own
 * (docs/plans/v2.0/update-images.md), chosen at his yes; a build shows its own release's or none,
 * never another release's (his word, 2026-12-18: "it should not show v2.0 as the latest version on
 * the v2.1 version"). Without one, the bell's pinned update stands as its row alone.
 */
export const RELEASE_BANNERS: readonly ReleaseBanner[] = [
  {
    // The Silver Night church in the mist, made for "Email, A new release" and used nowhere before
    // (docs/plans/v2.1/banner-2.1/), at his yes of 2026-12-18: "Use the mist church".
    version: "2.1",
    webp: "/whats-new/2.1/banner.webp",
    avif: "/whats-new/2.1/banner.avif",
    width: 1600,
    height: 900,
    alt: "An Orthodox church with onion domes and crosses rising out of a sea of mist, hills behind it under a pale sky.",
  },
  {
    version: "2.0",
    webp: "/whats-new/2.0/banner.webp",
    avif: "/whats-new/2.0/banner.avif",
    width: 1600,
    height: 900,
    alt: "A small Orthodox church in black silhouette in the mist under a full moon, its windows lit.",
  },
];

/** The picture of the release a version belongs to, or null while it has none; left out, the version readers are told of. */
export const bannerOf = (version: string = toldVersion()): ReleaseBanner | null =>
  RELEASE_BANNERS.find((b) => b.version === featureRelease(version)) ?? null;

/** The name the picture travels under from the bell into What's new. */
export const BANNER_CARRY = "release:banner";
