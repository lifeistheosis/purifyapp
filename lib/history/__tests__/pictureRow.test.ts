import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// His word, 2026-12-02, on the Fall of Constantinople's head picture and its "11 more pictures":
// "make the images scrollable from left to right and make it have a haptic feedback on mobile and
// make it the users dedicated platform". The head picture stood alone and the rest waited in a
// sheet; now they are one sideways row (components/history/EventPictures.tsx).

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const code = (f: string) =>
  read(f)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "");

describe("an event's pictures, in one sideways row", () => {
  const pictures = code("components/history/EventPictures.tsx");

  it("is every picture, the head one first, in the house's rail, with no sheet behind a row", () => {
    expect(pictures).toContain("const all = [...(picture ? [picture] : []), ...gallery];");
    expect(pictures).toMatch(/<ScrollRail[\s\S]*?\{all\.map\(\(p, i\) => \(\s*<EventPlate/);
    expect(pictures).not.toContain("<Sheet");
    expect(pictures).not.toContain("morePictures");
    // One picture alone is the head picture as it always was.
    expect(pictures).toContain("<EventPlate picture={picture} carry={carry} pan priority />");
  });

  it("settles on one picture at a time, out to a phone's edges, and clicks in the hand in the apps", () => {
    expect(pictures).toContain('trackClassName="snap-x snap-mandatory gap-3 px-5 scroll-px-5 [&>*]:snap-start md:px-0 md:scroll-px-0"');
    expect(pictures).toContain('className="-mx-5 md:mx-0"');
    // The house's click as each picture comes to the middle (lib/ui/scrollTicks.ts, the apps only).
    expect(pictures).toMatch(/<ScrollRail[\s\S]*?\bticks\b[\s\S]*?>/);
  });

  it("on a computer: arrows that move one picture, a 44px target each, no fade over the picture settled on, Tab from picture to picture", () => {
    expect(pictures).toMatch(/<ScrollRail[\s\S]*?\bbyItem\b[\s\S]*?fade="from-transparent"/);
    expect(pictures).toContain("tabIndex={0}");
    expect(pictures).toContain('label={t("study.history.pictureOf", { index: i + 1, total: all.length })}');
    const rail = code("components/ui/ScrollRail.tsx");
    expect(rail).toContain('"hit-44 hidden size-9 items-center justify-center rounded-full');
    // The arrows move the row alone, never the page under it.
    expect(rail).not.toContain("scrollIntoView(");
  });

  it("holds every picture whole at one height, never wider than the row, so the next shows at the edge", () => {
    const plate = code("components/history/EventPlate.tsx");
    expect(plate).toContain("style={{ width: `min(100%, calc(${strip} * ${ratio.toFixed(4)}))` }}");
    expect(plate).toContain("style={{ height: strip }}");
    expect(plate).toMatch(/"absolute inset-0 h-full w-full",\s*!strip && picture\.shape === "wide" \? "object-cover" : "object-contain",/);
    expect(pictures).toContain('const STRIP_HEIGHT = "clamp(200px, 62vw, 460px)";');
  });
});
