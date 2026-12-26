import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import LIVE_APPS from "@/data/release/live-apps.json";

import { CURRENT_RELEASE, servedNames, servedRelease, storeVersions } from "../release";

/**
 * The override that lets a store approval start prompting without a deploy.
 *
 * THE ASYMMETRY IS THE WHOLE TEST. Setting a build number LATE is harmless:
 * nobody is prompted, which is the resting state anyway. Setting it EARLY
 * tells every installed app a newer build exists and sends it to a store
 * listing that does not have one. So every case here is about refusing a
 * value rather than accepting one, and the fallback is always the committed
 * constant.
 */

const ORIGINAL = { ...process.env };

beforeEach(() => {
  delete process.env.ANDROID_VERSION_CODE;
  delete process.env.IOS_BUILD_NUMBER;
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  process.env = { ...ORIGINAL };
  vi.restoreAllMocks();
});

describe("servedRelease", () => {
  it("serves the committed record when nothing is set, named as the stores serve it", () => {
    expect(servedRelease()).toEqual({ ...CURRENT_RELEASE, ...servedNames() });
  });

  it("honours a positive Android version code", () => {
    process.env.ANDROID_VERSION_CODE = "42";
    expect(servedRelease().androidVersionCode).toBe(42);
  });

  it("leaves everything else alone when it overrides one field", () => {
    process.env.ANDROID_VERSION_CODE = "42";
    const r = servedRelease();
    expect(r.versionName).toBe(servedNames().versionName);
    expect(r.androidStoreUrl).toBe(CURRENT_RELEASE.androidStoreUrl);
    expect(r.iosBuildNumber).toBe(CURRENT_RELEASE.iosBuildNumber);
  });

  it.each(["0", "-3", "1.5", "abc", "", " ", "12abc"])(
    "refuses %o and falls back to the committed value",
    (value) => {
      process.env.ANDROID_VERSION_CODE = value;
      expect(servedRelease().androidVersionCode).toBe(
        CURRENT_RELEASE.androidVersionCode,
      );
    },
  );

  it("does not let a bad value prompt anybody", () => {
    // The failure this guards: a typo parsing as something truthy and every
    // installed app being sent to a store listing for a build that is not up.
    process.env.ANDROID_VERSION_CODE = "not-a-number";
    expect(servedRelease().androidVersionCode).toBe(0);
  });

  it("honours an iOS build number once the store URL is a real Adam ID", () => {
    // The committed URL carries a real numeric id, so the guard should pass.
    // If this ever fails, the URL has been replaced with a placeholder and the
    // iOS half of the override is correctly refusing to work.
    expect(CURRENT_RELEASE.iosStoreUrl).toMatch(/id\d{6,}/);
    process.env.IOS_BUILD_NUMBER = "7";
    expect(servedRelease().iosBuildNumber).toBe(7);
  });

  it("reads the two stores independently", () => {
    // Play and the App Store do not promote on the same day, and whichever
    // lands first must be able to start prompting alone.
    process.env.ANDROID_VERSION_CODE = "11";
    const r = servedRelease();
    expect(r.androidVersionCode).toBe(11);
    expect(r.iosBuildNumber).toBe(CURRENT_RELEASE.iosBuildNumber);
  });
});

/**
 * "Update the notifier" (his word, 2026-12-06): the website runs ahead of the stores (his word of
 * 2026-11-28), and it named its own version to installed apps, so a reader on a build older than the
 * store's was told "2.0 is available" and handed 1.9. The name now comes from the record of the builds
 * each store serves (data/release/live-apps.json).
 */
describe("the version named to installed apps", () => {
  it("is what the stores serve, never the website's own", () => {
    // Each store's own newest build on the record; a store whose number is 0 does not serve that build
    // yet (2.0: Google Play from 2026-12-07, the App Store still in review). An app before 2.0 reads one
    // name, the older of the two, so it is never told of a version its store does not serve.
    const newestFor = (store: "android" | "ios") =>
      LIVE_APPS.builds
        .filter((b) => (b[store] ?? 0) > 0)
        .map((b) => b.version)
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
        .at(-1)!;
    const android = newestFor("android");
    const ios = newestFor("ios");
    const r = servedRelease();
    expect(r.androidVersionName).toBe(android);
    expect(r.iosVersionName).toBe(ios);
    expect(r.versionName).toBe([android, ios].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))[0]);
    // While no store serves this release, the website's own version is named nowhere.
    if (!LIVE_APPS.builds.some((b) => b.version === CURRENT_RELEASE.versionName)) {
      expect(r.versionName).not.toBe(CURRENT_RELEASE.versionName);
    }
  });

  it("names each store's own, and the older of the two for an app before 2.0", () => {
    const builds = [
      { version: "1.9", android: 101, ios: 39 },
      { version: "2.0", android: 115, ios: null },
    ];
    expect(storeVersions(builds)).toEqual({ android: "2.0", ios: "1.9" });
    expect(servedNames(builds)).toEqual({ versionName: "1.9", androidVersionName: "2.0", iosVersionName: "1.9" });
    // Both stores on 2.0: 2.0 everywhere. "1.10" is newer than "1.9", by its numbers.
    expect(servedNames([...builds, { version: "2.0", android: 115, ios: 44 }]).versionName).toBe("2.0");
    expect(storeVersions([{ version: "1.9", android: 1 }, { version: "1.10", android: 2 }]).android).toBe("1.10");
  });

  it("names this release where the record has no build for a store", () => {
    expect(servedNames([])).toEqual({ versionName: CURRENT_RELEASE.versionName, androidVersionName: CURRENT_RELEASE.versionName, iosVersionName: CURRENT_RELEASE.versionName });
  });

  // January 1: the number is raised on the host the hour the store serves 2.1, and the record is written with a push that
  // comes after. Between the two the pop-up said "You have 2.0. The current version is 2.0." (fault 3 of
  // docs/plans/v2.1/apps-routes.md).
  it("is this release's as soon as a store's number is above the record, each store by itself", () => {
    const newest = (store: "android" | "ios") => Math.max(...LIVE_APPS.builds.map((b) => b[store] ?? 0));
    const before = servedNames();

    process.env.ANDROID_VERSION_CODE = String(newest("android"));
    process.env.IOS_BUILD_NUMBER = String(newest("ios"));
    expect(servedRelease()).toMatchObject(before);

    process.env.ANDROID_VERSION_CODE = String(newest("android") + 9);
    expect(servedRelease()).toMatchObject({ androidVersionName: CURRENT_RELEASE.versionName, iosVersionName: before.iosVersionName, versionName: before.iosVersionName });

    process.env.IOS_BUILD_NUMBER = String(newest("ios") + 1);
    expect(servedRelease()).toMatchObject({ androidVersionName: CURRENT_RELEASE.versionName, iosVersionName: CURRENT_RELEASE.versionName, versionName: CURRENT_RELEASE.versionName });
  });

  it("is shown by the app as its own store's", () => {
    const check = fs.readFileSync(path.join(process.cwd(), "lib/appUpdate/check.ts"), "utf8");
    expect(check).toContain('(platform === "ios" ? latest.iosVersionName : latest.androidVersionName) ?? latest.versionName');
    const bridge = fs.readFileSync(path.join(process.cwd(), "components/update/UpdateBridge.tsx"), "utf8");
    expect(bridge).toContain("latest: status.latestName,");
  });
});
