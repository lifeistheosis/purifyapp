import { describe, expect, it } from "vitest";

import { postalAddress } from "@/lib/email/identity";
import { renderMarketing } from "@/lib/email/marketing";
import { winbackBody } from "@/lib/email/templates/marketingBodies";

import { LEGAL_ADDRESS, LEGAL_NAME } from "../entity";

/**
 * The LLC's name and address in every email, exactly (his word, 2026-12-08:
 * "ensure its our exact address that listed and our accurate info for our llc
 * (IMPORTANT)", and "the address is 335 NE 51st St, Miami, FL 33137 ... its the
 * registered address"). The name is the one Mercury verified for the LLC's
 * accounts; the address is its registered address in Florida.
 */
describe("the LLC's name and address in every email", () => {
  it("is the registered address he gave, with its five-digit ZIP", () => {
    expect(LEGAL_ADDRESS).toBe("335 NE 51st St, Miami, FL 33137");
    expect(LEGAL_ADDRESS).toMatch(/, FL \d{5}$/);
  });

  it("is the legal name the bank verified", () => {
    expect(LEGAL_NAME).toBe("Purify Orthodox LLC");
  });

  it("prints the registered address whatever the server's old setting holds", () => {
    const before = process.env.EMAIL_POSTAL_ADDRESS;
    process.env.EMAIL_POSTAL_ADDRESS = "1 Old Street, Nowhere, FL 00000";
    try {
      expect(postalAddress()).toBe(LEGAL_ADDRESS);
      const email = renderMarketing(winbackBody({ wasPro: false }), "product_updates", "token", postalAddress()!);
      for (const part of [email.html, email.text]) {
        expect(part).toContain(LEGAL_ADDRESS);
        expect(part).toContain(LEGAL_NAME);
        expect(part).not.toContain("1 Old Street");
      }
    } finally {
      if (before === undefined) delete process.env.EMAIL_POSTAL_ADDRESS;
      else process.env.EMAIL_POSTAL_ADDRESS = before;
    }
  });
});
