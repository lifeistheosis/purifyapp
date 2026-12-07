import { describe, expect, it } from "vitest";

import { GET } from "@/app/api/app/release/route";
import { forAgent, servedRelease, type ReleaseInfo } from "@/lib/appUpdate/release";

/**
 * An app before 2.0 reads one name, `versionName`, on either store, and shows it in its update pop-up:
 * "You have {installed}. The current version is {latest}." On 2026-12-07 Google Play served 2.0 while
 * the App Store still served 1.9, and the one name, the older of the two, told every 1.9 reader on
 * Android "You have 1.9. The current version is 1.9." The website now answers each phone with its own
 * store's name, by the user agent its web view sends; anything else keeps the older of the two.
 */

const ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP2A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.6778.135 Mobile Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const IPAD = "Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const DESKTOP = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const SPLIT: ReleaseInfo = {
  androidVersionCode: 111,
  iosBuildNumber: 39,
  versionName: "1.9",
  androidVersionName: "2.0",
  iosVersionName: "1.9",
  androidStoreUrl: "https://play.google.com/store/apps/details?id=net.purifyapp.purify",
  iosStoreUrl: "https://apps.apple.com/app/id6798897857",
};

describe("the one name an app before 2.0 reads", () => {
  it("is its own store's, by the phone that asks", () => {
    expect(forAgent(SPLIT, ANDROID).versionName).toBe("2.0");
    expect(forAgent(SPLIT, IPHONE).versionName).toBe("1.9");
    expect(forAgent(SPLIT, IPAD).versionName).toBe("1.9");
    // Both stores on 2.0: the iPhone is told 2.0 too.
    expect(forAgent({ ...SPLIT, iosVersionName: "2.0" }, IPHONE).versionName).toBe("2.0");
  });

  it("stays the older of the two for anything that names no phone, and changes nothing else", () => {
    expect(forAgent(SPLIT, DESKTOP).versionName).toBe("1.9");
    expect(forAgent(SPLIT, null).versionName).toBe("1.9");
    const android = forAgent(SPLIT, ANDROID);
    expect({ ...android, versionName: SPLIT.versionName }).toEqual(SPLIT);
  });

  it("is what the route answers, kept apart by the phone in any shared cache", async () => {
    const ask = (agent: string) =>
      GET(new Request("https://purifyapp.net/api/app/release", { headers: { "user-agent": agent, origin: "https://localhost" } }));
    const served = servedRelease();
    const fromAndroid = await ask(ANDROID);
    expect((await fromAndroid.json()).versionName).toBe(served.androidVersionName ?? served.versionName);
    expect((await (await ask(IPHONE)).json()).versionName).toBe(served.iosVersionName ?? served.versionName);
    expect(fromAndroid.headers.get("vary")?.toLowerCase()).toContain("user-agent");
  });
});
