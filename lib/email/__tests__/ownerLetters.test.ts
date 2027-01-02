import { describe, expect, it } from "vitest";

import { landingOf } from "@/lib/admin/pages";
import { LEGAL_ADDRESS } from "@/lib/legal/entity";

import { messageLetter, storeLetter } from "../ownerLetters";
import { SAMPLE_STORE, SAMPLE_TICKET } from "../ownerSamples";

/** The two short emails to him (his note N53): a new message, and a store that asks to open. */

const LINKS = { admin: "https://purifyapp.net/admin" };

describe("a new message", () => {
  const { subject, html } = messageLetter(SAMPLE_TICKET.ticket, SAMPLE_TICKET.body, LINKS);

  it("says who wrote and what about in the inbox itself, and holds the whole message", () => {
    expect(subject).toBe("A message from Maria: My prayer rope has not arrived");
    expect(html).toContain(">My prayer rope has not arrived</h1>");
    expect(html).toContain("Could you look where it is?<br><br>Thank you, and a blessed feast.");
    expect(messageLetter({ ...SAMPLE_TICKET.ticket, name: null }, "x", LINKS).subject).toBe("A message from maria@example.com: My prayer rope has not arrived");
  });

  it("opens that very message in the panel", () => {
    expect(html).toContain(`<a href="${LINKS.admin}#tab=messages&amp;t=TKT-3F0C1A7E"`);
    expect(html).toContain(">Answer it</a>");
    expect(landingOf("messages")).toEqual({ tab: "messages" });
  });

  it("keeps the writer's address in the letter's own quiet color, where a mail app would make it blue", () => {
    expect(html).toMatch(/<a href="mailto:maria@example\.com" style="color:#a8a8ac;text-decoration:none">maria@example\.com<\/a>/);
  });

  it("takes a reader's words as words", () => {
    const bad = messageLetter({ ...SAMPLE_TICKET.ticket, name: "<i>x</i>", subject: "<script>1</script>", email: 'a"b@example.com' }, '<a href="https://example.com">here</a>', LINKS);
    expect(bad.html).not.toMatch(/<script>1|<i>x|<a href="https:\/\/example\.com">/);
    expect(bad.html).not.toContain('mailto:a"b');
  });
});

describe("a store that asks to open", () => {
  const { subject, html } = storeLetter(SAMPLE_STORE, LINKS);

  it("says which store, what waits in it, where to look, who to write to and what they wrote", () => {
    expect(subject).toBe("Holy Cross Candles is asking to open");
    expect(html).toContain(">8 pieces wait to go live</p>");
    expect(html).toContain('<a href="https://purifyapp.net/shop/holy-cross-candles"');
    expect(html).toContain('<a href="mailto:candles@example.com"');
    expect(html).toContain("All photographs are ours. We ship on Tuesdays and Fridays.");
  });

  it("opens the marketplace in the panel, and says what can hold it back", () => {
    expect(html).toContain(`<a href="${LINKS.admin}#tab=marketplace"`);
    expect(landingOf("marketplace")).toEqual({ tab: "shop" });
    expect(html).toContain("only when Stripe can take");
  });

  it("stands without a note and without an address", () => {
    const bare = storeLetter({ ...SAMPLE_STORE, sellerEmail: null, note: "  ", draftListings: 1, publishedListings: 2 }, LINKS).html;
    expect(bare).not.toContain("What they wrote");
    expect(bare).not.toContain("mailto:");
    expect(bare).toContain(">1 piece waits to go live · 2 already\u00a0published</p>");
  });
});

describe("both", () => {
  it("end on who sent them and where Purify is, as every email does", () => {
    for (const html of [messageLetter(SAMPLE_TICKET.ticket, "x", LINKS).html, storeLetter(SAMPLE_STORE, LINKS).html]) {
      expect(html).toContain(">This is an internal email from Purify Orthodox LLC</p>");
      expect(html).toContain(LEGAL_ADDRESS);
    }
  });
});
