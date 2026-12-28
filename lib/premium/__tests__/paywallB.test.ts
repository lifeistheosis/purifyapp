// The paywall as the owner picked it, B of three (2026-10-19: "B is the
// best"), and his next note: "Make it so that you can scroll through all the
// different features, and you can click on each one and see what it does."
//
// What a reader would notice if this broke: gold back on a premium screen
// (he called even the antique gold "vibe coded yellow"), a free trial promised
// that the store will not give, or a feature poster that does nothing.

import fs from "node:fs";

import { describe, expect, it } from "vitest";

const code = (p: string) => fs.readFileSync(p, "utf8");

/** The premium surfaces: the kit, the apps' paywall, the sheet, Your plan, the web pages and the Plus cards. */
const SURFACES = [
  "components/premium/PremiumUI.tsx",
  "components/premium/FeatureShowcase.tsx",
  "components/premium/PlanScreen.tsx",
  "components/premium/PlanStatus.tsx",
  "components/billing/PlusPaywall.tsx",
  "components/billing/UpgradeModal.tsx",
  "components/billing/KeptPaywall.tsx",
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
    for (const file of ["components/billing/KeptPaywall.tsx", "components/premium/PlanScreen.tsx"]) {
      expect(code(file), file).toContain("src={ART.plus.webp}");
    }
    expect(fs.existsSync("public/art/plus.v2.webp")).toBe(true);
    // The library is dark: on the light palettes the page rises over its foot, or the headline is ink on black.
    expect(code("components/billing/KeptPaywall.tsx")).toContain('hidden [html[data-reading-mode=parchment]_&]:block" style={{ background: PAPER_RISES }}');
    expect(code("components/billing/PlusPaywall.tsx")).toContain("<KeptHero");
    expect(code("components/billing/UpgradeModal.tsx")).toContain("<KeptHero");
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

describe("the feature posters", () => {
  const showcase = code("components/premium/FeatureShowcase.tsx");

  it("each open, in the shared movable sheet, to say what the feature does", () => {
    expect(showcase).toContain('aria-haspopup="dialog"');
    expect(showcase).toContain("onClick={() => setAt(i)}");
    expect(showcase).toContain("<Sheet");
    expect(showcase).toContain("item.sub");
  });

  it("step to the posters on either side, so all of them can be read in turn", () => {
    expect(showcase).toContain("setAt(at - 1)");
    expect(showcase).toContain("setAt(at + 1)");
    expect(showcase).toContain("{at + 1} / {items.length}");
  });

  it("scroll sideways in a row that fades where it goes on", () => {
    expect(showcase).toContain("<ScrollRail");
  });

  it("stand on Your plan, where they also lead to the feature", () => {
    const plan = code("components/premium/PlanScreen.tsx");
    expect(plan).toMatch(/<FeatureShowcase[^>]*\bowned\b/);
  });

  it("gave way on the paywall to the features in depth (1.8, the owner's R2)", () => {
    // His locked design shows each feature with its working picture and what
    // it does as the reader scrolls, so nothing has to be opened to be read.
    // From round 3 of the fifteen screens the page shows each part as it
    // looks (components/billing/PlusParts.tsx); the sheet shows them too when
    // no lock leads it, and keeps the rows where a lock's own row leads.
    const paywall = code("components/billing/PlusPaywall.tsx");
    expect(paywall).toContain("<PlusParts");
    expect(code("components/billing/UpgradeModal.tsx")).toContain("<PlusFeatureRows");
    expect(code("components/billing/UpgradeModal.tsx")).toContain("<PlusParts");
    expect(paywall).not.toContain("<FeatureShowcase");
  });
});
