import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { ENDS, keepPlusEmail, STAYS } from "@/lib/email/keepPlus";
import { dueWeeks, KEEP_PLUS_EMAIL, runKeepPlus, stillTheWeek, USED_IN } from "@/lib/email/keepPlus.server";
import { READS } from "@/lib/email/retention/signals";
import { UNSUBSCRIBE_SLOT } from "@/lib/email/unsubscribe";

/**
 * The free week's one letter (his word, 2026-12-25: "ensure its a new unique
 * email though and designed"). It is a notice about something the reader has,
 * because the privacy page says "No marketing email unless you ask for it".
 * The whole path, on a real database with the site's own daily job, is
 * docs/plans/v2.1/free-week/rehearsal.test.ts.
 */
const END = new Date("2027-01-02T04:59:00Z");
const mail = keepPlusEmail({ endsAt: END });
const week = (over = {}) => ({ offer: "christmas-2026", user_id: "a", starts_at: "2026-12-25T18:00:00Z", ends_at: "2027-01-02T04:59:00+00:00", ...over });

describe("the letter", () => {
  it("says what ends and when, first: in the subject, the heading and the text", () => {
    expect(mail.subject).toBe("Your free week of Plus ends January 1");
    expect(mail.html).toMatch(/<h1[^>]*>Your free week ends January 1<\/h1>/);
    expect(mail.text.startsWith("Your free week ends January 1")).toBe(true);
  });

  it("is a notice, not an offer: no price, no hurry, and doing nothing is fine", () => {
    for (const part of [mail.html.replace(/<style[\s\S]*?<\/style>/g, ""), mail.text]) {
      expect(part).not.toMatch(/\$|% off|hurry|last chance|only today|don.t miss|act now|limited/i);
      expect(part).toContain("Nothing was charged, and nothing will be.");
      expect(part).toContain("Or do nothing.");
    }
    expect(mail.html).toContain("This is a service email from");
  });

  it("says both sides: what is Plus, and what never was", () => {
    for (const r of [...ENDS, ...STAYS]) {
      expect(mail.html).toContain(r.text);
      expect(mail.text).toContain(r.text);
      expect(fs.existsSync(path.join(process.cwd(), `public/email/keep-${r.icon}.png`)), r.icon).toBe(true);
    }
    expect(fs.existsSync(path.join(process.cwd(), "public/email/keep-garland.jpg"))).toBe(true);
  });

  it("has one button, the reader's own way out, who sent it, no em dash and no star", () => {
    expect(mail.html.match(/>Keep Plus</g)).toHaveLength(1);
    expect(mail.html).toContain(UNSUBSCRIBE_SLOT);
    expect(mail.text).toContain(UNSUBSCRIBE_SLOT);
    expect(mail.html).toMatch(/Purify Orthodox LLC/);
    expect(mail.html + mail.text).not.toMatch(/[\u2014\u2726\u2727\u2728]/);
    expect(Buffer.byteLength(mail.html)).toBeLessThan(40_000); // Gmail cuts a letter at 102 KB.
  });
});

describe("who hears it", () => {
  it("waits for his yes to the design, and sends nothing until then", async () => {
    if (KEEP_PLUS_EMAIL.position !== "off") expect(KEEP_PLUS_EMAIL.yes?.words, "past off only with his words").toBeTruthy();
    const never = new Proxy({}, { get: () => () => { throw new Error("read something"); } });
    const off = await runKeepPlus(never as never, new Date("2026-12-30T11:00:00Z"), { position: "off" });
    expect(off).toMatchObject({ position: "off", due: 0, used: 0, errors: [] });
  });

  it("goes out on December 30 and 31, and on no other day of the week", () => {
    const days = Array.from({ length: 10 }, (_, i) => new Date(Date.UTC(2026, 11, 25 + i, 11)));
    expect(days.filter((d) => dueWeeks([week()], d).length).map((d) => d.toISOString().slice(0, 10))).toEqual(["2026-12-30", "2026-12-31"]);
  });

  it("only while their Plus is still the week's own", () => {
    const row = (plus_source: string | null, plus_until: string | null) => ({ user_id: "a", plus_source, plus_until });
    expect(stillTheWeek(week(), row("comp", "2027-01-02T04:59:00Z"))).toBe(true);
    expect(stillTheWeek(week(), row("google", "2027-01-28T04:58:00Z"))).toBe(false);
    expect(stillTheWeek(week(), row("gift", "2028-01-02T04:59:00Z"))).toBe(false);
    expect(stillTheWeek(week(), undefined)).toBe(false);
  });

  it("reads only tables the retention emails may already read, and only whose and when", () => {
    for (const [table] of USED_IN) expect(READS as readonly string[]).toContain(table);
    const code = fs.readFileSync(path.join(process.cwd(), "lib/email/keepPlus.server.ts"), "utf8");
    expect(code).toContain('admin.from(table).select("user_id")');
    expect(code).not.toMatch(/page_views|sessions|analytics|journal/);
  });
});
