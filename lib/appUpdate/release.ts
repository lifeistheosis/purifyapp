/**
 * The release the store is currently serving.
 *
 * This is the ONE place the current shipped build is declared. The native app
 * compares the version it is running against this and offers an update.
 *
 * Why it lives in the repo rather than in a database: the answer changes
 * exactly once per release, in the same commit that bumps the four version
 * identifiers, and a value that only moves on a deploy has no business being
 * a row someone can forget to write.
 *
 * RELEASE RITUAL. `androidVersionCode` must be the versionCode of the build
 * actually promoted on Play, which CI derives from the workflow run number
 * (see android/app/build.gradle). It is NOT the versionName. Leaving it
 * behind the shipped build is harmless (nobody is prompted); pushing it
 * ahead of the shipped build prompts every reader to fetch an update that
 * does not exist yet, which is the one failure mode worth being careful of.
 * So: bump this AFTER the AAB is live on the track, not before.
 */

import LIVE_APPS from "@/data/release/live-apps.json";

export type ReleaseInfo = {
  /** Play versionCode of the current release. 0 disables the prompt entirely. */
  androidVersionCode: number;
  /**
   * iOS CFBundleVersion of the current release, which the workflow derives from
   * its own run number exactly as Android does. 0 disables the prompt.
   *
   * Its own counter, not shared with Android: the two workflows have separate
   * run numbers, and App Store Connect only requires the build number to
   * increase within a CFBundleShortVersionString train.
   */
  iosBuildNumber: number;
  /** Human version, shown to the reader. */
  versionName: string;
  /**
   * What each store serves, by name, as the website answers it (servedRelease): an app shows its
   * own store's. Fields an app before 2.0 does not know of, so it reads `versionName` alone.
   */
  androidVersionName?: string;
  iosVersionName?: string;
  /** Store listing. Android app links hand this to the Play app. */
  androidStoreUrl: string;
  /** Store listing. iOS opens this in the App Store app. */
  iosStoreUrl: string;
};

export const CURRENT_RELEASE: ReleaseInfo = {
  // Both 0 until 1.0 is actually live on each store, and they move
  // independently: Play and the App Store will not promote on the same day, and
  // whichever lands first should start prompting without waiting for the other.
  // Nobody is prompted while a number is 0, which is the correct state for a
  // release that is still held.
  androidVersionCode: 0,
  iosBuildNumber: 0,
  versionName: "2.1",
  androidStoreUrl:
    "https://play.google.com/store/apps/details?id=net.purifyapp.purify",
  // The real Adam ID, from the App Store Connect record created 2026-08-06
  // ("Purify: Orthodox Hub", bundle net.purifyapp.purify). Apple does not
  // resolve a listing from the slug, so this numeric id is the only form that
  // works. Still unreachable until iosBuildNumber rises above 0, because
  // checkForUpdate returns before reading it.
  iosStoreUrl: "https://apps.apple.com/app/id6798897857",
};

/**
 * The release record as it should actually be SERVED, env overrides applied.
 *
 * ── Why an override exists at all ───────────────────────────────────────
 *
 * androidVersionCode and iosBuildNumber are 0 in the constant above, which
 * means nobody is prompted to update. That is the correct resting state for an
 * unreleased branch, and it is also a state the panel can sit in forever
 * without anybody noticing: nothing surfaces it, and the only way out was a
 * code edit, a commit and a deploy, performed at the exact moment a store
 * approval lands. In practice that moment is a weekday afternoon and the
 * numbers stayed at 0.
 *
 * These read the number a store is actually serving, so it can be set from the
 * host's environment the hour approval comes through, with no deploy. The
 * release ritual in AGENTS.md is unchanged; this is another way to perform the
 * same step, and the constant above remains the committed record.
 *
 * ── Why it cannot be set carelessly ─────────────────────────────────────
 *
 * Setting these too early is the harmful direction: every installed app is
 * told a newer build exists and sent to a store listing that does not have it.
 * So a value is only honoured when it parses as a positive integer, and an
 * unparseable one falls back to the committed constant rather than to
 * something surprising. Late is harmless, early is not.
 *
 * iOS additionally will not rise while iosStoreUrl is a placeholder. That rule
 * is held by lib/appUpdate/__tests__/release.test.ts against the constant, and
 * it is repeated here because an env var bypasses the constant entirely.
 */
function positiveIntFromEnv(name: string): number | null {
  const raw = process.env[name];
  if (!raw) return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0) {
    console.warn(`[release] ${name}=${raw} is not a positive integer, ignoring`);
    return null;
  }
  return n;
}

