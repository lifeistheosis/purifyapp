import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { KEPT_SECTION_MEDIA } from "@/lib/media/sectionsKept";
import { UNSHOWN, leaveOutUnshown, namedIn } from "../../../scripts/lib/unshown-pictures.mjs";

/** Seven pictures ride in no app (the app's weight, January 2): nothing of ours may ask for one. */
const ROOT = process.cwd();
const KEEPS = ["lib/media/sectionsKept.ts", "lib/discover/tilePreviews.generated.ts"];

const made: string[] = [];
function folder(files: Record<string, string>) {
  const at = fs.mkdtempSync(path.join(os.tmpdir(), "unshown-"));
  made.push(at);
  for (const [name, words] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(at, name)), { recursive: true });
    fs.writeFileSync(path.join(at, name), words);
  }
  return at;
}
afterEach(() => made.splice(0).forEach((at) => fs.rmSync(at, { recursive: true, force: true })));

/** Every source of ours that could ask for a picture, tests and the two lists apart. */
function sources(dir: string): string[] {
  return fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
    const at = `${dir}/${e.name}`;
    if (e.isDirectory()) return ["__tests__", "public", "build", "node_modules"].includes(e.name) ? [] : sources(at);
    return /\.(?:tsx?|mjs|css|json|swift|java|kt|xml)$/.test(e.name) && !KEEPS.includes(at) ? [at] : [];
  });
}

describe("the pictures no screen of the app shows", () => {
  it("are still at their addresses for the website, and for the apps readers have", () => {
    for (const picture of UNSHOWN) expect(fs.existsSync(path.join(ROOT, "public", picture)), picture).toBe(true);
  });

  it("are asked for by no page, widget, share card or email of ours", () => {
    const names = UNSHOWN.map((p) => p.slice(1));
    const asked = ["app", "components", "lib", "data/art", "data/email", "ios/App", "android/app/src/main"]
      .filter((dir) => fs.existsSync(path.join(ROOT, dir)))
      .flatMap(sources)
      .filter((file) => {
        const words = fs.readFileSync(path.join(ROOT, file), "utf8");
        return names.some((name) => words.includes(name));
      });
    expect(asked).toEqual([]);
  });

  it("keep their records where no page reads them", () => {
    expect(Object.values(KEPT_SECTION_MEDIA).map((m) => m.src)).toEqual(UNSHOWN.filter((p) => p.startsWith("/sections/")));
    const readers = ["app", "components", "lib"].flatMap(sources).filter((file) => fs.readFileSync(path.join(ROOT, file), "utf8").includes("/sectionsKept\""));
    expect(readers).toEqual([]);
  });

  it("leave an export, and nothing else does", () => {
    const out = folder({ "sections/discover.jpg": "picture", "sections/bible.jpg": "picture", "index.txt": "/sections/bible.jpg" });
    expect(leaveOutUnshown(out)).toEqual({ files: 1, bytes: 7 });
    expect(fs.existsSync(path.join(out, "sections/bible.jpg"))).toBe(true);
    expect(fs.existsSync(path.join(out, "sections/discover.jpg"))).toBe(false);
  });

  it("stop the build, still in place, when a page or a widget asks for one", () => {
    const out = folder({ "sections/discover.jpg": "picture", "_next/static/chunks/a.js": 'x="/sections/discover.jpg"' });
    expect(() => leaveOutUnshown(out)).toThrow("/sections/discover.jpg in _next/static/chunks/a.js");
    expect(fs.existsSync(path.join(out, "sections/discover.jpg"))).toBe(true);
    const clean = folder({ "sections/discover.jpg": "picture" });
    const phone = folder({ "Widget.swift": 'art("public/sections/discover.jpg")', "public/index.txt": "/sections/reading.jpg" });
    expect(() => leaveOutUnshown(clean, [phone])).toThrow("Widget.swift");
    expect(namedIn([phone], ["/sections/reading.jpg"])).toEqual([]);
  });
});
