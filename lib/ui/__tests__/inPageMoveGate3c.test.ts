// Gate 3c's three in-page changes that moved content at once (Updates 85),
// each moved now in the house's way (lib/ui/inPageMove.ts; the owner's ruling
// of 2026-11-13: a change that moves content moves as a page switch does,
// and under reduced motion happens at once, which movePage does itself).
//
// What a reader would notice if this broke: Community's "Ask a Priest" would
// cut to its waiting rows and its questions land in one frame; a kept
// starter's passage would step down in one frame; Settings' Councils sheet
// would rise short and then leap up by its whole list.
//
// It cannot watch a transition (vitest runs with no browser). The check that
// does is the gate's motion walk (scripts/motion-walk.mjs) on the export.

import fs from "node:fs";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { aPost, en, uuid } from "@/lib/community/__tests__/drawn";
import { asked, community, freshServer, hold, server } from "@/lib/community/__tests__/screen";
import { closePage, control, here, settle, shows, tap } from "@/lib/community/__tests__/standIn";
import { FEED_FILTER_KEYS } from "@/lib/community/halves";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

beforeEach(freshServer);
afterEach(closePage);
/** Each change the browser was asked to picture, with the way to end it. */
let moves: { over: () => void }[] = [];
/** A browser that pictures a change inside a page, as the readers' own do. */
const pictures = () => {
  moves = [];
  const startViewTransition = (change: () => unknown) => {
    let over = () => {};
    const finished = new Promise<void>((resolve) => (over = resolve));
    moves.push({ over });
    void change();
    return { finished, ready: Promise.resolve(), skipTransition() {} };
  };
  Object.assign(here.doc, { startViewTransition });
};
/** Every move has ended, and any that waited for it. */
const rest = async () => {
  for (let known = -1; known !== moves.length; ) {
    known = moves.length;
    moves.forEach((m) => m.over());
    await settle();
  }
};

describe("Gate 3c's in-page cuts and jumps, each moved (Updates 85)", () => {
  it("Community's chips: each choice cross-fades the feed, and a tap on the one that is on, back to All, as well", async () => {
    // From 2.1 (note 44) the words and the filter button's menu are one row of chips, and every one of them moves.
    await community("/community/", pictures);
    const chips = here.doc.querySelectorAll(".ui-chip");
    expect(chips.map((c) => shows(c))).toEqual(["all", "questions", "discussion", "following", "scripture", "father"].map((id) => en[FEED_FILTER_KEYS[id as keyof typeof FEED_FILTER_KEYS]]));
    for (const chip of chips.slice(1)) {
      for (const on of ["true", "false"]) {
        const before = moves.length;
        await tap(chip);
        expect(chip.getAttribute("aria-pressed")).toBe(on);
        expect(moves.length, `${shows(chip)}, ${on}`).toBe(before + 1);
        await rest();
      }
    }
  });

  it("Ask a Priest's questions move in over its waiting cards, after the choice's move; a list that changes nothing is let be", async () => {
    server.posts = [aPost()];
    server.questions = [aPost({ id: uuid(2), category: "question", body: "A question of somebody's." })];
    const come = hold("category=question");
    await community("/community/", pictures);
    await tap(control(en["community.filterQuestions"]));
    expect(moves).toHaveLength(1);
    // They have come while the choice is still moving, and a second move would cut the first one short: they wait for it.
    come();
    await settle();
    expect(shows()).not.toContain("A question of somebody's.");
    moves[0].over();
    await settle();
    expect(moves).toHaveLength(2);
    expect(shows()).toContain("A question of somebody's.");
    moves[1].over();
    // Read again, with nothing new in it.
    await settle(20_000);
    expect(asked("category=question")).toHaveLength(2);
    expect(moves).toHaveLength(2);
    // And one with something new moves in like the first.
    server.questions = [aPost({ id: uuid(3), category: "question", body: "Another question." }), ...server.questions];
    await settle(20_000);
    expect(shows()).toContain("Another question.");
    expect(moves).toHaveLength(3);
  });

  it("Keep this gathering: the kept row is let down in the button's place and the passage glides", () => {
    const src = read("components/florilegium/StarterPage.tsx");
    const keep = src.slice(src.indexOf("function keep("), src.indexOf("return (", src.indexOf("function keep(")));
    expect(keep).toMatch(
      /movePage\(\s*\(\) => \{\s*try \{\s*const id = create\(t\(s\.nameKey\), starterReference\(s, bookName\(s\.book\)\)\);\s*for \(const item of starterItems\(s, bookName\(s\.book\)\)\) addItem\(id, item\);\s*\} finally \{\s*keeping\.current = false;\s*\}\s*\},\s*\{ grows: \[action\.current\] \},\s*\);/,
    );
    // One tap keeps once: the guard holds until the row stands, not only until the move is asked for.
    expect(keep).not.toContain(".finally(");
    expect(keep).toMatch(/if \(ok === false\) \{\s*keeping\.current = false;\s*upgrade\.open\("florilegium"\);\s*return;\s*\}/);
    expect(src).toMatch(/<div ref=\{action\} className="[^"]*" data-starter-action="" aria-live="polite">/);
  });

  it("the Councils sheet opens once its names have come, with its doors in it, and without them if they cannot come", () => {
    const sheet = read("components/reader/EarnSheet.tsx");
    expect(sheet).toContain('const wanted = goal === "councils" && !councils;');
    expect(sheet).toContain("if (!goal || wanted) return null;");
    expect(sheet).toMatch(/\(\) => \{\s*if \(live\) setCouncils\(\[\]\);\s*\},\s*\);/);
    expect(sheet).toContain('<Sheet open onClose={onClose} title={title} desktop bodyClassName="earn-sheet">');
    // Every card that opens it, Settings' row, the reading-mode page and the Bible's sheet, opens this one.
    for (const file of ["components/settings/ReadingModePages.tsx", "components/settings/ReadingModeGallery.tsx", "components/reader/settings/Looks.tsx"]) {
      expect(read(file), file).toContain("<EarnSheet goal={goal} locked={locked} onClose={() => setGoal(null)} />");
    }
  });
});
