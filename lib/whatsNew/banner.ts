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

export type ReleaseBanner = {
  version: string;
  webp: string;
  avif: string;
  width: number;
  height: number;
  /** Says what is in the picture, not what the release is. */
  alt: string;
};

export const RELEASE_BANNER: ReleaseBanner | null = {
  version: "2.0",
  webp: "/whats-new/2.0/banner.webp",
  avif: "/whats-new/2.0/banner.avif",
  width: 1600,
  height: 900,
  alt: "A small Orthodox church in black silhouette in the mist under a full moon, its windows lit.",
};

/** The name the picture travels under from the bell into What's new. */
export const BANNER_CARRY = "release:banner";
