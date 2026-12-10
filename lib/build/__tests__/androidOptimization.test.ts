// The Android release build is optimized as Play's code optimization guide
// asks (2.1, the owner's word of 2026-12-10: "ensure we follow this FULLY",
// with Play Console's DEX code optimization card: Optimization 0%, Resource
// Shrinking, Resource Shrinking Optimized and Repackage Classes off).
//
// Measured on a local build of the release bundle (its r8.json): before,
// R8's optimizing was off for the whole app (isOptimizationsEnabled false),
// because RevenueCat's Amazon Appstore module ships -dontoptimize in its keep
// rules; after, optimizing, obfuscation and shrinking each about 40%, over
// Play's 25% minimum (store visibility from February 2027), and the code
// 11.3 MB where Play measured 14.4. These hold the settings that did it, so
// none slips back unseen. A wrong keep rule still fails only on a phone:
// docs/RELEASE.md, "The Android app is shrunk".
import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8");
/** A Gradle or ProGuard file without its comments, so a word in a comment never passes for a setting. */
const settings = (file: string) =>
  read(file)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .map((line) => line.replace(/(^|\s)(\/\/|#).*$/, ""))
    .join("\n");

describe("the Android release build", () => {
  const app = settings("android/app/build.gradle");
  const release = app.slice(app.indexOf("release {", app.indexOf("buildTypes")), app.indexOf("ndk {"));

  it("shrinks, renames and optimizes its code with the optimizing default file", () => {
    expect(release).toMatch(/minifyEnabled true/);
    expect(release).toContain("getDefaultProguardFile('proguard-android-optimize.txt')");
    expect(app).not.toContain("proguard-android.txt'");
  });

  it("shrinks its resources, R8's optimized way", () => {
    expect(release).toMatch(/shrinkResources true/);
    expect(settings("android/gradle.properties")).toMatch(/^android\.r8\.optimizedResourceShrinking=true$/m);
    // Full mode stays on: AGP 8 has it by default, and nothing may opt out.
    expect(settings("android/gradle.properties")).not.toMatch(/android\.enableR8\.fullMode=false/);
  });

  it("keeps the resources found by name at run time", () => {
    const keep = read("android/app/src/main/res/raw/keep.xml");
    for (const name of ["@drawable/splash", "@drawable/ic_stat_purify", "@xml/config"]) expect(keep, name).toContain(name);
    expect(fs.existsSync(path.join(ROOT, "android/app/src/main/res/xml/config.xml"))).toBe(true);
  });

  it("repackages the classes it renames, and never turns a pass of R8 off", () => {
    const rules = settings("android/app/proguard-rules.pro");
    expect(rules).toMatch(/^-repackageclasses\s*$/m);
    for (const off of ["-dontoptimize", "-dontobfuscate", "-dontshrink", "-dontrepackage"]) expect(rules, off).not.toContain(off);
  });

  // Play's card: "Upgrade to AGP version 9.0 to get the best performance". AGP 9's R8 filters the global
  // options libraries put in their keep rules, and refuses the old default file, which one plugin named.
  it("is built with AGP 9 on Gradle 9.1, the plugins' one old default file patched", () => {
    const agp = /com\.android\.tools\.build:gradle:(\d+)\.(\d+)\.(\d+)/.exec(settings("android/build.gradle"));
    expect(agp, "AGP on the build's classpath").not.toBeNull();
    expect(Number(agp![1])).toBeGreaterThanOrEqual(9);
    const gradle = /gradle-(\d+)\.(\d+)(?:\.\d+)?-(?:all|bin)\.zip/.exec(read("android/gradle/wrapper/gradle-wrapper.properties"));
    expect(gradle, "the wrapper's Gradle").not.toBeNull();
    expect(Number(gradle![1]) * 100 + Number(gradle![2])).toBeGreaterThanOrEqual(901);
    // safe-area named proguard-android.txt in its own release type, which AGP 9 refuses to read.
    const patch = read("patches/@capacitor-community+safe-area+8.0.1.patch");
    expect(patch).toContain("+            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'");
    expect(patch).not.toMatch(/android\/build\//);
  });

  it("leaves out RevenueCat's Amazon Appstore module, whose rules turned optimizing off, and never asks RevenueCat for Amazon", () => {
    expect(app).toMatch(/exclude group: 'com\.revenuecat\.purchases', module: 'purchases-store-amazon'/);
    expect(app).toMatch(/exclude group: 'com\.amazon\.device', module: 'amazon-appstore-sdk'/);
    // The app configures RevenueCat for Google Play alone: Amazon is chosen only by useAmazon.
    const billing = read("lib/billing/revenuecat.ts");
    expect(billing).toContain("Purchases.configure({");
    expect(billing).not.toMatch(/useAmazon/);
  });
});
