// Gate 2.1-3, finding C (docs/handoffs/gate-2.1-3-walks/FINDINGS.md): with motion reduced, Plus on six screens drew
// the sheet's Word study twice. Its Greek, John 1:1, was kept two lines' room on a phone, and took three (97.6px at 360
// and 375px in Cardo, and at 390px on the gate's runner): as the chapter's file and then its face arrived, "Λόγος." was
// drawn at the end of a line and again at the start of the next, and everything under it moved 33px. With motion on,
// the sheet's slide hid it. Now the verse is kept three lines' room, in the middle of it, and drawn once its face is
// ready (or after a second and a half without it). The tile of the update notes' N72 draws it by the same rule.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const parts = fs.readFileSync(path.join(process.cwd(), "components/billing/PlusParts.tsx"), "utf8");
const specimen = parts.slice(parts.indexOf("function WordPicture("), parts.indexOf("function WordPicture(") + 2400);

describe("the Word study's picture holds its verse's room", () => {
  it("keeps three lines' room on a phone, the verse in the middle of it", () => {
    expect(specimen).toMatch(/<span className="flex min-h-\[4\.5em\] flex-col justify-center text-\[22px\] leading-\[1\.5\] sm:min-h-\[3em\]">/);
    // Three lines of 1.5em: the room John 1:1 takes at 360 to 434px; two from 640 up.
    expect(4.5 / 1.5).toBe(3);
  });

  it("draws the Greek once, in its own face, and never first in the face's stand-in", () => {
    expect(specimen).toContain("const faceReady = useFaceFor(line);");
    expect(specimen).toMatch(/<span lang="grc" dir="ltr" style=\{GREEK\} className=\{cn\("block text-ink", !faceReady && "invisible"\)\}>/);
    const hook = parts.slice(parts.indexOf("function useFaceFor("), parts.indexOf("function WordPicture("));
    // The face alone: with its local() stand-in in the list, the load rejects at once where Times New Roman is absent.
    expect(hook).toContain('familyOf("--font-greek")?.split(",")[0]?.trim()');
    expect(hook).toMatch(/fonts\.load\(`22px \$\{family\}`, words\)\.then\(done, done\)/);
    // Never held for good: a face that never comes leaves the words drawn in what there is.
    expect(hook).toMatch(/window\.setTimeout\(done, 1500\)/);
  });
});
