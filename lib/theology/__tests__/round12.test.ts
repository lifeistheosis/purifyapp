// Suggestions round 12 (2.1), his yes of 2026-12-20 (docs/plans/v2.1/suggestions/round-12.md,
// "His answers"): item 9, Theology names the step in hand once, with no card inside its card; items 14
// and 15 on History and the Councils, the page's name as its title and one quiet line, not a paragraph.
//
// What a reader would notice if this broke: "The Holy Trinity" three times at the top of Theology, a
// card set inside a card, or a small label over a slogan where the page's name should be.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const code = (f: string) => read(f).replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

describe("round 12, item 9: Theology's step in hand, once", () => {
  const hub = code("components/theology/TheologyHub.tsx");
  const card = hub.slice(hub.indexOf("function WhereYouLeftOff"), hub.indexOf("function NextRow"));

  it("says the read in hand on the card's own line, and sets no card inside the card", () => {
    expect(card).toContain('t("readingsFlow.of", { n: step.n, total: steps.length })');
    expect(card).toContain("<ReadMeta read={read} progress={progress} />");
    expect(card).not.toContain("<NextRow");
  });
});

describe("round 12, items 14 and 15: History and the Councils", () => {
  it("make the page's name the title, with no label over it", () => {
    const councils = code("app/(app)/councils/page.tsx");
    expect(councils).toMatch(/<h1 id="councils-title"[^>]*>\s*<T k="councils.eyebrow" \/>\s*<\/h1>/);
    expect(councils).not.toContain('<T k="councils.h1" />');
    const history = code("app/(app)/history/page.tsx");
    expect(history).toMatch(/id="history-title"[\s\S]{0,200}<T k="nav.discoverMenu.history" \/>\s*<\/h1>/);
    // Since 2.2 (N16) its one line stands under the name, and no label over it.
    expect(history.indexOf('<T k="study.history.lead" />')).toBeGreaterThan(history.indexOf('<T k="nav.discoverMenu.history" />'));
  });

  it("open on one quiet line, not a paragraph", () => {
    expect(code("app/(app)/councils/page.tsx")).not.toContain('<T k="study.beyondTheSevenTheEarly" />');
    const history = code("app/(app)/history/page.tsx");
    expect(history.match(/<p[\s>]/g)).toHaveLength(1);
    expect(history).not.toContain('<T k="study.theHistoryTheSourcesAnd" />');
  });
});
