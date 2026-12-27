// A picture in a round box, with a wash over it (found with the owner's build
// 80 note 1, Homebase/boards/purify-master/r18/BUILD-80-NOTES.md,
// 2026-10-29). A box that hides its overflow behind round corners clips each
// of its layers to the curve on its own, so where the curve only partly
// covers a pixel, a dark layer over the picture covers only part of what the
// picture put there, and a hairline of the picture shows round the corner.
// The gallery bands were the first (galleryBand.test.ts). The Bible and You
// mastheads had it at their two foot corners, under a 95% wash, and Today's
// readings band at its two start corners, under a 90% shade: 1.8's markup,
// drawn with the real pictures, measured 25, 12 and 16 levels lighter along
// the curve than just inside it on the Dark palette.
//
// Each now lays the wash's own colour under the picture and fades the
// picture into it by a mask with the wash's figures turned over, so the
// picture is faded before it is clipped. Inside the shape every pixel is as
// it was, on every palette: a ground under a picture shown at (1 - a) is the
// same mix as a wash of a over the picture.
//
// What a reader would notice if this broke: a thin bright line round the foot
// corners of the Bible and You pictures, or round the start corners of
// Today's readings. The export walk measures those corners (sections 23, 27
// and 28, cornerLift in scripts/export-walk.mjs); this holds the source.

import fs from "node:fs";
import path from "node:path";

import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { SectionMasthead } from "@/components/mobile/SectionMasthead";
import { sectionMedia } from "@/lib/media/sections";

const ROOT = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8").replace(/\r\n/g, "\n");
/** A file's code without its notes. */
const code = (file: string) =>
  read(file)
    .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
/** The body of a rule in globals.css, by its exact selector. */
const rule = (selector: string) => {
  const at = css.indexOf(`\n${selector} {`);
  return at < 0 ? "" : css.slice(at, css.indexOf("}", at));
};
/** The class list of the first element in `html` that carries `marker`. */
const classOf = (html: string, marker: string) => {
  const at = html.indexOf(marker);
  if (at < 0) return "";
  const open = html.lastIndexOf("<", at);
  return /class="([^"]*)"/.exec(html.slice(open, html.indexOf(">", at) + 1))?.[1] ?? "";
};
/** A mask's stops: how much shows, and where. */
const stops = (mask: string) =>
  [...mask.matchAll(/rgb\(0 0 0(?: \/ ([\d.]+))?\)(?: (\d+)%)?/g)].map((m) => ({ shows: m[1] === undefined ? 1 : Number(m[1]), at: m[2] === undefined ? null : Number(m[2]) }));

