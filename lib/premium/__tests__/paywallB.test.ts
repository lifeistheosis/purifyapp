// The paywall as the owner picked it, B of three (2026-10-19: "B is the
// best"), and his next note: "Make it so that you can scroll through all the
// different features, and you can click on each one and see what it does."
//
// What a reader would notice if this broke: gold back on a premium screen
// (he called even the antique gold "vibe coded yellow"), a free trial promised
// that the store will not give, or a part of Plus that does nothing when it is
// tapped. The posters that answered his note in 1.7.2 (FeatureShowcase.tsx)
// are the tiles of the update notes' N72 (components/billing/PlusParts.tsx):
// scrolled through, each one opens, and each leads on to the next.

import fs from "node:fs";

import { describe, expect, it } from "vitest";

const code = (p: string) => fs.readFileSync(p, "utf8");

/** The premium surfaces: the kit, the apps' paywall, the sheet, Your plan, the web pages and the Plus cards. */
const SURFACES = [
  "components/premium/PremiumUI.tsx",
  "components/premium/PlanCards.tsx",
  "components/premium/PlanScreen.tsx",
  "components/premium/PlanStatus.tsx",
  "components/billing/PlusPaywall.tsx",
  "components/billing/UpgradeModal.tsx",
  "components/billing/KeptPaywall.tsx",
  "components/billing/PlusParts.tsx",
  "components/billing/WebPaywall.tsx",
  "app/(app)/pricing/page.tsx",
  "app/(app)/premium/page.tsx",
  "components/community/CommunitySide.tsx",
  "components/community/profile/ProfileEditor.tsx",
  // r3-07 A: each Plus feature tried in the Plus page, and its frame.
  "components/billing/PlusTry.tsx",
  ...fs
    .readdirSync("components/billing/plusTry")
    .filter((f) => /\.tsx?$/.test(f))
    .map((f) => `components/billing/plusTry/${f}`),
];

describe("the premium surfaces", () => {
  it("wear no gold: no gold classes, no gold hex, no gold star or check", () => {
    const GOLD = [
      /\bpremium-cta\b/,
      /\bpremium-gold-text\b/,
      /\b(?:text|bg|ring|border|decoration|from|to|via)-premium\b/,
      /rgba\(201,\s*162,\s*90/,
      /#c9a25a/i,
      /\bGoldStar\b/,
      /\bGoldCheck\b/,
    ];
    for (const file of SURFACES) {
      const src = code(file);
      for (const gold of GOLD) expect(src, `${file}: ${gold}`).not.toMatch(gold);
    }
  });

  it("draw our own library, which the apps carry, not a picture they must fetch", () => {
    // The paywall's two places draw it through KeptPaywall (1.8, R2). It took the place of the scribe of St Prochorus's
    // icon, held in Venice, in 2.1 (his yes, 2026-12-27). The icon stays where it is not selling anything: Community's
    // compose sheet and the last card of the first steps, so its file stays too.
    expect(fs.existsSync("public/premium/scribe.v1.webp")).toBe(true);
    for (const file of SURFACES) expect(code(file), file).not.toContain("/premium/scribe");
    // Drawn once, in the card that says why Plus exists, and that card stands on each: nothing is written over the picture since
    // N72, where the page's own ground rose over its foot so a light look's headline would not be ink on black.
    expect(code("components/billing/KeptPaywall.tsx")).toContain("src={ART.plus.webp}");
    expect(code("components/billing/KeptPaywall.tsx")).not.toContain("PAGE_RISES");
    expect(fs.existsSync("public/art/plus.v2.webp")).toBe(true);
    for (const file of ["components/premium/PlanScreen.tsx", "components/billing/PlusPaywall.tsx", "components/billing/UpgradeModal.tsx"]) {
      expect(code(file), file).toContain("<KeptCard");
    }
    // A carried picture: the export keeps it (scripts/native-build.mjs sets aside only the streamed folders).
    expect(code("scripts/native-build.mjs")).not.toMatch(/\["public", "(?:premium|art)"\]/);
  });
});

describe("the apps' paywall", () => {
  it("says a free trial only in the store's own words", () => {
    // Its comments may name the trial; its code may not.
    const paywall = code("components/billing/PlusPaywall.tsx").replace(/^\s*\/\/.*$/gm, "");
    expect(paywall).toContain("freeTrialPeriod(pkgs.yearly)");
    expect(paywall).not.toMatch(/["'`]7 days/);
    // 1.8 (R2): the held plans say it from the store's period, in the
    // reader's language, and only when the store granted one.
    const dock = code("components/billing/KeptPaywall.tsx").replace(/^\s*\/\/.*$/gm, "");
    expect(dock).toContain("chosen?.trial ? trialWords(chosen.trial, tn, locale) : null");
    expect(dock).not.toMatch(/["'`]7 days/);
  });

  it("names the store a reader will be billed by, in the reader's language", () => {
    const paywall = code("components/billing/PlusPaywall.tsx");
    expect(paywall).toContain('return nativePlatform() === "ios";');
    expect(paywall).toContain('onAppStore() ? "plus.screen.billedApple" : "plus.screen.billedGoogle"');
    expect(paywall).not.toMatch(/Secure billing through Google Play/);
  });
});

describe("the parts of Plus, scrolled through and opened", () => {
  const tiles = code("components/billing/PlusParts.tsx");
  const tryIt = code("components/billing/PlusTry.tsx");

  it("each open from the whole tile, into the part itself, working", () => {
    expect(tiles).toContain("<button type=\"button\" onClick={(e) => onTry(row.id, e.currentTarget)} data-plus-try-open={row.id} className={TILE}>");
    for (const file of ["components/billing/PlusPaywall.tsx", "components/premium/PlanScreen.tsx", "components/billing/UpgradeModal.tsx"]) {
      expect(code(file), file).toMatch(/<PlusParts [^>]*onTry=\{tryer\.start\}/);
    }
  });

  it("lead from one on to the next, so all of them can be read in turn", () => {
    expect(tryIt).toMatch(/onNext\(next\.id\)/);
    for (const file of ["components/billing/PlusPaywall.tsx", "components/premium/PlanScreen.tsx", "components/billing/UpgradeModal.tsx"]) {
      expect(code(file), file).toContain("onNext={tryer.start}");
    }
  });

  it("stand whole on the page, one under another, and never in a row to be slid past", () => {
    // The fourteen posters stood in a row that scrolled sideways, one of them in sight at a time.
    expect(tiles).not.toContain("<ScrollRail");
    expect(tiles).toContain('<ul className={cn("grid gap-3", !large && "grid-cols-2", className)}');
  });

  it("open on Your plan as the member's own, with the way to the real thing", () => {
    const plan = code("components/premium/PlanScreen.tsx");
    expect(plan).toContain("const tryer = usePlusTry(null, list, true);");
    expect(plan).toMatch(/<PlusTryPage\s+owned\b/);
  });
});
