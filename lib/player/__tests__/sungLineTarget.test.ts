// Now Playing on a phone (components/player/NowPlayingSheet.tsx), from the
// gate's third run on /chants/, Play (the arbiter's word of 2026-11-11,
// 15:37 UTC):
//  - a verse of one line was a button 33.6px tall (24px at 1.4), under 44 to
//    a finger. The room between lines stands inside each line (2.2), so every
//    line is 44 or more to a finger and a tap anywhere goes to a line;
//  - in Arabic its top row stood by physical sides: Close and the save mark
//    were 8 to 11px off their mirror. They stand by start and end now.
// A chant's own page sings along the same way, and its lines are held the same.
// What a reader would notice if this broke: a line they tap to hear again
// that the finger misses, or, in Arabic, Close and the save mark out of line
// with the row they stand in.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
const css = read("components/player/sung-words.css").replace(/\/\*[\s\S]*?\*\//g, "");
/** A rule's body by its exact selector. */
const rule = (selector: string) => {
  const at = css.indexOf(`\n${selector} {`);
  return at < 0 ? "" : css.slice(at, css.indexOf("}", at));
};
const px = (body: string, prop: string) => Number(new RegExp(`\\b${prop}: ([\\d.]+)px;`).exec(body)?.[1] ?? Number.NaN);

describe("a line of the words, and Now Playing's top row", () => {
  it("is 44 or more to a finger everywhere the words are lit, and touches the next: no line's tap falls between two", () => {
    const line = rule("[data-sung-look] li[data-sung] > :is(button, div)");
    expect(px(line, "min-height")).toBeGreaterThanOrEqual(44);
    expect(line).toContain("width: 100%;");
    expect(line).toContain("touch-action: manipulation;");
    // The room round a line is inside it, so all of it goes there, and a line of one row still stands 44 tall.
    expect(line).toContain("padding-block: var(--sung-pad);");
    expect(css).not.toMatch(/li\[data-sung\][^{]*\{[^}]*margin/);
  });

  it("stands its top row by start and end, so the row mirrors in Arabic", () => {
    const sheet = read("components/player/NowPlayingSheet.tsx");
    const face = read("components/player/now-playing.css").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(sheet).not.toMatch(/(^|[\s"'`])-?[mp][lr]-[\d[]/m);
    // By start and end in its stylesheet too. The phone's own notch at its side is a side of the glass, whatever the language.
    expect(face.replace(/env\(safe-area-inset-(left|right)/g, "")).not.toMatch(/\b(left|right)\b/);
    // Close and ••• are the design's own round buttons, 44 to a finger, the row's edge as far out on one side as on the other.
    expect(sheet.match(/className="ui-icon"/g)).toHaveLength(2);
    expect(face).toMatch(/\.np-top \{[^}]*margin-inline: -10px;/);
    expect(sheet.match(/<SaveOffline src=\{audio\.src\} className="-me-2\.5" \/>/g)).toHaveLength(1);
  });
});
