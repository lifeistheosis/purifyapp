// The Plus paywall as the owner locked it on 2026-10-27: round 10 merged,
// "kept by those it helps, then the features working, then the plans",
// refined as R2 (boards/purify-master/variants/10b-paywall.png). Built in
// components/billing/KeptPaywall.tsx and standing in two places: the upgrade
// sheet a lock opens (UpgradeModal.tsx) and the apps' screen (PlusPaywall.tsx).
//
// What a reader would notice if this broke: a feature on the paywall that the
// app does not have, or one named in English to a reader in Athens; the sheet
// opened by a lock that does not lead with that feature; a price the store
// never set; the small print, Restore purchases, Terms or Privacy gone from a
// screen that asks for money; a review nobody wrote; or yellow.
//
// The owner's second round on it (2026-10-28: the button's words, the renew
// line, the stores' reviews, the website's /pricing as R2, every line in 21
// languages) is held by paywallPlus2.test.ts beside this file.
//
// Drawn anew for the update notes' N72 (his words, 2026-12-31: "a revamped
// purify plus paywall page"). The order he locked had the library first; what
// a reader gets comes first now, each part shown (plusParts.test.ts). What R2
// says, sells and has to say is unchanged, and is what this file still holds.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { AMBIENCE_TRACKS } from "@/lib/ambience/ambience";
import { CHANT_SAVING } from "@/lib/chants/saving";
import { PLUS_ROWS, isPlusLock, plusRowsLedBy } from "@/lib/premium/plusRows";
import ROLES from "@/lib/looks/roles.json";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const code = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
/** Source with its comments taken out: a comment may say what the code may not. */
const bare = (p: string) =>
  code(p)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/^\s*\/\/.*$/gm, "");

const MESSAGES = path.join(ROOT, "lib/i18n/messages");
const CATALOGS = Object.fromEntries(
  fs
    .readdirSync(MESSAGES)
    .filter((f) => f.endsWith(".json"))
    .map((f) => [f.replace(/\.json$/, ""), JSON.parse(fs.readFileSync(path.join(MESSAGES, f), "utf8")) as Record<string, string>]),
);

const PAYWALL = [
  "components/billing/KeptPaywall.tsx",
  "components/billing/UpgradeModal.tsx",
  "components/billing/PlusPaywall.tsx",
  "components/billing/WebPaywall.tsx",
];

/**
 * The words the R2 build added, every one of them in every language. Its
 * button words, "Keep Purify free, join Plus" (plus.join, plus.joinPro), gave
 * way in round 2 to his pick B (plus.cta.*, paywallPlus2.test.ts).
 */
const NEW_KEYS = [
  "plus.kept.title",
  "plus.offline.name",
  "plus.mark.name",
  "plus.plan.yearly",
  "plus.plan.monthly",
  "plus.plan.save",
  "plus.plan.trialYearly",
  "plus.plan.trialMonthly",
  "plus.plan.billedYearly",
  "plus.plan.billedMonthly",
  "plus.fine.trialYear",
  "plus.fine.trialMonth",
  "plus.fine.year",
  "plus.fine.month",
  "plus.billedOnWeb",
  "plus.restore",
  "plus.restoring",
  "plus.restoreNone",
];

describe("the catalogs", () => {
  it("are all twenty-one", () => {
    expect(Object.keys(CATALOGS)).toHaveLength(21);
  });

  it("hold every word the paywall's features are said in", () => {
    for (const row of PLUS_ROWS) {
      for (const key of [row.title, row.name, row.body, row.keep].filter((k): k is string => k !== null)) {
        for (const [code, m] of Object.entries(CATALOGS)) {
          expect(m[key]?.trim(), `${code} ${key}`).toBeTruthy();
        }
      }
    }
  });

  it("hold the new words translated, never the English copied", () => {
    const en = CATALOGS.en;
    for (const key of NEW_KEYS) {
      expect(en[key], key).toBeTruthy();
      for (const [code, m] of Object.entries(CATALOGS)) {
        if (code === "en") continue;
        expect(m[key]?.trim(), `${code} ${key}`).toBeTruthy();
        expect(m[key], `${code} ${key} is the English`).not.toBe(en[key]);
      }
    }
  });

  it("keep the store's figures as places to fill, never as figures", () => {
    for (const key of NEW_KEYS) expect(CATALOGS.en[key], key).not.toMatch(/\d/);
    expect(CATALOGS.en["plus.fine.trialYear"]).toContain("{price}");
    expect(CATALOGS.en["plus.fine.trialYear"]).toContain("{trial}");
    expect(CATALOGS.en["plus.plan.save"]).toContain("{pct}");
  });
});

