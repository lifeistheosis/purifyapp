// The letter that goes with a gift of Plus (his note 6, 2026-12-25). What would go wrong if this broke: a reader told a
// wrong last day, a picture that is not there, or his own line running as markup in somebody's inbox.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { LEGAL_ADDRESS, LEGAL_NAME } from "@/lib/legal/entity";

import { checkEmailCopy } from "../doctrine";
import { GIFT_PICTURE, giftDay, giftGivenEmail, giftLength, type GiftGiven } from "../giftGiven";
import { UNSUBSCRIBE_SLOT } from "../unsubscribe";
import { explainEmail } from "./emailCopyHelpers";

const ROOT = path.resolve(__dirname, "../../..");
const ENDS = new Date("2027-03-26T15:00:00Z");
const gift = (over: Partial<GiftGiven> = {}): GiftGiven => ({ tier: "plus", days: 90, endsAt: ENDS, ...over });
/** Every gift the admin can send: the reader's card (30, 90, 365) and Messages (180 as well), Plus and Pro. */
const EVERY = (["plus", "pro"] as const).flatMap((tier) => [30, 90, 180, 365].map((days) => gift({ tier, days })));

describe("the gift's letter", () => {
  it("says who gave it, what, the day it ends, and that nothing is charged", () => {
    const { subject, html, text } = giftGivenEmail(gift());
    expect(subject).toBe("A gift for you: three months of Plus");
    const plain = text.replace(/\u00a0/g, " ");
    expect(plain).toContain("Purify gave you three months of Plus");
    expect(plain).toContain("Open it today and it is yours until March 26, 2027.");
    expect(plain).toContain("It begins the day you open it, and when it ends, everything you saved stays. Nothing is charged, then or after.");
    // One heading, and the line an inbox shows beside the subject is the promise about money.
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("Nothing is charged for it, then or after.");
  });

  it("says the last day by New York's clock, however late the gift is sent", () => {
    // Nine in the evening in New York is already the next day in London.
    expect(giftDay(new Date("2027-03-27T01:00:00Z"))).toBe("March 26, 2027");
  });

  it("says a length as a person does", () => {
    expect([7, 30, 60, 90, 180, 365, 730, 45].map(giftLength)).toEqual(["a week", "a month", "two months", "three months", "six months", "a year", "two years", "45 days"]);
  });

  it("holds the email rules for every gift he can send, and never lists what Plus holds", () => {
    for (const g of EVERY) {
      const e = giftGivenEmail(g);
      const v = checkEmailCopy({ subject: e.subject, body: e.text });
      expect(v, `${g.tier} ${g.days}: ${explainEmail(v)}`).toEqual([]);
      expect(e.text.toLowerCase()).not.toMatch(/unlock|exclusive|premium|ad-free|feature/);
      expect(e.text).not.toMatch(/\u2014|!/);
      expect(e.html + e.text).not.toMatch(/undefined|\[object Object\]|NaN/);
    }
  });

  it("lets his own line run in its own direction, and one long word break before it pushes the letter wide", () => {
    const { html } = giftGivenEmail(gift({ message: "\u0634\u0643\u0631\u064b\u0627 \u0644\u0643." }));
    expect(html).toMatch(/<p dir="auto"[^>]*overflow-wrap:anywhere[^>]*>\u0634/);
  });

  it("carries the box they will open, at its own size, on every gift", () => {
    const { src, width, height } = GIFT_PICTURE;
    for (const g of EVERY) expect(giftGivenEmail(g).html).toContain(`${src}" width="${width}" height="${height}" alt=""`);
    const png = fs.readFileSync(path.join(ROOT, "public", src));
    // Three pixels to one, so it is sharp on a phone.
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([width * 3, height * 3]);
  });

  it("carries his own line in the place of ours, as words and never as markup", () => {
    const ours = "May it be a help to your prayer";
    expect(giftGivenEmail(gift()).text).toContain(ours);
    const said = giftGivenEmail(gift({ message: "  Thank you for <b>helping</b> us.\nGod bless you & yours.  " }));
    expect(said.html).toContain("Thank you for &lt;b&gt;helping&lt;/b&gt; us.<br>God bless you &amp; yours.</p>");
    expect(said.text).toContain("Thank you for <b>helping</b> us.\nGod bless you & yours.");
    expect(said.text).not.toContain(ours);
    // Only spaces is no line at all.
    expect(giftGivenEmail(gift({ message: "   " })).text).toContain(ours);
  });

  it("has one button to their own profile, and the foot every email has", () => {
    const { html, text } = giftGivenEmail(gift());
    expect(html.match(/>Open your gift</g)).toHaveLength(1);
    expect(html).toMatch(/href="[^"]*\/account\/profile"/);
    expect(html).toMatch(new RegExp(`<a href="${UNSUBSCRIBE_SLOT}"[^>]*>Unsubscribe</a>`));
    expect(html).toContain(`This is a service email from ${LEGAL_NAME}`);
    expect(html).toContain(LEGAL_ADDRESS);
    expect(text).toContain(`Unsubscribe: ${UNSUBSCRIBE_SLOT}`);
  });
});
