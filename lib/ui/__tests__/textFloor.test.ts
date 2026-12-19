// Nothing a reader reads is smaller than 13px (2.1, the fifty, 4, his yes of 2026-12-14: "Nothing smaller
// than 13px"). The eyebrow and the caption sizes were 11 and 12; dozens of lines were written smaller
// still, at 10 to 12.5. The few kept below are labels inside a fixed shape or a drawing (a count in its
// badge, a verse number raised over its word, a bead's number, the web's names among its lines, the
// store pictures' drawn phone), where a larger size breaks the shape it sits in.

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = process.cwd();
const SMALL = /text-\[(\d+(?:\.\d+)?)px\]/g;

const KEPT: Record<string, { lines: string[]; why: string }> = {
  "components/marketing/storeBits.tsx": { lines: ["text-[9px]"], why: "the store pictures' drawn phone's status bar" },
  "components/saints/web/WebConstellation.tsx": { lines: ["NAME_CLASS", "TAG_CLASS"], why: "the names among the web's lines, sized to the drawing" },
  "components/saints/CenturyTimeline.tsx": { lines: ["tabular-nums"], why: "the century scale's ticks" },
  "components/share/PictureSheet.tsx": { lines: ["line-clamp-2", "data-look-name"], why: "a look's name under its swatch, in the grid" },
  "components/theology/FathersShelf.tsx": { lines: ["line-clamp-2"], why: "a Father's name under his portrait, in the shelf" },
  "components/search/SearchRows.tsx": { lines: ["line-clamp-2 font-sans text-[11px]", "search-count"], why: "a door's name in its tile, and its count in a badge" },
  "components/you/KeptShelf.tsx": { lines: ["line-clamp-2"], why: "a cover's line under it, in the shelf" },
  "components/you/KeptVerse.tsx": { lines: ["inline-grid h-4"], why: "a verse number in its small box" },
  "components/library/NewMarks.tsx": { lines: ["rounded-full bg-crimson", "data-new-mark"], why: "the New count and mark, in their badges" },
  "components/nav/NotificationsButton.tsx": { lines: ["rounded-full bg-crimson"], why: "the bell's count, in its badge" },
  "components/shop/CartFab.tsx": { lines: ["badge-bump"], why: "the cart's count, in its badge" },
  "components/shop/ShopBrowseControls.tsx": { lines: ["rounded-full bg-paper px-1"], why: "the filters' count, in its badge" },
  "components/shop/ShopSubTabs.tsx": { lines: ["badge-bump"], why: "a tab's count, in its badge" },
  "components/streak/PrayerRope.tsx": { lines: ["leading-none"], why: "a bead's number, on the bead" },
  "components/prayers/SignOfTheCrossFigure.tsx": { lines: ["size-[18px]"], why: "a step's number, in its circle" },
  "components/journal/SharedPageView.tsx": { lines: ["<sup"], why: "a verse number raised over its word" },
  "components/journal/PageBlocks.tsx": { lines: ["<sup"], why: "a verse number raised over its word" },
  "components/theology/StudyContents.tsx": { lines: ["path-node"], why: "a step's number, in its node on the path" },
  "components/councils/CouncilContents.tsx": { lines: ["path-node"], why: "a part's number, in its node, as a study's contents numbers it" },
  "components/theology/PathPlates.tsx": { lines: ["stepNumeral"], why: "a step's numeral, before its name" },
  "components/chants/ChantPlay.tsx": { lines: ["dock-line"], why: "the player bar's time, in the bar drawn at his yes" },
  "components/player/Transport.tsx": { lines: ["flex-col items-center"], why: "a word under the player's buttons" },
  "components/billing/plusTry/TryKit.tsx": { lines: ["rounded-pill border"], why: "a pill's word" },
  "components/billing/plusTry/TryAmbience.tsx": { lines: ["opacity-70"], why: "a sound's state, under its tile" },
  "components/billing/PlusMark.tsx": { lines: ["rounded-pill"], why: "the Plus mark beside a name" },
  "components/premium/PremiumUI.tsx": { lines: ["rounded-pill border"], why: "a plan's badge" },
  "components/billing/KeptPaywall.tsx": { lines: ["paywall-choice"], why: "a plan's choice chip" },
  "components/councils/CouncilFathers.tsx": { lines: ["whitespace-nowrap font-sans text-[10.5px]"], why: "a Father's chip" },
  "components/onboarding/ClergySteps.tsx": { lines: ["rounded-[4px] border"], why: "a step's tag, in its box" },
  "components/campaigns/CampaignPictures.tsx": { lines: ["absolute inset-x-0 bottom-0"], why: "a picture's name, over its tile" },
  "components/community/profile/ProfileBadges.tsx": { lines: ["w-full truncate"], why: "a badge's name, under it in the grid" },
  "components/settings/FirstFocus.tsx": { lines: ["absolute inset-x-2.5 bottom-2"], why: "a focus's name over its 90 by 110 picture, held to 4.5:1 by its wash" },
};

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return name === "__tests__" || name === "admin" || name === "owner" ? [] : files(full);
    return name.endsWith(".tsx") ? [full] : [];
  });
}

describe("a 13px floor for what a reader reads", () => {
  it("sets the eyebrow and the caption at 13px", () => {
    const css = readFileSync(join(ROOT, "app/globals.css"), "utf8");
    expect(css).toMatch(/--text-eyebrow: 13px;/);
    expect(css).toMatch(/--text-caption: 13px;/);
    expect(css).toMatch(/--text-detail: 13px;/);
  });

  it("writes no line smaller, but the labels kept in their shapes", () => {
    const under: string[] = [];
    for (const file of [...files(join(ROOT, "components")), ...files(join(ROOT, "app"))]) {
      const rel = relative(ROOT, file).split("\\").join("/");
      const kept = KEPT[rel]?.lines ?? [];
      readFileSync(file, "utf8")
        .split("\n")
        .forEach((line, i) => {
          for (const m of line.matchAll(SMALL)) {
            if (Number(m[1]) < 13 && !kept.some((k) => line.includes(k))) under.push(`${rel}:${i + 1} ${m[0]}`);
          }
        });
    }
    expect(under).toEqual([]);
  });

  it("keeps each kept label for a reason, and each still where it was", () => {
    for (const [file, { lines, why }] of Object.entries(KEPT)) {
      expect(why.length, file).toBeGreaterThan(10);
      const src = readFileSync(join(ROOT, file), "utf8");
      for (const line of lines) expect(src, `${file}: ${line}`).toContain(line);
    }
  });
});