describe("the features, in depth", () => {
  it("lead with the one the lock was for, for every lock the sheet is opened with", () => {
    const src = code("components/billing/UpgradeModal.tsx");
    const union = /export type UpgradeFeature =([\s\S]*?);/.exec(src)?.[1] ?? "";
    const locks = [...union.matchAll(/"([a-z]+)"/g)].map((m) => m[1]).filter((n) => n !== "general");
    expect(locks).toContain("offline");
    for (const lock of locks) {
      expect(isPlusLock(lock), lock).toBe(true);
      expect(plusRowsLedBy(lock)[0].feature, lock).toBe(lock);
      expect(plusRowsLedBy(lock)).toHaveLength(PLUS_ROWS.length);
    }
    // The Premium button opens the sheet on "general": the order stands.
    expect(plusRowsLedBy("general")).toBe(PLUS_ROWS);
    expect(plusRowsLedBy(null)).toBe(PLUS_ROWS);
  });

  it("still say why the sheet opened: the lock's own headline, what it does, and what stays free", () => {
    for (const row of PLUS_ROWS) {
      if (row.feature === null) continue;
      expect(row.title, row.id).toBe(`plus.${row.feature}.title`);
      // Listen offline names chants while keeping one is Plus (1.9, item 8; lib/chants/saving.ts).
      const body = row.feature === "offline" && CHANT_SAVING === "plus" ? "plus.offline.bodyChants" : `plus.${row.feature}.body`;
      expect(row.body, row.id).toBe(body);
      expect(row.keep, row.id).toBe(`plus.${row.feature}.keep`);
    }
    const tiles = bare("components/billing/PlusParts.tsx");
    expect(tiles).toContain("{led && row.title ? t(row.title) : t(row.name)}");
    expect(tiles).toContain("{led ? t(row.body) : t(PART_LINES[row.id])}");
    expect(tiles).toContain('{led && row.keep ? <span className="ui-caption mt-2 block">{t(row.keep)}</span> : null}');
  });

  it("begin as the owner's mockup does, then what 1.8 added", () => {
    expect(PLUS_ROWS.slice(0, 6).map((r) => r.feature)).toEqual(["wordstudy", "palettes", "crossrefs", "journal", "offline", "ambience"]);
  });

  it("name each feature once", () => {
    expect(new Set(PLUS_ROWS.map((r) => r.id)).size).toBe(PLUS_ROWS.length);
  });

  it("show the new ambience by the names the ambience sheet gives its sounds, in its live look", () => {
    // r3-07 took the sounds out of the row, where they stood as a cloud of
    // pills, and into Ambience's preview, as the ambience sheet's own tiles
    // (lib/premium/__tests__/plusTry.test.ts).
    expect(AMBIENCE_TRACKS.map((t) => t.id)).toEqual(expect.arrayContaining(["peal", "sea", "wind"]));
    expect(bare("components/billing/plusTry/TryAmbience.tsx")).toContain("AMBIENCE_TRACKS.map");
    expect(bare("components/billing/KeptPaywall.tsx")).not.toContain("AMBIENCE_TRACKS");
  });

  it("each stand on the one ground, in the design's own roles: the part shown, and no color of its own written in", () => {
    // The owner's note 39 of build 80: "the A is black and everything else is gray". One ground for every tile's picture since
    // N72, and a look's own colors come from the look itself (components/settings/ReadingModePages.tsx), never from here.
    const tiles = bare("components/billing/PlusParts.tsx");
    expect(tiles).toContain('className={cn("pointer-events-none relative flex flex-col overflow-hidden bg-fill", wide && !low ? "min-h-[172px]" : "min-h-[132px]")}');
    for (const file of [tiles, bare("components/billing/KeptPaywall.tsx")]) {
      for (const hex of [ROLES.candlelight.page, ROLES.candlelight.ink]) expect(file).not.toContain(hex);
      expect(file).not.toMatch(/#[0-9a-f]{6}\b|bg-paper\/|text-paper\b/i);
    }
  });
});

describe("the plans, held at the bottom", () => {
  it("stay at the bottom of the sheet and above the apps' tab bar while the features scroll", () => {
    expect(bare("components/billing/UpgradeModal.tsx")).toMatch(/<PlansDock\s+className=\{cn\(\s*"sticky bottom-0 /);
    const screen = bare("components/billing/PlusPaywall.tsx");
    expect(screen).toContain('const HELD = "sticky z-10 mt-8 on-tab-bar [@media(max-height:600px)]:static";');
    expect(screen).toMatch(/<PlansDock\s+className=\{held\}\s+style=\{DOCK_BOTTOM\}/);
    expect(screen).toContain("var(--tab-bar-h, 0px)");
    // Not where they would take half the room or more: a phone on its side, or letters a quarter larger and up.
    expect(screen).toContain('return cn(HELD, large && "static", side && SIDE_CARD);');
  });

  // His word of 2026-11-30 on /pricing at 1680px: "the bottom takes up a lot of space and you cant
  // really see what's going on in the middle of the screen. ensure pc has a optimized design for this
  // one specifically". Drawn for his yes: docs/plans/v2.0/pricing-desktop/.
  it("stand beside the features on a computer, on the website alone, held under the bar and never over them", () => {
    const screen = bare("components/billing/PlusPaywall.tsx");
    // Both the list and a feature being tried, with the plans (or a word) as the side, and on the website alone.
    expect(screen).toContain('const wide = place === "web";');
    expect(screen.match(/<Beside wide=\{wide\}(?: trying)?>/g)).toHaveLength(2);
    expect(screen.match(/<Foot key="foot" wide=\{wide\}>/g)).toHaveLength(1);
    expect(screen).toMatch(/\{wordFirst \? foot : null\}[\s\S]*\{wordFirst \? null : foot\}/);
    // Two columns from lg up, and the phone's screen below it: every wrapper is `contents` there, and in the apps at every width.
    expect(screen).toContain('className={cn("contents", wide && "lg:grid lg:grid-cols-[minmax(0,600px)_380px]');
    expect(screen).toContain('className="contents lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-6 lg:block"');
    expect(screen).toContain("if (!wide) return <>{children}</>;");
    // In the card, the dock and the word where nothing is sold take its frame, and nothing is held to the bottom.
    expect(screen).toContain('const SIDE_CARD = "lg:static lg:mx-0 lg:mt-0 lg:rounded-[22px] lg:border-0 lg:bg-card');
    expect(screen).toMatch(/export function PaywallFoot[\s\S]{0,200}const side = useSideCard\(\);[\s\S]{0,800}side && SIDE_CARD/);
  });

  it("make the billed price the big number and the month it comes to the small one", () => {
    const dock = bare("components/billing/KeptPaywall.tsx");
    // Each plan says its own, since N72: both prices in sight, where only the chosen one's was.
    expect(dock).toContain('price: offer ? t(p === "yearly" ? "plus.perYear" : "plus.perMonth", { price: offer.price }) : null,');
    expect(dock).toContain('small: p === "yearly" && offer?.perMonth ? t("plus.perMonth", { price: offer.perMonth }) : null,');
    const face = dock.slice(dock.indexOf("function PlanFace("), dock.indexOf("function PlanChoice("));
    expect(face).toMatch(/text-\[17px\] font-bold[\s\S]{0,160}min-\[390px\]:text-\[20px\][\s\S]{0,80}\{price\}/);
    expect(face).toMatch(/ui-caption[\s\S]{0,120}\{small \? <span>\{small\}<\/span> : null\}/);
    // Both the store's: the price it bills, and the month as it works it out.
    expect(bare("lib/billing/revenuecat.ts")).toContain("pkg.product.pricePerMonthString");
    expect(bare("lib/billing/revenuecatWeb.ts")).toContain("base?.pricePerMonth?.formattedPrice");
  });

  it("carry no price, plan or trial written into the code", () => {
    for (const file of [...PAYWALL, "lib/billing/offers.ts", "lib/premium/plusRows.ts"]) {
      const src = bare(file);
      expect(src, file).not.toMatch(/[$€£]\s?\d/);
      expect(src, file).not.toMatch(/\d[.,]\d\d\s?(?:\$|€|£|USD|EUR)/);
      expect(src, file).not.toMatch(/71[.,]99|9[.,]99|6[.,]00|38[.,]99|4[.,]99/);
    }
  });

  it("buy the plan the reader chose, not always the year", () => {
    const sheet = bare("components/billing/UpgradeModal.tsx");
    expect(sheet).toContain('const pkg = plan === "yearly" ? pkgs.yearly : pkgs.monthly;');
    expect(sheet).not.toContain("pkgs.yearly ?? pkgs.monthly");
  });
});

describe("every legal line the paywall had", () => {
  const dock = bare("components/billing/KeptPaywall.tsx");
  const sheet = bare("components/billing/UpgradeModal.tsx");
  const screen = bare("components/billing/PlusPaywall.tsx");

  it("is in the held plans: the terms in the store's price, how it is billed, that it can be cancelled", () => {
    for (const key of ["plus.fine.trialYear", "plus.fine.trialMonth", "plus.fine.year", "plus.fine.month", "plus.billedThroughStore", "plus.billedOnWeb"]) {
      expect(dock, key).toContain(`"${key}"`);
    }
  });

  it("links Terms and Privacy, and Restore purchases where the store can restore", () => {
    // Each opens its text in a sheet over the plans (build 90 note 1, lib/legal/__tests__/legalSheet.test.ts).
    expect(dock).toMatch(/<LegalLink doc="terms"[\s\S]{0,120}t\("shop\.terms"\)/);
    expect(dock).toMatch(/<LegalLink doc="privacy"[\s\S]{0,120}t\("footer\.privacy"\)/);
    expect(dock).toContain('t("plus.restore")');
    expect(sheet).toContain("canRestore={isNative && canRestore}");
    expect(screen).toContain("onRestore={onRestore}");
    expect(screen).toMatch(/<LegalLink doc="terms"/);
    expect(screen).toMatch(/<LegalLink doc="privacy"/);
  });

  it("keeps what the apps' screen has always said around a purchase, now in every language", () => {
    expect(screen).toContain('"plus.screen.bothApple"');
    expect(screen).toContain('"plus.screen.bothGoogle"');
    // The EIKON Box's terms stand under Pro's rows, wherever those do (KeptPaywall, ProRows).
    expect(screen).toContain("<ProRows rows={PRO_SOLD_ROWS} />");
    expect(dock).toContain("{t(PRO_TERMS)}");
    expect(screen).toContain('t("ui.manageSubscription")');
    expect(screen).toContain('"plus.screen.billedApple"');
    expect(screen).toContain('"plus.screen.billedGoogle"');
    expect(screen).toContain('t("plus.screen.signedOut")');
  });

  it("keeps the sheet's own: its failure, the way to every plan, and no price where the store said none", () => {
    expect(sheet).toContain('t("plus.failed")');
    expect(sheet).toContain('t("plus.seeAllPlans")');
    expect(sheet).toContain("offers={canBuyHere ? offers : null}");
    expect(sheet).toContain('href={canBuyHere ? undefined : "/pricing"}');
  });
});

describe("kept by those it helps", () => {
  it("is the headline and the app's own line, under the library", () => {
    const hero = bare("components/billing/KeptPaywall.tsx");
    expect(hero).toContain('t("plus.kept.title")');
    expect(hero).toContain('t("plus.footer")');
  });

  it("quotes readers only in the stores' own words, never written into the paywall", () => {
    // Round 2 (2026-10-28) added the stores' reviews, from the one list
    // (lib/premium/paywallReviews.ts over lib/marketing/storeRatings.ts).
    for (const file of PAYWALL) {
      const src = code(file);
      expect(src, file).not.toMatch(/APP_REVIEWS|ReviewRow|testimonial/i);
    }
    expect(bare("components/billing/KeptPaywall.tsx")).toContain("paywallReviews()");
  });
});

describe("the look", () => {
  it("is black, white and grey: no gold, yellow or amber, and no lamp", () => {
    for (const file of PAYWALL) {
      const src = bare(file);
      expect(src, file).not.toMatch(/\b(?:text|bg|ring|border|from|to|via|shadow)-(?:amber|yellow|gold|premium)\b/);
      expect(src, file).not.toMatch(/Lampada/);
    }
  });

  it("lets every choice ease, and stand still where motion is turned down", () => {
    const css = code("app/globals.css");
    expect(css).toMatch(/\.paywall-choice \{\s*transition:/);
    expect(css).toMatch(/:where\(\[data-motion="reduce"\]\) \.paywall-choice \{\s*transition: none;/);
  });
});
