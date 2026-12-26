// Your plan for Plus that was given (his note 6, 2026-12-25: "make sure that system's fully set up and whatever they see
// actually looks good"). Until 2.1 a gift's reader read "Renews on" over the day their gift ends, though nothing renews.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { PlanView } from "@/components/premium/PlanScreen";
import type { ClientPlan } from "@/lib/entitlements/client";

const plan = (source: string, plusUntil = "2027-03-25T16:00:00.000Z"): ClientPlan => ({ tier: "plus", plusUntil, proUntil: null, source, supporter: false });
const words = (p: ClientPlan) =>
  renderToStaticMarkup(createElement(MessagesProvider, { locale: "en" } as Parameters<typeof MessagesProvider>[0], createElement(PlanView, { plan: p })))
    .replace(/<[^>]+>/g, "|")
    .replace(/\|+/g, "|");

describe("Your plan", () => {
  it("says when a gift ends, once, and never that it renews", () => {
    const gift = words(plan("gift"));
    expect(gift).toContain("|Gift|Until March 25, 2027|");
    expect(gift.match(/\|Gift\|/g)).toHaveLength(1);
    expect(gift).not.toMatch(/Renews|Access via/);
    // A member who pays reads "gift" here from the day they open one to their next renewal, and must find the way to manage it.
    expect(gift).toContain("|Manage subscription|");
    // The thanks are for Plus we gave with thanks, not for a gift.
    expect(gift).not.toContain("Complimentary");
  });

  it("keeps what each other plan said", () => {
    const paid = words(plan("google"));
    expect(paid).toContain("|Access via|Google Play|Renews on|March 25, 2027|");
    expect(paid).toContain("|Manage subscription|");
    const comp = words(plan("comp", "2099-01-01T00:00:00.000Z"));
    expect(comp).toContain("|Complimentary|No expiry|");
    expect(comp).not.toMatch(/Renews|Manage subscription|Access via/);
  });
});
