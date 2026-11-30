// The EIKON Box, sent and not claimed (2.0; the owner's words of 2026-11-30: "It shouldn't be a
// claiming system ... they should have the ease to just get it automatically", and "this is a better
// system with the guaranteed 12, so we can actually budget"; docs/plans/v2.0/eikon-box-12.md).
// Fails on the claim model: boxes claimed in a window, an unclaimed box lost, a cancelled drop
// cancelling its boxes, and claim words on every member surface.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { claimCounts } from "../month";
import { issueOnTheHour, ISSUE_EVERY_MS } from "../issue";

const src = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const SQL = src("supabase/migrations/20261130032008_eikon_box_sent.sql");

describe("the database: every Pro member's box is made", () => {
  it("lets a box be owed, with no address until one is saved", () => {
    expect(SQL).toContain("alter table public.eikon_drop_claims alter column shipping_address drop not null;");
    expect(SQL).toContain("check (status in ('owed', 'claimed', 'packed', 'shipped', 'delivered', 'cancelled'))");
    expect(SQL).toContain("check (status in ('owed', 'cancelled') or shipping_address is not null)");
  });

  it("makes each active Pro member's box while a drop is open, once, and only for the server", () => {
    expect(SQL).toContain("create or replace function public.issue_eikon_boxes(p_drop_id uuid)");
    expect(SQL).toMatch(/where e\.pro_until > now\(\)[\s\S]*on conflict \(drop_id, user_id\) do nothing/);
    expect(SQL).toContain("grant execute on function public.issue_eikon_boxes(uuid) to service_role;");
    expect(SQL).toContain("revoke execute on function public.issue_eikon_boxes(uuid) from authenticated;");
  });

  it("answers a phone on 1.9: its Claim fills an owed box in, and leaves any other as it is", () => {
    expect(SQL).toMatch(/on conflict \(drop_id, user_id\) do update[\s\S]*status = 'claimed'[\s\S]*where public\.eikon_drop_claims\.status = 'owed'/);
    expect(SQL).toContain("return query select 'already'::text, v_id, v_at;");
  });

  it("can run twice", () => {
    expect(SQL).toContain("drop constraint if exists eikon_drop_claims_status_check;");
    expect(SQL).toContain("drop constraint if exists eikon_drop_claims_address_check;");
    expect(SQL.match(/create function/g)).toBeNull();
  });
});

describe("the routes", () => {
  it("make a member's box when they open it, and hide an owed one from 1.9 so its claim form shows", () => {
    const current = src("app/api/eikon-box/current/route.ts");
    expect(current).toContain('status: savedAddress ? "claimed" : "owed",');
    expect(current).toContain('claim = data.status === "owed" ? null : box;');
    expect(src("app/api/eikon-box/mine/route.ts")).toContain('.neq("status", "owed")');
  });

  it("send every waiting box to an address the moment it is saved, by either way in", () => {
    expect(src("app/api/eikon-box/address/route.ts")).toContain("const pointed = await pointBoxesTo(admin, user.id, address);");
    expect(src("app/api/eikon-box/claim/route.ts")).toContain("await pointBoxesTo(admin, user.id, address);");
  });

  it("make every box when a drop opens, and never cancel boxes with their drop", () => {
    const drops = src("app/api/admin/eikon-box/drops/route.ts");
    expect(drops).toContain('if (p.status === "open") issued = await issueDrop(admin, p.dropId);');
    expect(drops).not.toContain('cancel_reason: "Drop cancelled"');
    expect(src("app/api/admin/eikon-box/claims/route.ts")).toContain('.neq("drop_id", dropId)\n      .eq("status", "claimed")');
    expect(src("app/api/cron/hourly-goals/route.ts")).toContain("const issued = await issueOnTheHour(createAdminClient());");
  });
});

describe("the hour's issuing", () => {
  it("runs at most once in 55 minutes", async () => {
    let calls = 0;
    const admin = {
      from: () => ({ select: () => ({ eq: async () => ({ data: [], error: null }) }) }),
      rpc: async () => {
        calls += 1;
        return { data: [{ made: 0, owed: 0 }], error: null };
      },
    } as never;
    const t = Date.parse("2026-12-01T10:00:00Z");
    expect(await issueOnTheHour(admin, t)).toEqual({ made: 0, owed: 0 });
    expect(await issueOnTheHour(admin, t + 10 * 60_000)).toBe("later");
    expect(await issueOnTheHour(admin, t + ISSUE_EVERY_MS)).toEqual({ made: 0, owed: 0 });
    expect(calls).toBe(0);
  });
});

describe("the roster", () => {
  it("counts an owed box apart: made, but not one to order until it has an address", () => {
    expect(claimCounts([{ status: "owed" }, { status: "claimed" }, { status: "packed" }])).toEqual({
      waiting: 1,
      packed: 1,
      posted: 0,
      lapsed: 0,
      total: 3,
      owed: 1,
    });
  });
});

describe("the words: nothing to claim, nothing lost", () => {
  const MEMBER = [
    "components/eikonBox/EikonBoxClient.tsx",
    "components/eikonBox/EikonBoxBridge.tsx",
    "components/eikonBox/DropProgress.tsx",
    "lib/eikonBox/dropEmails.ts",
  ];

  it("say no claim, window or carry-over to a member", () => {
    for (const p of MEMBER) {
      const text = src(p)
        .split("\n")
        .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l))
        .join("\n");
      expect(text, p).not.toMatch(/Claim (your|my|it|yours)|Claims close|claimable|not carried over|to the number claimed/);
    }
  });

  it("promise twelve a year, late or two together, in the terms, the pricing page and every language's lines", () => {
    const terms = src("components/legal/TermsText.tsx");
    expect(terms).toContain("so twelve over a year of Pro");
    expect(terms).toContain("one package, and a package that holds two boxes counts as both");
    expect(terms).not.toContain("is not carried over to");
    expect(terms).not.toContain("We may\n          cancel a drop before it ships");
    const en = JSON.parse(src("lib/i18n/messages/en.json")) as Record<string, string>;
    expect(en["plus.pro.boxTerms"]).toContain("there is nothing to claim");
    expect(en["ui.claimYourEikonBox"]).toBe("Your EIKON Box");
    for (const code of ["de", "ru", "es", "ar"]) {
      const c = JSON.parse(src(`lib/i18n/messages/${code}.json`)) as Record<string, string>;
      expect(c["plus.pro.boxTerms"], code).not.toBe(en["plus.pro.boxTerms"]);
      expect(c["plus.pro.boxTerms"], code).toMatch(/12|zwölf|двенадцать|doce|اثنا عشر/);
    }
  });
});
