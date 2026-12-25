import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { FREE_ROWS, PLUS_ROWS } from "@/lib/email/christmasCard";
import { freeWeekOnEmail } from "@/lib/email/freeWeekOn";
import { FREE_WEEK_ON_EMAIL, runFreeWeekOn, worthTelling } from "@/lib/email/freeWeekOn.server";
import { dueWeeks } from "@/lib/email/keepPlus.server";
import { UNSUBSCRIBE_SLOT } from "@/lib/email/unsubscribe";

/**
 * The free week's first letter (his word, 2026-12-25: "can you send out emails also telling users that [weren't] on
 * plans before that they have been switched to premium (for the users that didn't have premium)"). A notice about the
 * reader's own account, because the privacy page says "No marketing email unless you ask for it". Who gets it, on a
 * real database with the site's own code: docs/plans/v2.1/free-week/rehearsal.test.ts.
 */
const END = "2027-01-02T04:59:00Z";
const mail = freeWeekOnEmail({ endsAt: new Date(END) });
const week = (over = {}) => ({ offer: "christmas-2026", user_id: "a", starts_at: "2026-12-25T19:17:00Z", ends_at: END, ...over });
const seen = [mail.html.replace(/<style[\s\S]*?<\/style>/g, ""), mail.text];

describe("the letter", () => {
  it("says what they have and until when, first", () => {
    expect(mail.subject).toBe("You have Purify Plus until January 1");
    expect(mail.html).toMatch(/<h1[^>]*>You have Purify\u00a0Plus<\/h1>/);
    expect(mail.text.startsWith("You have Purify\u00a0Plus\n\nMerry Christmas. It is on your account now, free until January 1.")).toBe(true);
  });

  it("is a notice, not an offer: it costs nothing, sells nothing and hurries nobody", () => {
    for (const part of seen) {
      expect(part).toContain("Nothing to pay, and nothing to cancel.");
      expect(part).not.toMatch(/\$|% off|hurry|last chance|only today|don.t miss|act now|limited|upgrade|(?<!un)subscribe\b|pricing/i);
    }
    expect(mail.html).toContain("This is a service email from");
  });

  it("names what is Plus and what is always free, each with its picture on the website", () => {
    for (const r of [...PLUS_ROWS, ...FREE_ROWS]) {
      for (const part of seen) expect(part).toContain(r.text);
      expect(fs.existsSync(path.join(process.cwd(), `public/email/keep-${r.icon}.png`)), r.icon).toBe(true);
    }
  });

  it("has one button, the way out, who sent it, and no em dash and no star", () => {
    expect(mail.html.match(/>Open Purify</g)).toHaveLength(1);
    for (const part of [mail.html, mail.text]) expect(part).toContain(UNSUBSCRIBE_SLOT);
    expect(mail.html).toMatch(/Purify Orthodox LLC/);
    expect(mail.html + mail.text).not.toMatch(/[\u2014\u2726\u2727\u2728]/);
    expect(Buffer.byteLength(mail.html)).toBeLessThan(40_000);
  });
});

describe("who hears it, and when", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("waits for his yes to the letter, and reads nothing until then", async () => {
    if (FREE_WEEK_ON_EMAIL.position !== "off") expect(FREE_WEEK_ON_EMAIL.yes?.words, "past off only with his words").toBeTruthy();
    const never = new Proxy({}, { get: () => () => { throw new Error("read something"); } });
    expect(await runFreeWeekOn(never as never, new Date("2026-12-26T14:00:00Z"), { position: "off" })).toMatchObject({ position: "off", due: 0, errors: [] });
  });

  it("only while the week is young, and never on a day the letter of its end goes out", () => {
    const at = (iso: string) => new Date(iso);
    expect(worthTelling([week()], at("2026-12-25T19:00:00Z")), "before it began").toEqual([]);
    expect(worthTelling([week()], at("2026-12-25T21:00:00Z"))).toHaveLength(1);
    expect(worthTelling([week()], at("2026-12-28T23:00:00Z"))).toHaveLength(1);
    expect(worthTelling([week()], at("2026-12-29T12:00:00Z")), "four days left or fewer").toEqual([]);
    for (let h = 0; h < 8 * 24; h++) {
      const now = new Date(Date.parse("2026-12-25T19:20:00Z") + h * 3_600_000);
      expect(worthTelling([week()], now).length && dueWeeks([week()], now).length, now.toISOString()).toBeFalsy();
    }
  });

  it("is on the hourly heartbeat, from noon UTC, inside the month's budget", () => {
    const code = fs.readFileSync(path.join(process.cwd(), "lib/ops/maintenance.ts"), "utf8");
    expect(code).toContain('if (FREE_WEEK_ON_EMAIL.position !== "off" && new Date(now).getUTCHours() >= EMAIL_JOBS_FROM_UTC_HOUR) {');
    expect(code).toContain("return runFreeWeekOn(admin, new Date(now), { bulkLeft });");
  });

  it("holds back Apple's hidden addresses, for both letters, until Apple takes our mail", () => {
    const code = fs.readFileSync(path.join(process.cwd(), "lib/email/weekLetters.server.ts"), "utf8");
    expect(code).toContain("const held = heldForApple(");
    expect(code).toContain("found.filter(({ w }) => !held.has(w.user_id))");
  });
});
