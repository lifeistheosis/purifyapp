// The repository is public, so the push guard reads what a push makes public for what may never be there
// (scripts/private-check.mjs; CLAUDE.md, "Never write down"). Every figure and address below is made up.
import { describe, expect, it } from "vitest";

import { privateIn, privatePlaces } from "../../../scripts/private-check.mjs";

const COUNT = "a count of accounts or members";
const MAIL = "a personal email address";
const at = (who: string, where: string) => `${who}${"@"}${where}`;

describe("what may never reach a public repository", () => {
  it.each([
    ["it went to 4,321 " + "accounts", COUNT],
    ["on 12,345 new " + "sign-ups this month", COUNT],
    ["MRR from 31 " + "paying members", COUNT],
    ["2,718 " + "active subscribers", COUNT],
    [`write to ${at("maria.k.1987", "gmail.com")}`, MAIL],
    [`from ${at("qx7vv2", "privaterelay.appleid.com")}`, MAIL],
    ["EIN " + "12-" + "3456789", "a tax or company number"],
    ["D-U-N-S: " + "12-345-" + "6789", "a tax or company number"],
    ["STRIPE_SECRET_KEY=" + "sk_live_" + "a1".repeat(12), "a live key"],
    ["-----BEGIN " + "PRIVATE KEY-----", "a live key"],
  ])("%s", (line, what) => expect(privateIn(line)).toEqual([what]));

  it.each([
    "the goal is 5,000 readers by February",
    "a crowd of 20,000 accounts, for the rehearsal",
    "10 saints, 2 chants, 2 history stories, 2 prayers",
    "17,000 unit tests in 612 files, 1,389 words",
    "$24.99 a year, 1,204 pages, 2026-12-25 at 19:17:35",
    "on a phone 360 to 412 wide, at 390 by 844",
    "phone 2026-12-25 19:17",
    at("someone", "gmail.com") + " and " + at("guard", "example.invalid"),
    "3,190 accounts, made up for the drawing",
    "the public anon key's role is checked",
  ])("lets this through: %s", (line) => expect(privateIn(line)).toEqual([]));

  it("a key is refused whatever the line says of it, and no value is ever repeated", () => {
    const key = "sk_live_" + "b2".repeat(12);
    const found = privatePlaces(`+++ b/docs/x.md\n@@ -0,0 +7,2 @@\n+plain\n+${key} made up\n`, "sent to 4,321 " + "accounts");
    expect(found).toEqual([{ what: "a live key", where: "docs/x.md:8" }, { what: COUNT, where: "a commit message" }]);
    expect(JSON.stringify(found)).not.toMatch(/b2b2|4,321/);
  });
});
