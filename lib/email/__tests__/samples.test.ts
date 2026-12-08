import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { LEGAL_ADDRESS, LEGAL_NAME } from "@/lib/legal/entity";

import { emailSamples } from "../samples";

/**
 * Every email as a sample (his word, 2026-12-08: "send out all the emails to"
 * an address he names): the samples the owner sends from the admin and the
 * gallery draws.
 */
describe("every email as a sample", () => {
  const list = emailSamples("https://purifyapp.net");

  it("draws all 34, each named once, each with a subject", () => {
    expect(list).toHaveLength(34);
    expect(new Set(list.map((e) => e.name)).size).toBe(34);
    for (const e of list) expect(e.subject.trim().length, e.name).toBeGreaterThan(0);
  });

  it("ends every one on who sent it and the LLC's registered address", () => {
    for (const e of list) {
      expect(e.html, e.name).toMatch(new RegExp(`>This is (a promotional email|a newsletter|a service email|an internal email) from ${LEGAL_NAME}</p>`));
      expect(e.html, e.name).toContain(LEGAL_ADDRESS);
    }
  });

  it("carries no reader's unsubscribe token", () => {
    for (const e of list) {
      for (const m of e.html.matchAll(/[?&]t=([0-9a-f-]{36})/g)) expect(m[1], e.name).toBe("00000000-0000-4000-8000-000000000000");
    }
  });
});

describe("the owner's send of the samples", () => {
  const code = fs.readFileSync(path.resolve(__dirname, "../../../app/api/owner/email-samples/route.ts"), "utf8");

  it("is the owner's alone, checks the address and the pace, and only then sends, each one marked a sample", () => {
    const owner = code.indexOf("getOwnerUser()");
    const parse = code.indexOf("Body.safeParse(");
    const pace = code.indexOf("rateLimited(");
    const send = code.indexOf("sendLoggedEmail(");
    expect(owner).toBeGreaterThan(-1);
    expect(owner).toBeLessThan(parse);
    expect(parse).toBeLessThan(pace);
    expect(pace).toBeLessThan(send);
    expect(code).toContain("[Sample ${i + 1}/${list.length}]");
    expect(code).toContain('"email_sample"');
  });
});
