// What the website does when the team accepts a priest (his word, 2026-12-23: "whenever I accept them ... it also sends
// them an email"), and what it answers when he next opens Purify. What would go wrong if this broke: an email to
// someone who was declined, a second one each time a rank is corrected, or none at all; or an app in readers' hands
// answered with something it did not ask for.

import { beforeEach, describe, expect, it, vi } from "vitest";

const PRIEST = "11111111-1111-4111-8111-111111111111";
const ADDRESS = "priest@example.com";

type Row = Record<string, unknown> | null;
const db = vi.hoisted(() => ({
  signedIn: true,
  admin: true,
  // The reader's own rows, as their client reads them.
  verification: null as Record<string, unknown> | null,
  verificationError: null as { message: string } | null,
  removal: null as Record<string, unknown> | null,
  read: [] as string[],
  // The admin's write.
  before: null as Record<string, unknown> | null,
  written: [] as Record<string, unknown>[],
  writeAnswer: { data: [{ user_id: "x" }] as unknown[] | null, error: null as { message: string; code?: string } | null },
  // The address book and the ledger.
  addresses: new Map<string, string>(),
  addressesDown: false,
  sent: [] as { dedupeKey: string; kind: string; userId: string | null; to: string; subject: string; html: string; text?: string }[],
}));

vi.mock("@/lib/community/flags", () => ({ communityEnabled: () => true }));
vi.mock("@/lib/security/ratelimit", () => ({ rateLimited: async () => false, ipKey: () => "ip" }));
vi.mock("@/lib/admin/access", () => ({ getAdminUser: async () => (db.admin ? { id: "team", email: "team@example.com" } : null) }));
vi.mock("@/lib/community/moderation", () => ({ moderatorFor: async () => null, logMod: async () => {} }));
vi.mock("@/lib/admin/accountEmails", () => ({
  emailsByUserId: async (ids: string[]) => {
    if (db.addressesDown) throw new Error("the address book is down");
    return new Map(ids.flatMap((id) => (db.addresses.has(id) ? [[id, db.addresses.get(id)!] as const] : [])));
  },
  userIdByEmail: async (email: string) => (email === ADDRESS ? PRIEST : null),
}));
vi.mock("@/lib/email/ledger", () => ({ sendEmailOnce: async (_db: unknown, message: (typeof db.sent)[number]) => void db.sent.push(message) }));
vi.mock("@/lib/supabase/server", () => ({
  createClientFromRequest: async () => ({
    auth: { getUser: async () => ({ data: { user: db.signedIn ? { id: PRIEST } : null } }) },
    from: (table: string) => {
      const asked: string[] = [];
      const one = (data: Row, error: unknown = null) => {
        const chain = {
          eq: (col: string, val: string) => {
            asked.push(`${col}=${val}`);
            return chain;
          },
          maybeSingle: async () => {
            db.read.push(`${table}?${asked.join("&")}`);
            return { data: error ? null : data, error };
          },
        };
        return { select: () => chain };
      };
      if (table === "clergy_verifications") return one(db.verification, db.verificationError);
      if (table === "notification_removals") return one(db.removal);
      expect(table).toBe("community_notifications");
      const count = { neq: () => count, or: () => count, not: () => count, then: (done: (v: unknown) => unknown) => Promise.resolve({ count: 0, error: null }).then(done) };
      return { select: (_cols: string, opts?: { head?: boolean }) => (opts?.head ? { is: () => count } : { order: () => ({ limit: async () => ({ data: [], error: null }) }) }) };
    },
  }),
}));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from: (table: string) => {
      expect(table).toBe("clergy_verifications");
      return {
        select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: db.before, error: null }) }) }),
        upsert: (row: Record<string, unknown>) => {
          db.written.push(row);
          return { select: async () => db.writeAnswer };
        },
      };
    },
  }),
}));

import { PATCH } from "@/app/api/admin/clergy/route";
import { GET } from "@/app/api/community/notifications/route";
import { tagEmailLinks } from "@/lib/email/linkTag";
import { SITE_URL } from "@/lib/site";

import { clergyWelcomeKey } from "../clergyNews";

const settle = () => new Promise((r) => setTimeout(r, 0));
const decide = async (body: Record<string, unknown>) => {
  const res = await PATCH(new Request("https://purifyapp.net/api/admin/clergy", { method: "PATCH", body: JSON.stringify(body) }));
  await settle();
  return res;
};
const open = async (query: string) => {
  const res = await GET(new Request(`https://purifyapp.net/api/community/notifications${query}`));
  return { status: res.status, body: (await res.json()) as Record<string, unknown> };
};

beforeEach(() => {
  Object.assign(db, {
    signedIn: true,
    admin: true,
    verification: null,
    verificationError: null,
    removal: null,
    read: [],
    before: { status: "requested", rank: "priest" },
    written: [],
    writeAnswer: { data: [{ user_id: PRIEST }], error: null },
    addresses: new Map([[PRIEST, ADDRESS]]),
    addressesDown: false,
    sent: [],
  });
});

