import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { isPacked, open, pack, packFolder } from "../../../scripts/ios-pack.mjs";

const ROOT = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8");
const made: string[] = [];
const bundle = (files: Record<string, string | Buffer>) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ios-pack-"));
  made.push(dir);
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  }
  return dir;
};
afterEach(() => made.splice(0).forEach((dir) => fs.rmSync(dir, { recursive: true, force: true })));

// The iPhone's bundle ships its texts packed (docs/plans/v2.1/with-everything.md, "The size").
describe("the iPhone's packed texts", () => {
  const verse = "Ἐν ἀρχῇ ἦν ὁ Λόγος. In the beginning was the Word. ".repeat(200);

  it("opens to what it was, and says its open size first", async () => {
    const packed = (await pack(Buffer.from(verse)))!;
    expect(packed.readUInt32LE(0)).toBe(Buffer.byteLength(verse));
    expect(packed.length).toBeLessThan(Buffer.byteLength(verse) / 10);
    expect(open(packed).toString()).toBe(verse);
  });

  it("takes the plain text away, and leaves what Capacitor and the widgets read by themselves", async () => {
    const dir = bundle({
      "index.html": verse, "cordova.js": verse, "cordova_plugins.js": verse, "widget-day-table.json": verse, "plugins/a.js": verse,
      "bible/john/1/index.txt": verse, "_next/a.js": verse, "saints/icon.jpg": verse, "tiny.json": "{}",
    });
    const sum = await packFolder(dir);
    const left = (fs.readdirSync(dir, { recursive: true }) as string[]).filter((f) => fs.statSync(path.join(dir, f)).isFile()).sort();
    expect(left).toEqual([
      "_next/a.js.br", "bible/john/1/index.txt.br", "cordova.js", "cordova_plugins.js", "index.html", "plugins/a.js",
      "saints/icon.jpg", "tiny.json", "widget-day-table.json",
    ]);
    expect(sum).toMatchObject({ files: 9, packed: 2 });
    await expect(packFolder(dir)).rejects.toThrow(/packed before/);
  });

  it("packs a page's own index, and only texts", () => {
    expect(isPacked("today/index.txt")).toBe(true);
    expect(isPacked("fonts/dm.woff2")).toBe(false);
    expect(isPacked("widget-day-table.json")).toBe(false);
  });

  it("is opened by the app's own router, which the project builds", () => {
    const swift = read("ios/App/App/PackedRouter.swift");
    expect(swift).toContain('file + ".br"');
    expect(swift).toContain("COMPRESSION_BROTLI");
    expect(read("ios/App/App/PurifyBridgeViewController.swift")).toMatch(/func router\(\) -> Router \{\s*return PackedRouter\(\)/);
    expect(read("ios/App/App.xcodeproj/project.pbxproj").match(/PackedRouter\.swift in Sources/g)).toHaveLength(2);
  });

  it("is proved in the build before the archive", () => {
    const flow = read(".github/workflows/ios-release.yml");
    const at = (words: string) => flow.indexOf(words);
    expect(at("node scripts/ios-pack.mjs")).toBeGreaterThan(0);
    const build = flow.slice(at("\n  build:"));
    expect(build.indexOf("npx cap sync ios")).toBeLessThan(build.indexOf("node scripts/ios-pack.mjs"));
    expect(build.indexOf("scripts/ios-pack-proof/files.sh")).toBeGreaterThan(build.indexOf("node scripts/ios-pack.mjs"));
    expect(build.indexOf("scripts/ios-pack-proof/files.sh")).toBeLessThan(build.indexOf("- name: Archive"));
  });
});
