// A build for Ven's own phone (docs/plans/update-notes/all-in.md) shows what waits for a priest's word, and carries the
// pictures the website does not have yet. What would go wrong without this file: such a build goes to a store, the
// website shows an unread text, or a store build asks the website for a picture that is not there.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { STREAMED_ROOTS } from "@/lib/media/streamed";
import { notLiveYet, STREAMED } from "../../../scripts/lib/not-live.mjs";
import { keptFromStores } from "../../../scripts/store-ready.mjs";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");
const ANDROID = ".github/workflows/android-apk.yml";
const IPHONE = ".github/workflows/ios-release.yml";
const GATE = ".github/workflows/gate-walks.yml";
const steps = (yml: string) => yml.split(/\n {6}- (?=name:|uses:|run:)/).slice(1);

/** A small tree of its own: a streamed picture, an old one, and a part of the words. */
function tree(files: string[]) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "test-build-"));
  for (const file of files) {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), "x");
  }
  return root;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("a build for Ven's own phone", () => {
  it("is off unless a run asks for it", () => {
    for (const file of [ANDROID, IPHONE]) {
      const yml = read(file);
      expect(yml, file).toMatch(/test_build:\s*\n\s*description:[^\n]*\n\s*type: boolean\s*\n\s*default: false/);
      expect(yml.match(/NEXT_PUBLIC_TEST_BUILD: .*/g), file).toEqual(["NEXT_PUBLIC_TEST_BUILD: ${{ inputs.test_build && '1' || '' }}"]);
    }
    // The gate walks such a build as it is cut, and only when its own run asks for it. It publishes nothing.
    const gate = read(GATE);
    expect(gate).toMatch(/test_build:\s*\n\s*description:[^\n]*\n\s*type: boolean\s*\n\s*default: false/);
    expect(gate.match(/--test-build/g)).toHaveLength(1);
    expect(gate).toContain('if [ "$TEST_BUILD" = "true" ]; then node scripts/gate/export.mjs --platform android --test-build;');
    expect(gate).not.toMatch(/gh-release|altool|upload-google-play/);
    // No other workflow sets it.
    for (const file of fs.readdirSync(".github/workflows")) {
      if (![ANDROID, IPHONE, GATE].some((known) => known.endsWith(file))) expect(read(`.github/workflows/${file}`), file).not.toContain("TEST_BUILD");
    }
  });

  it("makes no file for Google, and takes the last one off the download page", () => {
    const yml = read(ANDROID);
    const gradle = yml.slice(yml.indexOf('elif [ "${{ inputs.test_build }}" = "true" ]; then'));
    const own = gradle.slice(0, gradle.indexOf("else"));
    expect(own).toContain("assembleRelease");
    expect(own).not.toContain("bundleRelease");
    const publish = steps(yml).filter((s) => s.includes("softprops/action-gh-release") && s.includes("app-release.aab"));
    expect(publish).toHaveLength(1);
    expect(publish[0]).toContain("!inputs.test_build");
    const mine = steps(yml).find((s) => s.startsWith("name: Publish the build for Ven's own phone"))!;
    expect(mine).toContain("inputs.publish && inputs.website != 'test web' && inputs.test_build");
    expect(mine).not.toMatch(/files:[\s\S]*\.aab/);
    expect(steps(yml).find((s) => s.startsWith("name: Take the last store file off"))).toMatch(/app-release\.aab[\s\S]*delete-asset/);
  });

  it("is the only build that may hold something that waits", () => {
    const android = steps(read(ANDROID)).find((s) => s.includes("scripts/store-ready.mjs"))!;
    expect(android).toContain("if: ${{ inputs.publish && !inputs.test_build && inputs.website != 'test web' }}");
    const iphone = steps(read(IPHONE)).find((s) => s.includes("scripts/store-ready.mjs"))!;
    expect(iphone).toContain("if: ${{ inputs.upload && !inputs.test_build }}");
    // Asked before the long part of each.
    expect(read(ANDROID).indexOf("run: node scripts/store-ready.mjs")).toBeLessThan(read(ANDROID).indexOf("run: node scripts/native-build.mjs"));
    expect(read(IPHONE).indexOf("run: node scripts/store-ready.mjs")).toBeLessThan(read(IPHONE).indexOf("run: npm run build:ios"));
  });

  it("is never the website", () => {
    expect(read("next.config.ts")).toMatch(/process\.env\.NEXT_PUBLIC_TEST_BUILD === "1" && !isNative && process\.env\.NODE_ENV === "production"\) \{\s*throw new Error/);
  });

  it("keeps a tree from the stores while something waits in it", () => {
    const live = new Set(["/covers/old.jpg"]);
    const root = tree(["public/covers/old.jpg", "public/covers/new.avif", "public/icons/new.jpg", "lib/i18n/waiting/README.md", "lib/i18n/waiting/chantsNew"]);
    const no = keptFromStores(root, { env: {}, live } as never);
    expect(no).toHaveLength(2);
    expect(no.join("\n")).toMatch(/English alone.*chantsNew/);
    expect(no.join("\n")).toMatch(/does not have yet.*\/covers\/new\.avif/);
    expect(no.join("\n")).not.toContain("old.jpg");
    fs.rmSync(path.join(root, "lib/i18n/waiting/chantsNew"));
    fs.rmSync(path.join(root, "public/covers/new.avif"));
    expect(keptFromStores(root, { env: {}, live } as never)).toEqual([]);
    expect(keptFromStores(root, { env: { NEXT_PUBLIC_TEST_BUILD: "1" }, live } as never)).toHaveLength(1);
    fs.rmSync(root, { recursive: true, force: true });
  });

  it("carries what the website does not have yet, and draws its own copy of it", async () => {
    expect([...STREAMED].sort()).toEqual([...STREAMED_ROOTS].sort());
    const root = tree(["public/covers/scenes/nile.v1.avif", "public/bibles/kjv/john.json", "public/art/inside.webp"]);
    expect(notLiveYet(root, new Set(["/bibles/kjv/john.json"]))).toEqual(["/covers/scenes/nile.v1.avif"]);
    fs.rmSync(root, { recursive: true, force: true });

    const { streamedUrl } = await import("@/lib/media/streamed");
    expect(streamedUrl("/covers/scenes/nile.v1.avif", true)).toMatch(/^https:/);
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_CARRIED_TOO", "/covers/scenes/nile.v1.avif /covers/scenes/nile.v1.jpg");
    const test = await import("@/lib/media/streamed");
    expect(test.streamedUrl("/covers/scenes/nile.v1.avif", true)).toBe("/covers/scenes/nile.v1.avif");
    expect(test.avifFor("/covers/scenes/nile.v1.jpg", true)).toBe("/covers/scenes/nile.v1.avif");
    expect(test.streamedUrl("/covers/another.jpg", true)).toMatch(/^https:/);
    const build = read("scripts/native-build.mjs");
    expect(build).toContain('NEXT_PUBLIC_CARRIED_TOO: CARRIED_TOO.join(" ")');
    expect(build).toMatch(/\.\.\.historyAvif, \.\.\.CARRIED_TOO\]/);
    // The list is read before the folders it reads are set aside.
    expect(build.indexOf("notLiveYet(ROOT)")).toBeLessThan(build.indexOf("exportStash({"));
  });

  it("goes over the stores' ceilings without being stopped, and no other build does", () => {
    const size = read("scripts/export-size.mjs");
    expect(size).toMatch(/NEXT_PUBLIC_TEST_BUILD === "1"\) console\.warn\([^\n]*\n\s*else process\.exit\(1\)/);
  });
});
