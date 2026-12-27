// What the model says, held to its shape: whole counts, nothing below zero, the largest market first.
//
// To read its answers, on your own machine only:
//   PRINT_MODEL=1 npx vitest run lib/owner/__tests__/modelOutput.test.ts --disable-console-intercept
// It prints nothing by itself, and never on a build server.

import { describe, expect, it } from "vitest";
import { SCENARIOS, project, localizationLift } from "../projection";

const asked = process.env.PRINT_MODEL === "1" && !process.env.CI && !process.env.GITHUB_ACTIONS;
const say = (line: string) => {
  if (asked) console.log(line);
};

const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const pct = (n: number) => (n * 100).toFixed(2) + "%";

describe("what the model currently says", () => {
  it("gives every scenario whole answers, the largest market first", () => {
    for (const key of ["conservative", "moderate", "aggressive"] as const) {
      const p = project(SCENARIOS[key]);
      for (const [name, n] of Object.entries(p.totals)) {
        expect(Number.isFinite(n) && n >= 0, `${key}: ${name} is a number, and not below zero`).toBe(true);
      }
      expect(p.markets.length, `${key}: it has markets`).toBeGreaterThan(2);
      const revenues = p.markets.map((m) => m.annualRevenueUsd);
      expect(revenues.every((n, i) => i === 0 || n <= revenues[i - 1]), `${key}: the largest market first`).toBe(true);
      const sum = revenues.reduce((a, b) => a + b, 0);
      expect(Math.abs(sum - p.totals.annualRevenueUsd) < 1, `${key}: the markets add up to the total`).toBe(true);

      say(`\n  ${key.toUpperCase()}`);
      say(`    addressable      ${Math.round(p.totals.addressable).toLocaleString("en-US")}`);
      say(`    installs         ${Math.round(p.totals.installs).toLocaleString("en-US")}`);
      say(`    subscribers      ${Math.round(p.totals.subscribers).toLocaleString("en-US")}`);
      say(`    annual revenue   ${usd(p.totals.annualRevenueUsd)}`);
      say(
        `    penetration      ${pct(p.penetration.purify)} vs comparable ${pct(p.penetration.comparable)}` +
          `  =  ${p.penetration.ratio.toFixed(2)}x deeper`,
      );
      say(
        `    top three        ${p.markets
          .slice(0, 3)
          .map((m) => `${m.market.name} ${usd(m.annualRevenueUsd)}`)
          .join("  |  ")}`,
      );
    }
  });

  it("says what each language is worth, and none takes anything away", () => {
    const ids = ["russia", "ukraine", "romania", "greece", "serbia", "bulgaria", "georgia", "levant"];
    const rows = ids
      .map((id) => localizationLift(id, SCENARIOS.moderate))
      .sort((a, b) => b.deltaAnnualRevenueUsd - a.deltaAnnualRevenueUsd);
    expect(rows.map((r) => r.marketId).sort()).toEqual([...ids].sort());
    for (const r of rows) {
      const right = Number.isFinite(r.deltaAnnualRevenueUsd) && r.deltaAnnualRevenueUsd >= 0 && r.deltaSubscribers >= 0;
      expect(right, `${r.marketId}: a language adds, or adds nothing`).toBe(true);
    }

    say("\n  LOCALIZATION LIFT, moderate case, one at a time");
    for (const r of rows) {
      say(
        `    ${r.marketId.padEnd(9)} ${usd(r.deltaAnnualRevenueUsd).padStart(12)}  ` +
          `(+${Math.round(r.deltaSubscribers).toLocaleString("en-US")} subscribers)`,
      );
    }
  });
});