/** A store build in readers' hands, as data/release/live-apps.json records it. */
export type StoreBuild = { version: string; android?: number | null; ios?: number | null };

/** "1.9" against "2.0", by their numbers: below 0 when `a` is the older. */
function compareVersions(a: string, b: string): number {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

/**
 * The version each store serves, from the record of the builds in readers' hands, never from the
 * website's own: the website runs ahead of the stores (his word, 2026-11-28), and while it named its
 * own version, a reader on a build older than the store's was told "2.0" and given 1.9 (2026-12-06,
 * "update the notifier"). A store with no build on the record answers null.
 */
export function storeVersions(builds: readonly StoreBuild[] = LIVE_APPS.builds): { android: string | null; ios: string | null } {
  const newest = (has: (b: StoreBuild) => boolean) =>
    builds.filter(has).reduce<string | null>((best, b) => (best === null || compareVersions(b.version, best) > 0 ? b.version : best), null);
  return { android: newest((b) => (b.android ?? 0) > 0), ios: newest((b) => (b.ios ?? 0) > 0) };
}

/**
 * Whether a store's number is above every build of its on the record: the number is raised on the host the hour a store
 * serves the new build, and the record is written with a push that comes after. Until then the newest build on the
 * record is the old one.
 */
function aheadOfRecord(builds: readonly StoreBuild[], store: "android" | "ios", served: number): boolean {
  return served > Math.max(0, ...builds.map((b) => b[store] ?? 0));
}

export function servedRelease(): ReleaseInfo {
  const android = positiveIntFromEnv("ANDROID_VERSION_CODE");
  const ios = positiveIntFromEnv("IOS_BUILD_NUMBER");
  const iosPlaceholder = !/id\d{6,}/.test(CURRENT_RELEASE.iosStoreUrl);
  if (ios !== null && iosPlaceholder) {
    console.warn(
      "[release] IOS_BUILD_NUMBER set while iosStoreUrl is a placeholder, ignoring",
    );
  }
  const androidVersionCode = android ?? CURRENT_RELEASE.androidVersionCode;
  const iosBuildNumber = ios !== null && !iosPlaceholder ? ios : CURRENT_RELEASE.iosBuildNumber;
  return {
    ...CURRENT_RELEASE,
    androidVersionCode,
    iosBuildNumber,
    ...servedNames(LIVE_APPS.builds, { android: androidVersionCode, ios: iosBuildNumber }),
  };
}

/**
 * The one name an app before 2.0 reads, for the store it came from (2026-12-07). Such an app reads
 * `versionName` alone, on either store, and shows it only in its update pop-up, which opens only when
 * its own store's build number is ahead of it. On the day Google Play served 2.0 while the App Store
 * still served 1.9, the older of the two put "You have 1.9. The current version is 1.9." before every
 * reader on Android's 1.9. A request from an Android phone is answered with Google Play's name, one
 * from an iPhone or an iPad with the App Store's, and anything else with the older of the two, as
 * before. The apps ask from their web view, whose user agent names the phone.
 */
export function forAgent(release: ReleaseInfo, userAgent: string | null): ReleaseInfo {
  const agent = userAgent ?? "";
  if (/Android/i.test(agent)) return { ...release, versionName: release.androidVersionName ?? release.versionName };
  if (/iPhone|iPad|iPod/i.test(agent)) return { ...release, versionName: release.iosVersionName ?? release.versionName };
  return release;
}

/**
 * The names the website answers: each store's own, and for an app before 2.0, which reads one name
 * on either store, the older of the two, so it never names a version a store does not serve. A store
 * with no build on the record is named as this release, and so is one whose number is above them all
 * (aheadOfRecord): the pop-up said "You have 2.0. The current version is 2.0." from the hour the number
 * was raised to the push that wrote the record (docs/plans/v2.1/apps-routes.md, fault 3). The route
 * answers a phone with its own store's (forAgent).
 */
export function servedNames(
  builds: readonly StoreBuild[] = LIVE_APPS.builds,
  served: { android: number; ios: number } = { android: 0, ios: 0 },
): Pick<ReleaseInfo, "versionName" | "androidVersionName" | "iosVersionName"> {
  const stores = storeVersions(builds);
  const nameOf = (store: "android" | "ios") => (aheadOfRecord(builds, store, served[store]) ? CURRENT_RELEASE.versionName : (stores[store] ?? CURRENT_RELEASE.versionName));
  const androidVersionName = nameOf("android");
  const iosVersionName = nameOf("ios");
  return {
    versionName: compareVersions(androidVersionName, iosVersionName) <= 0 ? androidVersionName : iosVersionName,
    androidVersionName,
    iosVersionName,
  };
}
