// The fifty, 41 (his yes of 2026-12-14): the website's /pricing led a visitor with "Sign in to continue" and
// no price. The plans and their prices come first, read for a visitor under an anonymous id that buys
// nothing; the sign-in is asked at the moment of buying.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { buildCsp } from "@/lib/security/headers";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("the price before the sign-in on /pricing", () => {
  const web = read("lib/billing/revenuecatWeb.ts");
  const paywall = read("components/billing/WebPaywall.tsx");

  it("reads the plans for a visitor under an anonymous id, only when no account has configured the checkout", () => {
    expect(web).toMatch(/export async function getWebVisitorPackages\(\)[\s\S]*?if \(!Purchases\.isConfigured\(\)\) \{[\s\S]*?Purchases\.generateRevenueCatAnonymousAppUserId\(\)/);
    // An account's own id takes the checkout over when it signs in.
    expect(web).toContain("await Purchases.getSharedInstance().changeUser(supabaseUserId);");
  });

  it("shows a visitor the plans with their prices, and the button asks the sign-in", () => {
    expect(paywall).toMatch(/if \(!user\) \{[\s\S]*?const visitor = await getWebVisitorPackages\(\);[\s\S]*?setPhase\("signed-out"\);/);
    expect(paywall).toMatch(/phase === "signed-out" && firstPlan\(tier === "pro" \? proOffers : plusOffers\)\) \{[\s\S]*?<ReadyBottom[\s\S]*?router\.push\("\/signin\?next=\/pricing"\);/);
    // With no plans to show (no key, a failed read), the sign-in foot as before.
    expect(paywall).toContain('bottom = <SignedOutFoot place="web" />;');
  });

  it("leaves a visitor the sign-in when the shop never answers, not the app stores alone", () => {
    expect(paywall).toContain('setPhase((p) => (p !== "loading" ? p : readLocalSessionUser() ? "unavailable" : "signed-out"));');
  });

  it("asks only addresses that the pages' policy lists", () => {
    const connect = buildCsp("n").split("; ").find((d) => d.startsWith("connect-src "));
    const library = readFileSync(join(process.cwd(), "node_modules/@revenuecat/purchases-js/dist/Purchases.es.js"), "utf8");
    for (const host of ["https://api.revenuecat.com", "https://e.revenue.cat"]) {
      expect(library).toContain(`"${host}"`);
      expect(connect).toContain(` ${host}`);
    }
  });
});