describe("accepting someone", () => {
  it("sends their welcome at once, once for each person, to the address their account has", async () => {
    expect((await decide({ userId: PRIEST, status: "verified", rank: "priest" })).status).toBe(200);
    expect(db.sent).toHaveLength(1);
    expect(db.sent[0]).toMatchObject({ dedupeKey: `clergy_verified:${PRIEST}`, kind: "clergy_verified", userId: PRIEST, to: ADDRESS, subject: "You are now verified on Purify" });
    expect(db.sent[0].text).toContain("Father, bless.");
    expect(db.sent[0].text).toContain("a verified priest");
  });

  it("leads to Ask a Priest itself, still so once the link is tagged on its way out", async () => {
    await decide({ userId: PRIEST, status: "verified", rank: "priest" });
    const { html, text } = tagEmailLinks({ html: db.sent[0].html, text: db.sent[0].text }, "clergy-verified");
    for (const part of [html, text!]) expect(part).toContain(`${SITE_URL}/community?via=clergy-verified#ask-a-priest`);
  });

  it("says nothing when a verified person's rank is corrected, or when they are declined, taken back or put back in the queue", async () => {
    db.before = { status: "verified", rank: "deacon" };
    await decide({ userId: PRIEST, status: "verified", rank: "priest" });
    await decide({ userId: PRIEST, status: "declined", note: null });
    db.before = { status: "requested", rank: "priest" };
    await decide({ userId: PRIEST, status: "declined", note: "The parish could not confirm it." });
    await decide({ userId: PRIEST, status: "requested" });
    expect(db.written).toHaveLength(4);
    expect(db.sent).toEqual([]);
  });

  it("says nothing when the decision was not written, or was not the team's to make", async () => {
    db.writeAnswer = { data: null, error: { message: "down" } };
    expect((await decide({ userId: PRIEST, status: "verified", rank: "priest" })).status).toBe(500);
    db.writeAnswer = { data: [], error: null };
    expect((await decide({ userId: PRIEST, status: "verified", rank: "priest" })).status).toBe(500);
    db.admin = false;
    expect((await decide({ userId: PRIEST, status: "verified", rank: "priest" })).status).toBe(403);
    expect(db.sent).toEqual([]);
  });

  it("greets by the rank they asked as when none is given, and by none when there is none", async () => {
    await decide({ userId: PRIEST, status: "verified" });
    expect(db.sent[0].text).toContain("a verified priest");
    db.before = null;
    await decide({ email: ADDRESS, status: "verified" });
    expect(db.sent[1].text).toContain("You are now verified clergy on Purify");
    expect(db.sent[1].text).not.toMatch(/Father|null|undefined/);
    await decide({ email: ADDRESS, status: "verified", rank: "bishop" });
    expect(db.sent[2].text).toContain("a verified bishop");
    expect(db.sent[2].text).not.toContain("Father");
  });

  it("stands even when the address cannot be found or read", async () => {
    db.addresses = new Map();
    expect((await decide({ userId: PRIEST, status: "verified", rank: "priest" })).status).toBe(200);
    db.addressesDown = true;
    expect((await decide({ userId: PRIEST, status: "verified", rank: "priest" })).status).toBe(200);
    expect(db.sent).toEqual([]);
  });
});

describe("opening Purify after it", () => {
  const verified = { status: "verified", rank: "priest", jurisdiction: "Antiochian Archdiocese", parish: "St. Nicholas Church", requested_at: "2026-12-20T10:00:00Z", decided_at: "2026-12-23T20:00:00Z" };

  it("tells them, from their own rows, and says whether they have closed the welcome on any device", async () => {
    db.verification = verified;
    const news = { rank: "priest", jurisdiction: "Antiochian Archdiocese", parish: "St. Nicholas Church", at: "2026-12-23T20:00:00Z" };
    expect((await open("?inbox=4&clergy=1")).body).toEqual({ notifications: [], unread: 0, clergy: { ...news, welcomed: false } });
    expect(db.read).toEqual([`clergy_verifications?user_id=${PRIEST}`, `notification_removals?user_id=${PRIEST}&key=${clergyWelcomeKey(PRIEST)}`]);
    db.removal = { key: clergyWelcomeKey(PRIEST) };
    expect((await open("?inbox=4&clergy=1")).body.clergy).toEqual({ ...news, welcomed: true });
  });

  it("answers an app that does not ask exactly as before, and reads nothing more for it", async () => {
    db.verification = verified;
    for (const query of ["", "?inbox=2", "?inbox=4"]) expect((await open(query)).body).toEqual({ notifications: [], unread: 0 });
    expect(db.read).toEqual([]);
  });

  it("tells nothing to a reader who asked and waits, was declined or never asked, nor when it cannot be read", async () => {
    for (const row of [{ ...verified, status: "requested" }, { ...verified, status: "declined" }, null]) {
      db.verification = row;
      expect((await open("?inbox=4&clergy=1")).body.clergy).toBeNull();
    }
    db.verification = verified;
    db.verificationError = { message: "down" };
    expect(await open("?inbox=4&clergy=1")).toEqual({ status: 200, body: { notifications: [], unread: 0, clergy: null } });
    db.signedIn = false;
    expect((await open("?inbox=4&clergy=1")).status).toBe(401);
  });
});
