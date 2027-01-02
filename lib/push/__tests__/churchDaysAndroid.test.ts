import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * Feasts and fasts (N55): the Android app's own part of it, which no browser runs and no other test reads. It goes in and
 * out with the plugin: a store build cut before the owner's priest has read the words is cut without both
 * (docs/plans/update-notes/admin/README.md).
 */

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
const activity = read("android/app/src/main/java/net/purifyapp/purify/MainActivity.java");
const manifest = read("android/app/src/main/AndroidManifest.xml");

describe("the phone's own notices", () => {
  it("is the plugin's last version that asks for no exact alarm", () => {
    // From 8.3 its manifest asks for SCHEDULE_EXACT_ALARM, which a reader on Android 14 gives by hand, in the phone's
    // settings. Six in the evening need not be exact.
    expect(JSON.parse(read("package.json")).dependencies["@capacitor/local-notifications"]).toBe("8.2.1");
    expect(manifest).not.toMatch(/SCHEDULE_EXACT_ALARM|USE_EXACT_ALARM/);
    expect(read("android/capacitor.settings.gradle")).toContain("include ':capacitor-local-notifications'");
    expect(read("android/app/capacitor.build.gradle")).toContain("implementation project(':capacitor-local-notifications')");
  });

  it("makes the channel its own before the plugin does, and names it again after", () => {
    const made = [...activity.matchAll(/^\s+(createChurchDaysChannel\(\);|super\.onCreate\(savedInstanceState\);)$/gm)].map((m) => m[1]);
    expect(made).toEqual(["createChurchDaysChannel();", "super.onCreate(savedInstanceState);", "createChurchDaysChannel();"]);
    expect(activity).toContain('static final String CHURCH_DAYS_CHANNEL = "default";');
    const channel = activity.slice(activity.indexOf("private void createChurchDaysChannel()"), activity.indexOf("What the reader chose for the old channel"));
    for (const line of ["channel.setShowBadge(false);", "channel.setSound(null, null);", "channel.enableVibration(false);"]) expect(channel).toContain(line);
  });

  it("says after a restart only what is still true", () => {
    expect(manifest).toMatch(/android:name="com\.capacitorjs\.plugins\.localnotifications\.LocalNotificationRestoreReceiver"\s+tools:node="remove" \/>/);
    expect(manifest).toMatch(/android:name="\.notices\.AfterRestartReceiver"\s+android:exported="false">\s+<intent-filter>\s+<action android:name="android\.intent\.action\.BOOT_COMPLETED" \/>/);
  });
});
