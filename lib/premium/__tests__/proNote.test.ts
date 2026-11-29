import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

/**
 * The EIKON Box's terms under the Pro card on /premium (where /plan sends a
 * reader without a plan) read at 4.5:1 on every palette. Written at 40
 * percent of the ink, under every palette's lift, they measured 2.31:1 on
 * Light and 3.82:1 on Dark (the Themes chat, 2026-11-10); at 45, the faintest
 * share the palettes' own rules lift to 4.5:1 (lib/ui/__tests__/
 * faintText.test.ts holds that arithmetic), they stay the page's small print.
 */
describe("the Pro card's note", () => {
  it("is written at a share the palettes lift", () => {
    const page = fs.readFileSync(path.join(process.cwd(), "app/(app)/premium/page.tsx"), "utf8");
    // Said from the catalog (the Plus page in every language, 2026-11-10).
    const cls = /<p className="([^"]*)"><T k=\{PRO_TERMS\} \/><\/p>/.exec(page)?.[1] ?? "";
    expect(cls, "the note's paragraph").not.toBe("");
    const share = Number(/(?:^|\s)text-paper\/(\d+)(?:\s|$)/.exec(cls)?.[1]);
    expect(share).toBeGreaterThanOrEqual(45);
  });
});

/**
 * The Pro card's ribbon ("Most complete") stands in the card's far corner in
 * every language: placed from its end, so Arabic mirrors it (checkMock's
 * mirror check found it placed from the right, 2026-11-10).
 */
describe("the Pro card's ribbon", () => {
  it("is placed from the card's end, not its right", () => {
    // The cards moved to their own file with the 2.0 redesign (docs/plans/v2.0/pricing-revamp.md).
    const page = fs.readFileSync(path.join(process.cwd(), "components/premium/PlanCards.tsx"), "utf8");
    // Since 2.0 the ribbon is the chip beside Pro's name, in the flow of the words, so it mirrors with
    // them in Arabic, as Plus's does; in the corner it broke "Purify Pro" in two in the narrower card.
    expect(page).toContain('<PlanHead name={<T k="profile.badge.pro" />} badge={<T k="premium.proRibbon" />} />');
    expect(page).not.toMatch(/(?:^|[\s"])(?:left|right)-\d/);
  });
});
