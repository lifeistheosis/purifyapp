// Three things on Today that jumped in one frame (the gate's motion walk on Android 124, run 53229448159, January 2, 2027),
// one that cut to black (the same walk, on the next build), and the answers on the verse to learn, which no walk taps. Each of these
// fails on the code before it. What a browser sees of them is measured by docs/plans/update-notes/system/checks/jumps.mjs and
// turns.mjs, on an export.

import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { SaintFace } from "@/components/today/SaintFace";

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), file), "utf8");
/** A file's code without its notes. */
const code = (file: string) => read(file).replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, "");

describe("nothing on Today jumps", () => {
  it("coming back: the saint's picture takes no row of its plate, so the cross stands in its middle from the first frame", () => {
    const html = renderToStaticMarkup(
      createElement(SaintFace, { picture: { kind: "cover", src: "/covers/one.jpg", avif: "/covers/one.avif", fallback: "/saints/icons/one.jpg", focusY: 20 } as Parameters<typeof SaintFace>[0]["picture"] }),
    );
    // A <picture> that is `contents` hands its parts to the plate, a grid: a bare <source> was a part of it.
    expect(html).toContain('<picture class="contents">');
    const sources = html.match(/<source[^>]*>/g) ?? [];
    expect(sources).toHaveLength(1);
    for (const s of sources) expect(s).toContain('class="hidden"');
  });

  it("Listen: the line that says it needs a connection is let down, and the page makes room", () => {
    const screen = code("components/today/FirstScreen.tsx");
    const sets = screen.match(/setUnheard\(/g) ?? [];
    expect(sets).toHaveLength(1);
    expect(screen).toMatch(/glide\(\(\) => setUnheard\(none\), \{ moves: partsAfter\(part\.current\), opens: \(\) => \[part\.current\?\.querySelector\("\.tf-unheard"\)\] \}\)/);
  });

  it("Save: the card that asks the verse from memory is let down under it, and folds away when the verse is let go", () => {
    const acts = code("components/today/VerseCardActions.tsx");
    // Every change of what is kept is made inside the one that moves.
    const toggle = acts.slice(acts.indexOf("function toggleFav()"), acts.indexOf("async function copyLink()"));
    const moved = [...toggle.matchAll(/inPlace\(\(\) => \{([\s\S]*?)\n {6}\}\);/g)].map((m) => m[1]).join("\n");
    for (const change of ["writeAll(", "keepText(", "setFav("]) {
      const all = toggle.split(change).length - 1;
      expect(all, change).toBeGreaterThan(0);
      expect(moved.split(change).length - 1, `${change} outside the move`).toBe(all);
    }
    expect(acts).toContain('glide(change, { moves: partsAfter(acts.current), opens: () => [document.querySelector("[data-learn-card]")] })');
    // The card the move looks for is the one Today draws.
    expect(code("components/today/RememberCard.tsx")).toMatch(/<section [^>]*data-learn-card=""/);
  });

  it("I know it, and Not yet: the verse's card comes to its new height, and what stands after it makes room", () => {
    const card = code("components/today/RememberCard.tsx");
    // On the card itself: the answer and all that it changes are made inside the one that moves.
    const reply = card.slice(card.indexOf("onReply={(knew) => {"), card.indexOf("onLocked={"));
    const [, moved, parts] = /movePage\(\s*\(\) => \{([\s\S]*?)\n {12}\},\s*\{([^}]*)\},\s*\);/.exec(reply) ?? [];
    for (const change of ["setKnewKey(", "answer(", "setFinished("]) {
      expect(reply.split(change).length - 1, change).toBe(1);
      expect(moved, `${change} outside the move`).toContain(change);
    }
    expect(parts).toContain("grows: [card.current], glides: [...piecesBefore(card.current), ...partsAfter(card.current), ...stuckOver(card.current)]");
    // In the sheet over it: the card behind changes too, and on a tablet and a computer that page is seen beside the sheet.
    expect(code("components/learn/LearnSheets.tsx")).toContain("glide(change, { moves: [...piecesBefore(card?.current), ...partsAfter(card?.current)], opens: () => [card?.current] })");
    expect(code("components/learn/Practise.tsx")).toMatch(/settle\(\(\) => \{\s*const entry = answer\(/);
    expect(code("components/learn/LearnSheet.tsx")).toContain("onDaily={() => settle(() => choose(null))}");
    for (const file of ["components/today/RememberCard.tsx", "components/you/KeptVerse.tsx"]) expect(code(file), file).toContain("useLearnSheets({ card })");
  });

  it("Begin, on the card of the question that was skipped: its screen comes up over Today by a fade, as the first steps do", () => {
    const screen = code("components/onboarding/RoadCards.tsx");
    expect(screen.slice(screen.indexOf("data-second-chance"), screen.indexOf("<WhereFromSky"))).toContain('${exiting ? "ob-exit" : "fs-in"}');
    expect(code("components/onboarding/first/FirstSteps.tsx")).toContain('"fs-in fixed inset-0');
  });
});
