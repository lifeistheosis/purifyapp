// In a build for Ven's own phone, whose account has Plus: the page that sells Plus as a reader without it meets it
// (components/billing/AsNewReader.tsx). What would go wrong without this file: a store's build shows a price that no store
// said, or a button on that page buys something.

import fs from "node:fs";
import path from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { getMessages } from "@/lib/i18n";

const read = (rel: string) => fs.readFileSync(path.join(process.cwd(), rel), "utf8");

/** Whether this build has a way to the page: what the hook gives to a screen that uses it. */
async function wayIn(testBuild: string): Promise<boolean> {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_TEST_BUILD", testBuild);
  const { useAsNewReader } = await import("@/components/billing/useAsNewReader");
  const Screen = () => createElement("p", null, useAsNewReader().open ? "a way in" : "none");
  return renderToStaticMarkup(createElement(Screen)).includes("a way in");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("the page that sells Plus, as a reader without it meets it", () => {
  it("has its way in from a build for his own phone alone", async () => {
    expect(await wayIn("1")).toBe(true);
    for (const other of ["", "0"]) expect(await wayIn(other), other).toBe(false);
    // And no screen draws the way to it, or the page, but through that hook.
    for (const file of ["components/premium/PlanScreen.tsx", "components/billing/PlusPaywall.tsx"]) {
      expect(read(file), file).toContain("const asNew = useAsNewReader();");
      expect(read(file), file).not.toContain("/AsNewReader\"");
    }
  });

  it("asks no store and buys nothing: every button of it says so", () => {
    const src = read("components/billing/AsNewReader.tsx");
    expect(src).not.toMatch(/revenuecat|supabase|apiFetch|purchase\(/i);
    expect(src).toContain('const say = () => setNote("test");');
    expect(src).toContain("onSubscribe={say} onRestore={say} onManage={say}");
    expect(read("components/billing/PlusPaywall.tsx")).toContain('t("plusNew.asNewNote")');
  });

  it("shows the prices as they are approved, with the yearly plan's free days", async () => {
    const { AsNewReader } = await import("@/components/billing/AsNewReader");
    const { MessagesProvider } = await import("@/components/i18n/MessagesProvider");
    const { PREMIUM_PLAN_EN } = await import("@/lib/premium/plans");
    const html = renderToStaticMarkup(createElement(MessagesProvider, { locale: "en", messages: getMessages("en") } as Parameters<typeof MessagesProvider>[0], createElement(AsNewReader)));
    for (const said of [PREMIUM_PLAN_EN.plusPriceYearly, PREMIUM_PLAN_EN.plusPriceMonthly]) {
      const price = /\$[\d.]+/.exec(said)?.[0];
      expect(price, said).toBeTruthy();
      expect(html, said).toContain(price);
    }
    expect(html).toContain("Start 7 days free");
  });
});
