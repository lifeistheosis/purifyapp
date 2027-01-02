// The computer's wide paywall (2.0; his word of 2026-11-29: "lets add a custom bigger optimized paywall design for desktop";
// docs/plans/v2.0/paywall-desktop.md). Fails on the code before it: the sheet was a phone's width on every screen.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const sheet = read("components/billing/UpgradeModal.tsx");

describe("the paywall on a computer", () => {
  it("is wide and centred, from the large screen up, and never once Plus is bought", () => {
    expect(sheet).toContain('!done && "lg:max-w-[1000px] lg:h-[min(700px,calc(100%-3rem))] lg:max-h-none lg:bottom-[max(1.5rem,calc(50%-350px))]"');
  });

  it("stands in two columns: why and the plans on the left, the features and reviews on the right, scrolling on their own", () => {
    expect(sheet).toContain("lg:grid lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)_auto]");
    expect(sheet).toContain('<KeptCard fills className="hidden lg:col-start-1 lg:row-start-1 lg:flex" />');
    expect(sheet).toContain("lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:min-h-0 lg:overflow-y-auto");
    expect(sheet).toContain("lg:static lg:col-start-1 lg:row-start-2");
  });

  it("keeps the plans whole at any height: the picture takes what they leave", () => {
    const card = read("components/billing/KeptPaywall.tsx");
    expect(card).toContain('fills && "flex min-h-0 flex-col"');
    expect(card).toContain('fills ? "min-h-0 flex-1 object-[50%_70%]" : "h-auto"');
  });

  it("leaves the phone's sheet to the parts and the plans: the library follows the parts there, and the plans are held at the foot", () => {
    expect(sheet).toContain('<KeptCard className="mt-8 lg:hidden" />');
    expect(sheet).toMatch(/<PlansDock\s+className=\{cn\(\s*"sticky bottom-0 z-10 -mx-5 mt-5 \[@media\(max-height:600px\)\]:static lg:static /);
  });
});