describe("the wide masthead (the Bible and You tabs)", () => {
  for (const section of ["bible", "you"] as const) {
    it(`lays the wash's colour under the ${section} picture and fades the picture into it, with nothing laid over it`, () => {
      const media = sectionMedia(section);
      expect(media && !media.portrait, `${section} is a wide plate`).toBe(true);
      const html = renderToString(createElement(SectionMasthead, { section }));
      // The plate still hides its overflow behind its round corners, and has
      // no colour of its own under its edge: its inset hairline stays under
      // the ground, as it stayed under the picture.
      const figure = classOf(html, "<figure");
      expect(figure).toContain("overflow-hidden");
      expect(figure).toContain("rounded-[26px]");
      expect(figure).toContain("ring-inset");
      expect(figure).not.toMatch(/(^|\s)bg-/);
      // The ground, then the picture with its mask, then the words.
      const ground = html.indexOf('<span aria-hidden="true" class="absolute inset-0 bg-night">');
      const img = html.indexOf("<img");
      expect(ground).toBeGreaterThan(-1);
      expect(img).toBeGreaterThan(ground);
      expect(classOf(html, "<img")).toBe("masthead-picture absolute inset-0 h-full w-full object-cover");
      expect(html.match(/<img\b/g)?.length).toBe(1);
      // No wash over the picture any more, in either direction.
      expect(html).not.toMatch(/bg-gradient-to-|\bfrom-night\/|\bvia-night\/|\bto-night\//);
    });
  }

  it("fades the picture with the wash's own figures, turned over", () => {
    // The wash was the page's night at 95% at the foot, 45% at 26% of the
    // way up and nothing from 58% up (from-night/95 from-0% via-night/45
    // via-[26%] to-transparent to-[58%]). The picture now shows 5%, 55% and
    // all of it at the same places.
    const wash = [
      { a: 0.95, at: 0 },
      { a: 0.45, at: 26 },
      { a: 0, at: 58 },
    ];
    const body = rule(".masthead-picture");
    const mask = /-webkit-mask-image: linear-gradient\(to top, ([^;]+)\);/.exec(body)?.[1] ?? "";
    expect(mask, "the prefixed form, for an Android WebView before 120").not.toBe("");
    expect(body).toContain(` mask-image: linear-gradient(to top, ${mask});`);
    expect(stops(mask)).toEqual(wash.map((w) => ({ shows: Number((1 - w.a).toFixed(2)), at: w.at })));
    expect(body).not.toMatch(/animation|transition/);
  });
});

describe("Today's readings band", () => {
  const rail = code("components/today/ChurchTodayRail.tsx");
  const start = rail.indexOf('data-today-band="readings"');
  const band = rail.slice(start, rail.indexOf("</section>", start));

  it("fades its page of the manuscript into the band's own ground, with nothing laid over it", () => {
    expect(band).toContain('className="relative overflow-hidden rounded-[18px] bg-night-deep"');
    expect(band).toContain('className="today-readings-picture pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"');
    expect(band.match(/<img\b/g)?.length).toBe(1);
    // No shade over the page any more, in either direction.
    expect(band).not.toMatch(/bg-gradient-to-|\bfrom-night-deep\/|\bto-night-deep\//);
  });

  it("fades the page with the shade's own figures, turned over, and turned for right to left", () => {
    // The shade was night-deep at 90% across the start 30% to 35% at the far
    // end (from-night-deep/90 from-30% to-night-deep/35). The page now
    // shows 10% and 65% at the same places, under its own 55%.
    for (const [selector, side] of [
      [".today-readings-picture", "right"],
      ['[dir="rtl"] .today-readings-picture', "left"],
    ]) {
      const body = rule(selector);
      const mask = new RegExp(`-webkit-mask-image: linear-gradient\\(to ${side}, ([^;]+)\\);`).exec(body)?.[1] ?? "";
      expect(mask, selector).not.toBe("");
      expect(body, selector).toContain(` mask-image: linear-gradient(to ${side}, ${mask});`);
      expect(stops(mask), selector).toEqual([
        { shows: Number((1 - 0.9).toFixed(2)), at: 30 },
        { shows: Number((1 - 0.35).toFixed(2)), at: null },
      ]);
      expect(body, selector).not.toMatch(/animation|transition/);
    }
  });

  it("calms the page under the card's foot by a mask too, never a shade over it (round 3 r3-21)", () => {
    // The sheet's shade there was the band's ground at nothing to 104px and
    // 78% from 190px: the page shows all of itself and then 22%.
    expect(band).toContain('<span aria-hidden className="today-readings-calm pointer-events-none absolute inset-0">');
    expect(band.indexOf("today-readings-calm")).toBeLessThan(band.indexOf("<img"));
    const body = rule(".today-readings-calm");
    const mask = /-webkit-mask-image: linear-gradient\(to bottom, ([^;]+)\);/.exec(body)?.[1] ?? "";
    expect(mask).toBe("rgb(0 0 0) 104px, rgb(0 0 0 / 0.22) 190px");
    expect(body).toContain(` mask-image: linear-gradient(to bottom, ${mask});`);
    expect(body).not.toMatch(/animation|transition/);
  });

  it("leaves the band of a saint with no words of his own as it is: its wash lies over no picture at a corner", () => {
    // His face fills the end 54% of the band and the wash is opaque up to 54%,
    // a little past where the face begins, and clear by 78%, so at the start
    // corners there is no picture under it and at the end corners nothing
    // over the face.
    expect(rail).toContain('className={cn("pointer-events-none absolute inset-y-0 end-0 w-[54%] overflow-hidden", row && "lg:w-[48%]")}');
    expect(rail).toContain('"pointer-events-none absolute inset-0 bg-gradient-to-r from-night-deep from-[54%] to-transparent to-[78%] rtl:bg-gradient-to-l",');
    // In Today's row on a computer (2.1, designs-2) the face is narrower and the wash longer, the same way round:
    // opaque up to where the face begins (100 - 48 = 52), clear by 80, so still no picture under it at a corner.
    expect(rail).toContain('row && "lg:from-[52%] lg:to-[80%]"');
  });
});

// The speaker beside his words (round 3 r3-21, the owner's pick A): the
// saint's words and the Desert Fathers' saying. His portrait fades into the
// band's ground by masks with the sheet's shade turned over, so nothing lies
// over the picture at a corner, on any side he stands.
describe("the speaker's portrait on a band", () => {
  const portrait = code("components/today/FacePortrait.tsx");
  const speaker = code("components/today/SpeakerBand.tsx");

  it("lays nothing over the portrait: two masks, one inside the other, and the band's own ground", () => {
    expect(portrait).toContain('side === "left" ? "today-face-left" : "today-face-right"');
    expect(portrait).toContain('<span className="today-face-foot absolute inset-0">');
    expect(portrait.match(/<img\b/g)?.length).toBe(1);
    expect(`${portrait}\n${speaker}`).not.toMatch(/bg-gradient-to-|\bfrom-night-deep\/|\bto-night-deep\//);
    expect(speaker).toContain('className="today-band relative isolate rounded-[18px] bg-night-deep text-start"');
  });

  it("cuts the band at its edge without making it a box that scrolls (gate 2.1-4, Back on Today)", () => {
    // overflow hidden let a scroll into view move all the band holds 86px inside a frame that stood still.
    const css = read("app/globals.css");
    const rule = css.slice(css.indexOf("\n.today-band {"), css.indexOf("}", css.indexOf("\n.today-band {")));
    expect(rule).toContain("overflow: hidden;");
    // Clip in a rule of its own: in one rule the minifier keeps the last overflow alone, and iOS 15 has no clip.
    expect(css).toMatch(/@supports \(overflow: clip\) \{\s*\.today-band \{\s*overflow: clip;\s*\}\s*\}/);
    expect(rule).not.toContain("overflow: clip");
    expect(speaker).not.toMatch(/today-band[^"]*\boverflow-hidden\b/);
  });

  it("fades him across with the shade's figures turned over, from the side he stands on", () => {
    // The shade was the ground at all of it to 55% of the band from his side,
    // then 86%, 52%, 20% and nothing at 59, 64, 69 and 74%.
    const shade = [
      { a: 1, at: 55 },
      { a: 0.86, at: 59 },
      { a: 0.52, at: 64 },
      { a: 0.2, at: 69 },
      { a: 0, at: 74 },
    ];
    for (const [selector, side] of [
      [".today-face-right", "right"],
      [".today-face-left", "left"],
    ]) {
      const body = rule(selector);
      const mask = new RegExp(`-webkit-mask-image: linear-gradient\\(to ${side}, ([^;]+)\\);`).exec(body)?.[1] ?? "";
      expect(mask, selector).not.toBe("");
      expect(body, selector).toContain(` mask-image: linear-gradient(to ${side}, ${mask});`);
      expect(stops(mask), selector).toEqual(shade.map((s) => ({ shows: Number((1 - s.a).toFixed(2)), at: s.at })));
      expect(body, selector).not.toMatch(/animation|transition/);
    }
  });

  it("and up from the foot, 28% there and all of him from a third of the way up", () => {
    const body = rule(".today-face-foot");
    const mask = /-webkit-mask-image: linear-gradient\(to top, ([^;]+)\);/.exec(body)?.[1] ?? "";
    expect(stops(mask)).toEqual([
      { shows: 0.28, at: null },
      { shows: 1, at: 32 },
    ]);
    expect(body).toContain(` mask-image: linear-gradient(to top, ${mask});`);
  });
});
