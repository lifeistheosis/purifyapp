// An event's small picture beside its name on What's new (components/history/EventThumb.tsx). Orthodox History's own rows
// have cuts of their own since 2.2 (lib/history/__tests__/ages.test.ts).
//
// What a reader would notice if this broke: an empty box where a picture could not come, or a row that grows or shrinks
// under their eyes when it does not.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const thumb = readFileSync(join(process.cwd(), "components/history/EventThumb.tsx"), "utf8");

describe("an event's small picture", () => {
  it("keeps its frame when the picture cannot be had, its own preview blurred in it, and leaves with neither", () => {
    expect(thumb).toContain("if (!picture || (gone && !picture.preview)) return null;");
    expect(thumb).toMatch(/\{gone \? \(\s*<span\s+data-thumb-preview=""[\s\S]{0,200}?backgroundImage: `url\("\$\{picture\.preview\}"\)`/);
    expect(thumb).toContain("const broken = () => (src !== picture.src ? setJpegOnly(true) : setGone(true));");
    expect(thumb).toContain("<ArrivingImage");
  });

  it("is every reader's: it asks nothing about Plus", () => {
    expect(thumb).not.toMatch(/usePlusFeatures|PlusMark|upgrade\.open/);
  });
});
