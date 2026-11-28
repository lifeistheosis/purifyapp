import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { client, REWORK_COLUMNS, world, type Row, type World } from "@/lib/security/__tests__/fakeSupabase";

/**
 * The reworked campaign routes, run for real against an in-memory Supabase:
 * the open check, the board, starting one, one campaign, joining, the
 * device's state route, reporting, and the moderators' decisions.
 *
 * None of this can be walked in a browser before release day: the routes are
 * closed, and the columns they read are not on production until the owner
 * has signed and run their SQL (docs/1.9-build/notes/campaigns-fable.md,
 * 5.2). So this is where they are exercised.
 *
 * What would go wrong if these broke: a campaign anyone can read before a
 * moderator has; a creator's account id or a count of who prays in a
 * response; a closed switch that still answers; a tester's door open to
 * everyone; a report that silences a campaign a moderator has already
 * cleared.
 */

const state = vi.hoisted(() => ({
  admin: null as unknown,
  user: null as null | { id: string; email: string; created_at: string; user_metadata: Record<string, unknown> },
  admins: new Set<string>(),
  trust: { level: "member", limits: {}, facts: { accountAgeMs: 90 * 86_400_000, contributions: 0, removals30d: 0, removals90d: 0, staff: false } },
  masked: new Map<string, string>(),
}));

vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => state.admin }));
vi.mock("@/lib/supabase/server", () => ({
  createClientFromRequest: async () => ({
    auth: { getUser: async () => ({ data: { user: state.user } }), getSession: async () => ({ data: { session: null } }) },
  }),
}));
vi.mock("@/lib/security/ratelimit", () => ({ rateLimited: async () => false, ipKey: () => "test" }));
vi.mock("@/lib/admin/access", () => ({ isAdminEmail: (email?: string | null) => Boolean(email && state.admins.has(email)) }));
vi.mock("@/lib/community/adminStanding", () => ({ requestStanding: async () => "reader", standingOf: () => "reader" }));
vi.mock("@/lib/community/trustServer", () => ({
  readTrust: async () => state.trust,
  staffAmong: async () => new Set<string>(),
  STAFF_BADGES: ["team", "moderator"],
}));
// The word filter, standing in: it masks the words a case lists.
vi.mock("@/lib/moderation/server", () => {
  const mask = (text: string | null | undefined) => {
    if (!text) return { text: text ?? null, hits: 0 };
    let out = text;
    let hits = 0;
    for (const [word, stars] of state.masked) {
      if (out.includes(word)) {
        out = out.split(word).join(stars);
        hits++;
      }
    }
    return { text: out, hits };
  };
  return {
    censorPost: async (_admin: unknown, input: { title?: string | null; body?: string | null }) => {
      const t = mask(input.title);
      const b = mask(input.body);
      return { title: t.text, body: b.text, hits: t.hits + b.hits };
    },
    censorName: async (_admin: unknown, name: string) => mask(name).text,
    getBlockedHosts: async () => [],
  };
});
vi.mock("@/lib/profile/server", () => ({ ensureCleanHandle: async () => {}, identity: async () => ({ name: "Moderator" }) }));
vi.mock("@/lib/profile/bannerFile", () => ({ deleteBannerFiles: async () => {} }));
vi.mock("@/lib/community/notify", () => ({
  insertNotifications: async () => {},
  notifyClergyOfQuestion: async () => {},
  notifyMentions: async () => {},
  notifyOfReply: async () => {},
}));

import { GET as getOne, PATCH as patchOne } from "@/app/api/campaigns/[id]/route";
import { DELETE as leave, PATCH as tell, POST as join } from "@/app/api/campaigns/[id]/join/route";
import { POST as report } from "@/app/api/campaigns/[id]/report/route";
import { POST as words } from "@/app/api/campaigns/[id]/words/route";
import { GET as byHandle } from "@/app/api/campaigns/by/route";
import { GET as mine } from "@/app/api/campaigns/mine/route";
import { GET as isOpen } from "@/app/api/campaigns/open/route";
import { GET as board, POST as create } from "@/app/api/campaigns/route";
import { POST as states } from "@/app/api/campaigns/state/route";
import { __setCampaignsOpening } from "@/lib/campaigns/flags";
import { approveCampaign, dismissCampaignReport, removeCampaign, restoreCampaign } from "@/lib/campaigns/moderation";
import type { ModActor } from "@/lib/community/moderation";

const ANNA = "11111111-1111-4111-8111-111111111111";
const BEN = "22222222-2222-4222-8222-222222222222";
const CARA = "33333333-3333-4333-8333-333333333333";
const DAN = "44444444-4444-4444-8444-444444444444";
const EDGAR = "55555555-5555-4555-8555-555555555555";
const SITE = "https://purifyapp.net";
const MOD: ModActor = { id: EDGAR, name: "Edgar", email: "edgar@example.com", admin: true };
const DAY = 86_400_000;

let w: World;

function signIn(id: string | null, ageDays = 90) {
  state.user = id
    ? {
        id,
        email: id === EDGAR ? "edgar@example.com" : `${id.slice(0, 4)}@example.com`,
        created_at: new Date(Date.now() - ageDays * DAY).toISOString(),
        user_metadata: { display_name: id === ANNA ? "Anna" : "Reader" },
      }
    : null;
}

const today = () => new Date().toISOString().slice(0, 10);
const plus = (days: number) => new Date(Date.now() + days * DAY).toISOString();

beforeEach(() => {
  w = world();
  w.users = new Set([ANNA, BEN, CARA, DAN, EDGAR]);
  w.tables.prayer_campaign_prayers = [];
  w.tables.prayer_campaign_reports = [];
  w.tables.community_blocks = [];
  w.tables.community_mutes = [];
  w.tables.community_mod_log = [];
  w.tables.profiles = [ANNA, BEN, CARA, DAN, EDGAR].map((id) => ({ id, handle: id === ANNA ? "anna" : null, joined_at: new Date(Date.now() - 90 * DAY).toISOString() }));
  state.admin = client(w);
  state.admins = new Set(["edgar@example.com"]);
  state.trust = { level: "member", limits: {}, facts: { accountAgeMs: 90 * DAY, contributions: 0, removals30d: 0, removals90d: 0, staff: false } };
  state.masked = new Map();
  __setCampaignsOpening("open");
  signIn(ANNA);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  __setCampaignsOpening("closed");
  vi.restoreAllMocks();
});

const json = (body: unknown, method = "POST") => ({ method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
const params = (id: string) => ({ params: Promise.resolve({ id }) });
const campaigns = () => w.tables.prayer_campaigns!;
const byId = (id: string) => campaigns().find((r) => r.id === id) as Row;

const FOR_NICHOLAS = {
  forWhom: "departed",
  kind: "departed",
  title: "Forty days for Nicholas",
  name: "Nicholas",
  words: "Pray with us for our father, who fell asleep on Sunday.",
  days: 40,
  consent: "family",
  blessing: true,
  rules: true,
  termsAccepted: true,
};
const start = (over: Record<string, unknown> = {}) => create(new Request(`${SITE}/api/campaigns`, json({ ...FOR_NICHOLAS, startsOn: today(), ...over })));

/** A campaign as the table holds one that a moderator has read. */
function running(creator: string, over: Row = {}): string {
  const id = crypto.randomUUID();
  campaigns().push({
    id,
    creator_id: creator,
    title: "For Maria",
    intention: "healing",
    for_whom: "living",
    subject_name: "Maria",
    details: "She is ill.",
    note: null,
    days: 7,
    starts_on: today(),
    ends_on: new Date(Date.now() + 6 * DAY).toISOString().slice(0, 10),
    ends_at: plus(7),
    prayer_rule: null,
    prayer_id: null,
    status: "active",
    audience: "public",
    creator_name: "Anna",
    creator_handle: "anna",
    created_at: new Date().toISOString(),
    held_reason: null,
    mod_cleared_at: null,
    keep_after_end: false,
    praying_count: 0,
    prayer_count: 0,
    ...over,
  });
  return id;
}

describe("the switch", () => {
  const every = async (): Promise<number[]> => {
    const id = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
    return Promise.all([
      isOpen(new Request(`${SITE}/api/campaigns/open`)),
      board(new Request(`${SITE}/api/campaigns`)),
      start(),
      getOne(new Request(`${SITE}/api/campaigns/${id}`), params(id)),
      patchOne(new Request(`${SITE}/api/campaigns/${id}`, json({ status: "answered" }, "PATCH")), params(id)),
      join(new Request(`${SITE}/api/campaigns/${id}/join`, json({ places: ["evening"] })), params(id)),
      leave(new Request(`${SITE}/api/campaigns/${id}/join`, { method: "DELETE" }), params(id)),
      report(new Request(`${SITE}/api/campaigns/${id}/report`, json({ reason: "unkind" })), params(id)),
      mine(new Request(`${SITE}/api/campaigns/mine`)),
      states(new Request(`${SITE}/api/campaigns/state`, json({ ids: [id] }))),
    ]).then((all) => all.map((r) => r.status));
  };

  it("closed: every route answers 404 and the database is never asked", async () => {
    __setCampaignsOpening("closed");
    // No database at all: a route that reached for one would throw.
    state.admin = null;
    expect(await every()).toEqual(Array(10).fill(404));
  });

  it("testers first: open for an admin's account, and a 404 for everyone else", async () => {
    __setCampaignsOpening("testers");
    signIn(EDGAR);
    expect((await isOpen(new Request(`${SITE}/api/campaigns/open`))).status).toBe(200);
    expect((await board(new Request(`${SITE}/api/campaigns`))).status).toBe(200);
    signIn(BEN);
    expect(await every()).toEqual(Array(10).fill(404));
    signIn(null);
    expect(await every()).toEqual(Array(10).fill(404));
    expect(campaigns()).toEqual([]);
  });

  it("open: for every reader, signed in or not", async () => {
    signIn(null);
    const res = await isOpen(new Request(`${SITE}/api/campaigns/open`));
    expect(res.status).toBe(200);
    // With each part as it is committed (parts.test.ts): "Prayed by many" on, pictures off.
    expect(await res.json()).toEqual({ open: true, parts: { many: true, pictures: false } });
    expect((await board(new Request(`${SITE}/api/campaigns`))).status).toBe(200);
  });

  it("answers 404 while the rework's SQL has not run, whatever the switch says", async () => {
    w.missing = { ...REWORK_COLUMNS };
    const id = running(ANNA);
    expect((await board(new Request(`${SITE}/api/campaigns`))).status).toBe(404);
    expect((await getOne(new Request(`${SITE}/api/campaigns/${id}`), params(id))).status).toBe(404);
    expect((await start()).status).toBe(404);
    expect((await mine(new Request(`${SITE}/api/campaigns/mine`))).status).toBe(404);
  });
});

describe("starting a campaign", () => {
  it("is written held, with its days, its blessing and its creator as Community shows them", async () => {
    const res = await start();
    expect(res.status).toBe(200);
    const { id, held } = (await res.json()) as { id: string; held: boolean };
    expect(held).toBe(true);
    const row = byId(id);
    const last = new Date(Date.parse(`${today()}T12:00:00Z`) + 39 * DAY).toISOString().slice(0, 10);
    expect(row).toMatchObject({
      creator_id: ANNA,
      title: "Forty days for Nicholas",
      intention: "departed",
      for_whom: "departed",
      subject_name: "Nicholas",
      details: FOR_NICHOLAS.words,
      days: 40,
      starts_on: today(),
      ends_on: last,
      prayer_rule: null,
      prayer_id: null,
      audience: "public",
      creator_name: "Anna",
      creator_handle: "anna",
      consent_kind: "family",
      status: "held",
      held_reason: "new",
    });
    expect(typeof row.consent_at).toBe("string");
    // The Terms, accepted in the same breath: one moment, kept twice.
    expect(row.terms_accepted_at).toBe(row.consent_at);
    // Noon UTC of the day after its last day.
    expect(row.ends_at).toBe(new Date(Date.parse(`${last}T12:00:00Z`) + DAY).toISOString());
  });

  it("is not started without the Terms of Service accepted, and nothing is written", async () => {
    // His word, 2026-11-10: whoever makes a campaign accepts the Terms, so
    // it is their own and not Purify's. Literally true, as checkout's is.
    for (const termsAccepted of [undefined, false, "true", 1, null]) {
      const res = await start({ termsAccepted });
      expect(res.status, String(termsAccepted)).toBe(400);
    }
    expect(campaigns()).toEqual([]);
  });

  it("keeps the moment the Terms were accepted by its own clock, never the sender's", async () => {
    const before = Date.now();
    const res = await start({ terms_accepted_at: "2020-01-01T00:00:00.000Z", termsAcceptedAt: "2020-01-01T00:00:00.000Z" });
    expect(res.status).toBe(200);
    const { id } = (await res.json()) as { id: string };
    const kept = Date.parse(byId(id).terms_accepted_at as string);
    expect(kept).toBeGreaterThanOrEqual(before - 1000);
    expect(kept).toBeLessThanOrEqual(Date.now() + 1000);
  });

  it("starts no campaign where the acceptance cannot be kept: its SQL, file four, has not run", async () => {
    // Files one to three have run and file four has not. A campaign with no
    // record of its acceptance is the one thing this must never make, so the
    // route answers as a closed door does and writes nothing.
    w.missing = { prayer_campaigns: ["terms_accepted_at"] };
    expect((await start()).status).toBe(404);
    expect(campaigns()).toEqual([]);
  });

  it("is on no board, and nobody's to open but its creator's, until a moderator has read it", async () => {
    const { id } = (await (await start()).json()) as { id: string };
    const listed = (await (await board(new Request(`${SITE}/api/campaigns`))).json()) as { campaigns: unknown[] };
    expect(listed.campaigns).toEqual([]);
    const own = await getOne(new Request(`${SITE}/api/campaigns/${id}`), params(id));
    expect(own.status).toBe(200);
    expect(((await own.json()) as { campaign: { status: string; mine: boolean } }).campaign).toMatchObject({ status: "held", mine: true });
    signIn(BEN);
    expect((await getOne(new Request(`${SITE}/api/campaigns/${id}`), params(id))).status).toBe(404);
    signIn(null);
    expect((await getOne(new Request(`${SITE}/api/campaigns/${id}`), params(id))).status).toBe(404);
  });

  it("tells its creator alone, while it waits, that its words may mean danger; never another reader, and not once it has been read", async () => {
    const one = async (id: string) => ((await (await getOne(new Request(`${SITE}/api/campaigns/${id}`), params(id))).json()) as { campaign: Record<string, unknown> }).campaign;
    // Words that may mean danger: the creator's own page is told, at once.
    const { id } = (await (await start({ forWhom: "living", kind: "comfort", consent: "self", title: "Pray for me", name: "Anna", words: "I do not want to live any more. Pray for me." })).json()) as { id: string };
    expect(byId(id).held_reason).toMatch(/^new; crisis/);
    expect(await one(id)).toMatchObject({ status: "held", mine: true, safety: true });
    // Their own list is theirs; the board is everyone's, and it is not on it at all while it waits.
    const listed = (await (await board(new Request(`${SITE}/api/campaigns`))).json()) as { campaigns: Record<string, unknown>[] };
    expect(listed.campaigns).toEqual([]);

    // A moderator reads it and lets it run: the mark is gone with the reason, for its creator too.
    expect(await approveCampaign(client(w) as never, MOD, id)).toEqual({ ok: true });
    const read = await one(id);
    expect(read).toMatchObject({ status: "active", mine: true });
    expect("safety" in read).toBe(false);
    // And no other reader was ever told: on its page, or on the board.
    signIn(BEN);
    const theirs = await one(id);
    expect(theirs).toMatchObject({ status: "active", mine: false });
    expect("safety" in theirs).toBe(false);
    expect(JSON.stringify(theirs)).not.toMatch(/crisis|safety|held_reason/);
    const board2 = (await (await board(new Request(`${SITE}/api/campaigns`))).json()) as { campaigns: Record<string, unknown>[] };
    expect(board2.campaigns).toHaveLength(1);
    expect(JSON.stringify(board2)).not.toMatch(/crisis|safety|held_reason/);
  });

  it("says nothing of danger on a waiting campaign whose words have none", async () => {
    const { id } = (await (await start()).json()) as { id: string };
    const own = ((await (await getOne(new Request(`${SITE}/api/campaigns/${id}`), params(id))).json()) as { campaign: Record<string, unknown> }).campaign;
    expect(own).toMatchObject({ status: "held", mine: true });
    expect("safety" in own).toBe(false);
  });

  it("needs an account", async () => {
    signIn(null);
    expect((await start()).status).toBe(401);
    expect(campaigns()).toEqual([]);
  });

  it("carries a prayer of the list for the living, and no other prayer", async () => {
    const living = { forWhom: "living", kind: "healing", consent: "blessing", title: "For Maria", name: "Maria", days: 7 };
    const res = await start({ ...living, prayer: { rule: "protection", id: "psalm-90" } });
    expect(res.status).toBe(200);
    expect(byId(((await res.json()) as { id: string }).id)).toMatchObject({ prayer_rule: "protection", prayer_id: "psalm-90" });
    signIn(BEN);
    const bad = await start({ ...living, prayer: { rule: "morning", id: "our-father" } });
    expect(bad.status).toBe(400);
    expect(((await bad.json()) as { code: string }).code).toBe("bad_prayer");
  });

  it("carries each kind's own prayer by its pointer: the Trisagion prayers, and a psalm of the Bible's file", async () => {
    // An illness, with the Trisagion prayers of the morning prayers.
    const sick = await start({ forWhom: "living", kind: "healing", consent: "blessing", title: "For Maria", name: "Maria", days: 7, prayer: { rule: "morning", id: "trisagion" } });
    expect(sick.status).toBe(200);
    expect(byId(((await sick.json()) as { id: string }).id)).toMatchObject({ prayer_rule: "morning", prayer_id: "trisagion" });
    // A journey, with Psalm 120, which only the Bible's file holds.
    signIn(BEN);
    const journey = await start({ forWhom: "living", kind: "travel", consent: "blessing", title: "For Elias", name: "Elias", days: 7, prayer: { rule: "psalter", id: "psalm-120" } });
    expect(journey.status).toBe(200);
    expect(byId(((await journey.json()) as { id: string }).id)).toMatchObject({ prayer_rule: "psalter", prayer_id: "psalm-120" });
    // The pointer is to the list and to nothing else: not any psalm of the
    // Bible, and not the prayer book's psalm under the Bible's name.
    signIn(CARA);
    for (const prayer of [
      { rule: "psalter", id: "psalm-1" },
      { rule: "psalter", id: "psalm-90" },
      { rule: "morning", id: "creed" },
    ]) {
      const bad = await start({ forWhom: "living", kind: "other", consent: "blessing", title: "For Peter", name: "Peter", days: 7, prayer });
      expect(bad.status, JSON.stringify(prayer)).toBe(400);
      expect(((await bad.json()) as { code: string }).code).toBe("bad_prayer");
    }
    // And the kind does not bind the prayer: a creator may choose any of the list.
    const own = await start({ forWhom: "living", kind: "study", consent: "blessing", title: "For Peter", name: "Peter", days: 7, prayer: { rule: "psalter", id: "psalm-24" } });
    expect(own.status).toBe(200);
    expect(byId(((await own.json()) as { id: string }).id)).toMatchObject({ intention: "study", prayer_rule: "psalter", prayer_id: "psalm-24" });
  });

  it("refuses a link anywhere in it", async () => {
    for (const over of [{ words: "See https://example.com/give for more." }, { title: "Help at example.com/give" }, { name: "www.example.com" }]) {
      const res = await start(over);
      expect(res.status, JSON.stringify(over)).toBe(400);
      expect(((await res.json()) as { code: string }).code).toBe("campaign_link");
    }
    expect(campaigns()).toEqual([]);
  });

  it("keeps a place its creator gives: a country of the app's list, and a town or region as typed", async () => {
    const res = await start({ place: { country: "GR", town: "  Thessaloniki " } });
    expect(res.status).toBe(200);
    const id = ((await res.json()) as { id: string }).id;
    expect(byId(id)).toMatchObject({ place_country: "GR", place_name: "Thessaloniki" });
    // Its creator reads it back as it will be shown.
    const shown = (await ((await getOne(new Request(`${SITE}/api/campaigns/${id}`), params(id))) as Response).json()) as { campaign: { place_country: string; place_name: string } };
    expect(shown.campaign).toMatchObject({ place_country: "GR", place_name: "Thessaloniki" });
    // A country alone is a place too; and none is asked for, so none is kept.
    campaigns().length = 0;
    const alone = byId(((await (await start({ place: { country: "RS" } })).json()) as { id: string }).id);
    expect([alone.place_country, alone.place_name]).toEqual(["RS", null]);
    campaigns().length = 0;
    const none = byId(((await (await start()).json()) as { id: string }).id);
    expect("place_country" in none ? none.place_country : null).toBeNull();
  });

  it("takes no place that is not a country of the list, and no town that is not letters: never an address, never trimmed into one", async () => {
    for (const place of [
      { country: "ZZ", town: "Athens" },
      { country: "GR", town: "12 Olive Tree Street" },
      { country: "GR", town: "Athens 10558" },
      { country: "GR", town: "+30 210 555 0100" },
      { country: "GR", town: "a@b" },
      { country: "GR", town: "x" },
    ]) {
      const res = await start({ place });
      expect(res.status, JSON.stringify(place)).toBe(400);
      expect(((await res.json()) as { code: string }).code, JSON.stringify(place)).toBe("bad_place");
    }
    // What is not a code at all, or is too long, never reaches the question.
    for (const place of [{ country: "Greece" }, { country: "gr" }, { country: "GR", town: "a".repeat(61) }, { town: "Athens" }]) {
      const res = await start({ place });
      expect(res.status, JSON.stringify(place)).toBe(400);
      // Refused as no request at all, before the place is asked about.
      expect(((await res.json()) as { code?: string }).code, JSON.stringify(place)).toBeUndefined();
    }
    expect(campaigns()).toEqual([]);
  });

  it("reads a town as it reads the rest: no link in it, and a word the filter masks leaves the town out", async () => {
    const link = await start({ place: { country: "GR", town: "example.com" } });
    expect(link.status).toBe(400);
    expect(((await link.json()) as { code: string }).code).toBe("campaign_link");
    expect(campaigns()).toEqual([]);

    state.masked = new Map([["Damnton", "*******"]]);
    const asked = await start({ place: { country: "GR", town: "Damnton" } });
    expect(asked.status).toBe(409);
    expect(((await asked.json()) as { code: string }).code).toBe("filtered");
    expect(campaigns()).toEqual([]);
    const sent = await start({ place: { country: "GR", town: "Damnton" }, confirmFiltered: true });
    expect(sent.status).toBe(200);
    const row = byId(((await sent.json()) as { id: string }).id);
    expect([row.place_country, row.place_name]).toEqual(["GR", null]);
    expect(row.held_reason).toBe("new; words (1 masked)");
  });

  it("keeps the country alone for a child: a campaign a parent or guardian makes carries no town", async () => {
    const res = await start({ forWhom: "living", kind: "healing", consent: "guardian", title: "For little Maria", name: "Maria", place: { country: "GR", town: "Thessaloniki" } });
    expect(res.status).toBe(200);
    const row = byId(((await res.json()) as { id: string }).id);
    expect([row.place_country, row.place_name]).toEqual(["GR", null]);
    // The same place from anyone else keeps its town.
    campaigns().length = 0;
    const own = await start({ forWhom: "living", kind: "healing", consent: "self", title: "For my healing", name: "Anna", place: { country: "GR", town: "Thessaloniki" } });
    expect(byId(((await own.json()) as { id: string }).id).place_name).toBe("Thessaloniki");
  });

  it("refuses a first day that is not today anywhere", async () => {
    const res = await start({ startsOn: new Date(Date.now() + 5 * DAY).toISOString().slice(0, 10) });
    expect(res.status).toBe(400);
    expect(((await res.json()) as { code: string }).code).toBe("bad_day");
  });

  it("asks before masking a listed word, and keeps the masked words when told to go on", async () => {
    state.masked = new Map([["damn", "****"]]);
    const first = await start({ words: "This damn illness." });
    expect(first.status).toBe(409);
    const asked = (await first.json()) as { code: string; preview: { words: string } };
    expect(asked.code).toBe("filtered");
    expect(asked.preview.words).toBe("This **** illness.");
    expect(campaigns()).toEqual([]);
    const second = await start({ words: "This damn illness.", confirmFiltered: true });
    expect(second.status).toBe(200);
    const row = byId(((await second.json()) as { id: string }).id);
    expect(row.details).toBe("This **** illness.");
    expect(row.held_reason).toBe("new; words (1 masked)");
  });

  it("tells the moderator what the filters saw: money, a phone number, an address, a writer who may be in danger", async () => {
    const reason = async (words: string) => {
      campaigns().length = 0;
      const res = await start({ words });
      expect(res.status).toBe(200);
      return byId(((await res.json()) as { id: string }).id).held_reason as string;
    };
    expect(await reason("Send what you can by cash app, any amount helps.")).toContain("money");
    expect(await reason("Call the family on +1 (305) 555-0100 to help.")).toContain("phone");
    expect(await reason("Visit us at 12 Olive Tree Street after the service.")).toContain("address");
    expect(await reason("I do not want to live any more. Pray for me.")).toMatch(/^new; crisis/);
    expect(await reason("Pray with us for our father.")).toBe("new");
  });

  it("holds an account to one running campaign in its first day, and to three after", async () => {
    state.trust = { ...state.trust, level: "new", facts: { ...state.trust.facts, accountAgeMs: 3 * 3_600_000 } };
    expect((await start()).status).toBe(200);
    const second = await start({ title: "Another one", name: "Maria" });
    expect(second.status).toBe(409);
    expect(((await second.json()) as { code: string }).code).toBe("campaigns_running");

    signIn(BEN);
    state.trust = { ...state.trust, level: "member", facts: { ...state.trust.facts, accountAgeMs: 90 * DAY } };
    for (let i = 0; i < 3; i++) expect((await start({ title: `Campaign ${i + 1}` })).status).toBe(200);
    expect((await start({ title: "A fourth" })).status).toBe(409);
    // One that is over does not count against the three.
    campaigns().find((r) => r.creator_id === BEN)!.status = "ended";
    expect((await start({ title: "A fourth" })).status).toBe(200);
  });
});

describe("a reader's profile: the Campaigns door", () => {
  const profileOf = (id: string) => (w.tables.profiles as Row[]).find((p) => p.id === id) as Row;
  const on = async (handle: string) => byHandle(new Request(`${SITE}/api/campaigns/by?handle=${encodeURIComponent(handle)}`));
  const titles = async (handle: string) => (((await (await on(handle)).json()) as { campaigns: { title: string }[] }).campaigns ?? []).map((c) => c.title);
  const past = { ends_on: new Date(Date.now() - 2 * DAY).toISOString().slice(0, 10), ends_at: plus(-1) };

  beforeEach(() => {
    profileOf(ANNA).profile_private = false;
    signIn(BEN);
  });

  it("shows what runs for everyone in Community, newest first", async () => {
    running(ANNA, { title: "First", created_at: plus(-2) });
    running(ANNA, { title: "Second", created_at: plus(-1) });
    running(BEN, { title: "Someone else's" });
    expect(await titles("anna")).toEqual(["Second", "First"]);
    // By the handle as a reader writes it, too.
    expect(await titles("@Anna")).toEqual(["Second", "First"]);
  });

  it("never one that waits, was taken down, is kept to a circle, or is one of July's", async () => {
    running(ANNA, { title: "Up" });
    running(ANNA, { title: "Waiting", status: "held", held_reason: "new" });
    running(ANNA, { title: "Taken down", status: "removed" });
    running(ANNA, { title: "For the parish", audience: "circle", circle_id: crypto.randomUUID() });
    running(ANNA, { title: "July's", days: null, ends_at: null, ends_on: null });
    expect(await titles("anna")).toEqual(["Up"]);
  });

  it("never one for the living once it is over: nobody's illness stays up by neglect", async () => {
    running(ANNA, { title: "Over", ...past });
    running(ANNA, { title: "Answered", status: "answered" });
    running(ANNA, { title: "Ended", status: "ended", ...past });
    // Kept or not: keeping is for the reposed.
    running(ANNA, { title: "Over and kept", keep_after_end: true, ...past });
    expect(await titles("anna")).toEqual([]);
  });

  it("keeps one for the reposed that its creator chose to keep after its last day, and not one they did not", async () => {
    const reposed = { for_whom: "departed", intention: "departed" };
    running(ANNA, { title: "Kept", ...reposed, keep_after_end: true, status: "memory_eternal", created_at: plus(-3) });
    running(ANNA, { title: "Kept, past its day", ...reposed, keep_after_end: true, ...past, created_at: plus(-2) });
    running(ANNA, { title: "Not kept", ...reposed, keep_after_end: false, status: "memory_eternal" });
    running(ANNA, { title: "Running", ...reposed, created_at: plus(-1) });
    expect(await titles("anna")).toEqual(["Running", "Kept, past its day", "Kept"]);
  });

  it("answers a private profile, a reader the asker blocked or muted, and a handle nobody holds with the same empty list", async () => {
    running(ANNA, { title: "Up" });
    const empty = async () => {
      const res = await on("anna");
      return [res.status, JSON.stringify(await res.json())];
    };
    expect(await titles("anna")).toEqual(["Up"]);
    profileOf(ANNA).profile_private = true;
    const asPrivate = await empty();
    expect(asPrivate).toEqual([200, '{"campaigns":[]}']);
    profileOf(ANNA).profile_private = false;
    w.tables.community_blocks!.push({ blocker_id: BEN, blocked_id: ANNA });
    expect(await empty()).toEqual(asPrivate);
    w.tables.community_blocks = [];
    w.tables.community_mutes!.push({ muter_id: BEN, muted_id: ANNA });
    expect(await empty()).toEqual(asPrivate);
    w.tables.community_mutes = [];
    const nobody = await on("nobody.here");
    expect([nobody.status, JSON.stringify(await nobody.json())]).toEqual(asPrivate);
    // And a profile whose privacy cannot be read is treated as private.
    delete profileOf(ANNA).profile_private;
    expect(await empty()).toEqual(asPrivate);
  });

  it("shows a private profile's campaigns to nobody, its owner included: what others cannot see is not drawn for them either", async () => {
    running(ANNA, { title: "Up" });
    profileOf(ANNA).profile_private = true;
    signIn(ANNA);
    expect(await titles("anna")).toEqual([]);
  });

  it("is open to a reader who is not signed in, as the board is, and says which are the asker's own", async () => {
    running(ANNA, { title: "Up" });
    signIn(null);
    const out = (await (await on("anna")).json()) as { campaigns: { mine?: boolean }[] };
    expect(out.campaigns).toHaveLength(1);
    expect(out.campaigns[0].mine).toBe(false);
    signIn(ANNA);
    expect(((await (await on("anna")).json()) as { campaigns: { mine?: boolean }[] }).campaigns[0].mine).toBe(true);
  });

  it("never carries a creator's account id or a count of anyone, and is never a shared cache's", async () => {
    running(ANNA, { title: "Up", praying_count: 12, prayer_count: 300 });
    const res = await on("anna");
    expect(res.headers.get("cache-control")).toBe("private, no-store");
    const text = await res.text();
    expect(text).not.toContain(ANNA);
    expect(text).not.toMatch(/creator_id|praying_count|prayer_count|held_reason|consent|profile_private/);
  });

  it("shows twelve at most", async () => {
    for (let i = 0; i < 15; i++) running(ANNA, { title: `Campaign ${i}`, created_at: plus(-i - 1) });
    expect(await titles("anna")).toHaveLength(12);
  });

  it("needs a handle, and answers 404 while campaigns are closed", async () => {
    expect((await byHandle(new Request(`${SITE}/api/campaigns/by`))).status).toBe(400);
    expect((await on("x".repeat(61))).status).toBe(400);
    // A handle that could never be one is nobody's.
    expect(await titles("not a handle!")).toEqual([]);
    running(ANNA, { title: "Up" });
    __setCampaignsOpening("closed");
    expect((await on("anna")).status).toBe(404);
  });
});

describe("the notices, as they ship: on, in the app's inbox", () => {
  // lib/campaigns/noticesOn.ts is read here as it is committed. What the
  // writers do case by case is notices.test.ts and tellMe.test.ts.
  it("an approval tells its creator once, in the inbox, with its own title and nothing else", async () => {
    w.tables.community_notifications = [];
    const id = ((await (await start()).json()) as { id: string }).id;
    expect((await approveCampaign(state.admin as never, MOD, id)).ok).toBe(true);
    expect(byId(id).status).toBe("active");
    expect(w.tables.community_notifications).toHaveLength(1);
    expect(w.tables.community_notifications![0]).toMatchObject({
      user_id: ANNA,
      kind: "approved",
      target_kind: "campaign",
      post_id: null,
      reply_id: null,
      actor_name: "Purify",
      excerpt: "Forty days for Nicholas",
    });
  });

  it("asking to be told of updates is kept on the reader's own row, and carrying a campaign alone asks for nothing", async () => {
    const id = running(ANNA);
    signIn(BEN);
    expect((await join(new Request(`${SITE}/api/campaigns/${id}/join`, json({ places: ["evening"] })), params(id))).status).toBe(200);
    const mine = () => w.tables.prayer_campaign_prayers!.find((r) => r.campaign_id === id && r.user_id === BEN) as Row;
    expect(mine().notify_updates ?? false).toBe(false);
    const res = await tell(new Request(`${SITE}/api/campaigns/${id}/join`, json({ tellMe: true }, "PATCH")), params(id));
    expect(res.status).toBe(200);
    expect(mine().notify_updates).toBe(true);
  });
});

describe("editing a campaign, as its creator, whenever they open it", () => {
  // His word, 2026-11-28: "allow me to edit my prayer campaign whenever i open it on pc and mobile.
  // allow me to change the photos and banner (photo and banner only) (and description) (but not
  // title)", and of an edit after a moderator's read: "stays up updated but notification gets sent
  // to mods anyways". Until 2.0 its title, name and words could be changed only while it waited.
  const change = (id: string, body: Record<string, unknown>) => words(new Request(`${SITE}/api/campaigns/${id}/words`, json(body)), params(id));
  const waiting = async (over: Record<string, unknown> = {}) => ((await (await start(over)).json()) as { id: string }).id;
  const WORDS = { words: "Pray with us for our father, who fell asleep on Sunday night." };
  // What the 1.9 apps' sheet sends: the title and the name it was started with, and its words.
  const AS_19 = { title: FOR_NICHOLAS.title, name: FOR_NICHOLAS.name, ...WORDS };
  const code = async (res: Response) => ((await res.json()) as { code?: string }).code;
  const shown = async (id: string) => ((await (await getOne(new Request(`${SITE}/api/campaigns/${id}`), params(id))).json()) as { campaign: Record<string, unknown> }).campaign;
  const notes = (id: string) => w.tables.prayer_campaign_reports!.filter((r) => r.campaign_id === id && r.reporter_id === null);

  it("its creator changes what it asks prayers for, and nothing else of it moves", async () => {
    const id = await waiting({ place: { country: "GR", town: "Thessaloniki" } });
    const before = { ...byId(id) };
    const res = await change(id, WORDS);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, waiting: true });
    const row = byId(id);
    expect(row).toMatchObject({ title: FOR_NICHOLAS.title, subject_name: FOR_NICHOLAS.name, details: WORDS.words, status: "held", held_reason: "new" });
    for (const kept of ["id", "creator_id", "intention", "for_whom", "days", "starts_on", "ends_on", "ends_at", "consent_kind", "consent_at", "terms_accepted_at", "audience", "place_country", "place_name"]) {
      expect(row[kept], kept).toEqual(before[kept]);
    }
    // Words can be taken away altogether: a title and a name are a campaign.
    expect((await change(id, { words: "" })).status).toBe(200);
    expect(byId(id).details).toBeNull();
  });

  it("keeps its title and who it prays for as they were started, and says so", async () => {
    const id = await waiting();
    const before = { ...byId(id) };
    const title = await change(id, { ...AS_19, title: "Forty days for Nikolaos" });
    expect([title.status, await code(title)]).toEqual([409, "title_locked"]);
    const name = await change(id, { ...AS_19, name: "Nikolaos" });
    expect([name.status, await code(name)]).toEqual([409, "name_locked"]);
    expect(byId(id)).toEqual(before);
    // The 1.9 apps' sheet, sending the title and the name it has with new words, still saves the words.
    expect((await change(id, AS_19)).status).toBe(200);
    expect(byId(id)).toMatchObject({ title: FOR_NICHOLAS.title, subject_name: FOR_NICHOLAS.name, details: WORDS.words });
  });

  it("takes its words and its icon and nothing else: a kind, a length, a place or a standing sent with them changes nothing", async () => {
    const id = await waiting();
    const res = await change(id, { ...WORDS, kind: "study", forWhom: "living", days: 1, status: "active", held_reason: null, place: { country: "GR", town: "Athens" }, creator_id: BEN, consent: "self" });
    expect(res.status).toBe(200);
    expect(byId(id)).toMatchObject({ intention: "departed", for_whom: "departed", days: 40, status: "held", held_reason: "new", creator_id: ANNA, consent_kind: "family" });
    expect(byId(id).place_country ?? null).toBeNull();
  });

  it("reads the changed words as it read the first: a link refuses, and a word the filter masks asks first", async () => {
    const id = await waiting();
    const before = { ...byId(id) };
    const res = await change(id, { words: "See https://example.com/give for more." });
    expect([res.status, await code(res)]).toEqual([400, "campaign_link"]);
    expect(byId(id)).toEqual(before);

    state.masked = new Map([["damn", "****"]]);
    const asked = await change(id, { words: "This damn illness." });
    expect(asked.status).toBe(409);
    const said = (await asked.json()) as { code: string; preview: { words: string } };
    expect([said.code, said.preview.words]).toEqual(["filtered", "This **** illness."]);
    expect(byId(id)).toEqual(before);
    expect((await change(id, { words: "This damn illness.", confirmFiltered: true })).status).toBe(200);
    expect(byId(id)).toMatchObject({ details: "This **** illness.", held_reason: "new; words (1 masked)" });
  });

  it("while it waits, tells the moderator again what the filters saw, danger first, and its creator is shown the safety line", async () => {
    const id = await waiting();
    expect((await shown(id)).safety).toBeUndefined();
    expect((await change(id, { words: "I do not want to live any more. Pray for me." })).status).toBe(200);
    expect(byId(id).held_reason).toMatch(/^new; crisis/);
    expect((await shown(id)).safety).toBe(true);
    // And when the words that said so are taken out, the mark goes with them.
    expect((await change(id, WORDS)).status).toBe(200);
    expect(byId(id).held_reason).toBe("new");
    expect((await shown(id)).safety).toBeUndefined();
    expect((await change(id, { words: "Send what you can by cash app, any amount helps." })).status).toBe(200);
    expect(byId(id).held_reason).toContain("money");
    // The moderator reads it as it is: no note beside it.
    expect(notes(id)).toEqual([]);
  });

  it("once a moderator has read it, the change stands at once, it stays up, and the moderators are told", async () => {
    const id = await waiting();
    expect((await approveCampaign(state.admin as never, MOD, id)).ok).toBe(true);
    const res = await change(id, WORDS);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, waiting: false });
    expect(byId(id)).toMatchObject({ status: "active", details: WORDS.words, title: FOR_NICHOLAS.title });
    // A note among the moderators' open reports, with no reader behind it, so it never counts toward hiding it.
    expect(notes(id)).toMatchObject([{ target_kind: "campaign", reason_code: "other", status: "open", target_id: null }]);
    expect(String(notes(id)[0].reason)).toMatch(/changed what it asks prayers for/);
    expect(byId(id).status).toBe("active");
    // And so for one over, or closed with a closing: its creator may still mend its words.
    for (const status of ["ended", "answered", "memory_eternal"]) {
      byId(id).status = status;
      expect((await change(id, { words: `${WORDS.words} (${status})` })).status, status).toBe(200);
      expect(byId(id).status).toBe(status);
    }
    expect(notes(id)).toHaveLength(4);
    // An icon alone needs no reading: no note.
    expect((await change(id, { banner: "pentecost" })).status).toBe(200);
    expect(notes(id)).toHaveLength(4);
  });

  it("while it is hidden on readers' reports, the change is kept, it stays hidden, and the moderators are told", async () => {
    const id = running(ANNA, { status: "held", held_reason: "reports (3)" });
    const res = await change(id, WORDS);
    expect(res.status).toBe(200);
    expect(byId(id)).toMatchObject({ status: "held", held_reason: "reports (3)", details: WORDS.words });
    expect(notes(id)).toHaveLength(1);
  });

  it("takes an icon of the prayer book's own for its picture, its kind's again, and nothing else", async () => {
    const id = await waiting();
    expect((await shown(id)).banner).toBeNull();
    expect((await change(id, { banner: "theotokos-of-vladimir" })).status).toBe(200);
    expect(byId(id).image_url).toBe("icon:theotokos-of-vladimir");
    expect((await shown(id)).banner).toBe("theotokos-of-vladimir");
    for (const bad of ["not-an-icon", "https://example.com/x.jpg", "icon:anastasis"]) {
      const res = await change(id, { banner: bad });
      expect([res.status, await code(res)], bad).toEqual([400, "campaign_banner"]);
    }
    expect(byId(id).image_url).toBe("icon:theotokos-of-vladimir");
    expect((await change(id, { banner: null })).status).toBe(200);
    expect(byId(id).image_url).toBeNull();
    expect((await shown(id)).banner).toBeNull();
  });

  it("never shows a July picture's address as its picture, nor hands any reader the stored address", async () => {
    const july = "https://example.supabase.co/storage/v1/object/public/campaign-media/c/1.jpg";
    const id = running(ANNA, { image_url: july });
    const seen = await shown(id);
    expect(seen.banner).toBeNull();
    expect(JSON.stringify(seen)).not.toContain(july);
  });

  it("is nobody else's to change, and answers as if it were not there", async () => {
    const id = await waiting();
    const before = { ...byId(id) };
    signIn(BEN);
    expect((await change(id, WORDS)).status).toBe(404);
    signIn(EDGAR);
    expect((await change(id, WORDS)).status).toBe(404);
    signIn(null);
    expect((await change(id, WORDS)).status).toBe(401);
    signIn(ANNA);
    expect((await change(crypto.randomUUID(), WORDS)).status).toBe(404);
    expect((await change("not-an-id", WORDS)).status).toBe(404);
    expect(byId(id)).toEqual(before);
  });

  it("is never for one of July's, which no moderator reads", async () => {
    const id = running(ANNA, { status: "held", held_reason: "new", days: null, ends_at: null, ends_on: null });
    const before = { ...byId(id) };
    expect((await change(id, WORDS)).status).toBe(409);
    expect(byId(id)).toEqual(before);
  });

  it("tells its creator alone that it can be edited, at any time; the 1.9 apps' 'changeable' still only while it waits", async () => {
    const id = await waiting();
    expect(await shown(id)).toMatchObject({ editable: true, changeable: true });
    expect((await approveCampaign(state.admin as never, MOD, id)).ok).toBe(true);
    expect((await shown(id)).editable).toBe(true);
    expect((await shown(id)).changeable).toBeUndefined();
    signIn(BEN);
    expect((await shown(id)).editable).toBeUndefined();
    expect((await shown(id)).changeable).toBeUndefined();
  });

  it("is held to a campaign's own lengths", async () => {
    const id = await waiting();
    for (const bad of [{ words: "w".repeat(601) }, { title: "t".repeat(121) }, { name: "n".repeat(81) }, { banner: "b".repeat(65) }]) {
      expect((await change(id, bad)).status, JSON.stringify(bad).slice(0, 60)).toBe(400);
    }
    expect(byId(id).title).toBe("Forty days for Nicholas");
  });

  it("answers 404 while campaigns are closed, and the database is never asked", async () => {
    const id = await waiting();
    const kept = state.admin;
    __setCampaignsOpening("closed");
    // No database at all: a route that reached for one would throw.
    state.admin = null;
    expect((await change(id, WORDS)).status).toBe(404);
    state.admin = kept;
    expect(byId(id).title).toBe("Forty days for Nicholas");
  });
});

describe("the board", () => {
  it("lists what is running and public, newest first, and nothing else", async () => {
    const older = running(ANNA, { title: "Older", created_at: new Date(Date.now() - 3_600_000).toISOString() });
    const newer = running(BEN, { title: "Newer" });
    running(ANNA, { title: "Waiting", status: "held" });
    running(ANNA, { title: "Removed", status: "removed" });
    running(ANNA, { title: "Closed", status: "answered" });
    running(ANNA, { title: "Past its last day", ends_at: plus(-1) });
    running(ANNA, { title: "A circle's", audience: "circle" });
    signIn(null);
    const res = await board(new Request(`${SITE}/api/campaigns`));
    const { campaigns: list } = (await res.json()) as { campaigns: { id: string; title: string }[] };
    expect(list.map((c) => c.id)).toEqual([newer, older]);
  });

  it("never carries a creator's account id or a count of anyone", async () => {
    running(ANNA, { praying_count: 41, prayer_count: 900 });
    signIn(BEN);
    const text = await (await board(new Request(`${SITE}/api/campaigns`))).text();
    expect(text).not.toContain(ANNA);
    expect(text).not.toMatch(/creator_id|praying_count|prayer_count|held_reason|consent/);
    // The only figure a campaign carries is its own length.
    const shown = (JSON.parse(text) as { campaigns: Record<string, unknown>[] }).campaigns[0];
    expect(Object.entries(shown).filter(([, v]) => typeof v === "number").map(([k]) => k)).toEqual(["days"]);
  });

  it("says which are the reader's own, and is never a shared cache's", async () => {
    running(ANNA);
    const res = await board(new Request(`${SITE}/api/campaigns`));
    expect(res.headers.get("Cache-Control")).toBe("private, no-store");
    expect(((await res.json()) as { campaigns: { mine: boolean }[] }).campaigns[0].mine).toBe(true);
    signIn(BEN);
    expect(((await (await board(new Request(`${SITE}/api/campaigns`))).json()) as { campaigns: { mine: boolean }[] }).campaigns[0].mine).toBe(false);
  });

  it("leaves out the campaigns of someone the reader has blocked or muted, and their page with them", async () => {
    const annas = running(ANNA, { title: "Anna's" });
    const caras = running(CARA, { title: "Cara's" });
    running(DAN, { title: "Dan's" });
    w.tables.community_blocks!.push({ blocker_id: BEN, blocked_id: ANNA });
    w.tables.community_mutes!.push({ muter_id: BEN, muted_id: CARA });
    signIn(BEN);
    const { campaigns: list } = (await (await board(new Request(`${SITE}/api/campaigns`))).json()) as { campaigns: { title: string }[] };
    expect(list.map((c) => c.title)).toEqual(["Dan's"]);
    expect((await getOne(new Request(`${SITE}/api/campaigns/${annas}`), params(annas))).status).toBe(404);
    expect((await getOne(new Request(`${SITE}/api/campaigns/${caras}`), params(caras))).status).toBe(404);
  });
});

describe("one campaign", () => {
  it("opens for anyone while it runs and once it has ended, and for nobody once removed; one kept to a circle is not there for a reader outside it (circles.test.ts)", async () => {
    signIn(null);
    for (const [over, status] of [
      [{}, 200],
      [{ status: "ended" }, 200],
      [{ status: "memory_eternal" }, 200],
      [{ status: "removed" }, 404],
      [{ audience: "circle" }, 404],
    ] as const) {
      const id = running(ANNA, over);
      expect((await getOne(new Request(`${SITE}/api/campaigns/${id}`), params(id))).status, JSON.stringify(over)).toBe(status);
    }
    expect((await getOne(new Request(`${SITE}/api/campaigns/nope`), params("nope"))).status).toBe(404);
  });

  it("is closed early by its creator alone, with one of the two closings, and only while it runs", async () => {
    const id = running(ANNA);
    const close = (status: string) => patchOne(new Request(`${SITE}/api/campaigns/${id}`, json({ status }, "PATCH")), params(id));
    signIn(BEN);
    expect((await close("answered")).status).toBe(403);
    signIn(ANNA);
    expect((await close("removed")).status).toBe(400);
    expect((await close("answered")).status).toBe(200);
    expect(byId(id)).toMatchObject({ status: "answered" });
    expect(typeof byId(id).ended_at).toBe("string");
    expect((await close("memory_eternal")).status).toBe(409);
  });

  it("lets its creator keep it on their profile once it has ended", async () => {
    const id = running(ANNA, { for_whom: "departed", intention: "departed" });
    const res = await patchOne(new Request(`${SITE}/api/campaigns/${id}`, json({ keepAfterEnd: true }, "PATCH")), params(id));
    expect(res.status).toBe(200);
    expect(byId(id).keep_after_end).toBe(true);
    // Whether it is kept is its creator's own setting: told to them, and to nobody else.
    const asCreator = (await (await getOne(new Request(`${SITE}/api/campaigns/${id}`), params(id))).json()) as { campaign: Record<string, unknown> };
    expect(asCreator.campaign.keep_after_end).toBe(true);
    signIn(BEN);
    const asReader = (await (await getOne(new Request(`${SITE}/api/campaigns/${id}`), params(id))).json()) as { campaign: Record<string, unknown> };
    expect(asReader.campaign).not.toHaveProperty("keep_after_end");
  });
});

describe("carrying one, signed in", () => {
  const joins = () => w.tables.prayer_campaign_prayers!;

  it("keeps the reader's own choice of prayers and of days on their own row, and counts nothing", async () => {
    const id = running(ANNA);
    signIn(BEN);
    const soon = new Date(Date.now() + 2 * DAY).toISOString().slice(0, 10);
    expect((await join(new Request(`${SITE}/api/campaigns/${id}/join`, json({ places: ["evening", "mine"], until: soon })), params(id))).status).toBe(200);
    expect(joins()).toMatchObject([{ campaign_id: id, user_id: BEN, places: ["evening", "mine"], until_on: soon }]);
    // Again, with another choice: the same row, not a second.
    expect((await join(new Request(`${SITE}/api/campaigns/${id}/join`, json({ places: ["morning"] })), params(id))).status).toBe(200);
    expect(joins()).toMatchObject([{ campaign_id: id, user_id: BEN, places: ["morning"], until_on: null }]);
    expect(byId(id)).toMatchObject({ praying_count: 0, prayer_count: 0 });
  });

  it("keeps no day past the campaign's own, and takes no prayer the app does not have", async () => {
    const id = running(ANNA);
    signIn(BEN);
    await join(new Request(`${SITE}/api/campaigns/${id}/join`, json({ places: ["evening"], until: "2099-01-01" })), params(id));
    expect(joins()[0].until_on).toBeNull();
    expect((await join(new Request(`${SITE}/api/campaigns/${id}/join`, json({ places: ["dinner"] })), params(id))).status).toBe(400);
    expect((await join(new Request(`${SITE}/api/campaigns/${id}/join`, json({ places: [] })), params(id))).status).toBe(400);
  });

  it("is refused for one that is waiting, over or gone, and needs an account", async () => {
    signIn(BEN);
    for (const over of [{ status: "held" }, { status: "removed" }] as const) {
      const id = running(ANNA, over);
      expect((await join(new Request(`${SITE}/api/campaigns/${id}/join`, json({ places: ["evening"] })), params(id))).status).toBe(404);
    }
    const ended = running(ANNA, { status: "ended" });
    expect((await join(new Request(`${SITE}/api/campaigns/${ended}/join`, json({ places: ["evening"] })), params(ended))).status).toBe(409);
    const id = running(ANNA);
    signIn(null);
    expect((await join(new Request(`${SITE}/api/campaigns/${id}/join`, json({ places: ["evening"] })), params(id))).status).toBe(401);
    expect(joins()).toEqual([]);
  });

  it("is taken out by the reader's own hand, whatever state the campaign is in", async () => {
    const id = running(ANNA);
    signIn(BEN);
    await join(new Request(`${SITE}/api/campaigns/${id}/join`, json({ places: ["evening"] })), params(id));
    byId(id).status = "removed";
    expect((await leave(new Request(`${SITE}/api/campaigns/${id}/join`, { method: "DELETE" }), params(id))).status).toBe(200);
    expect(joins()).toEqual([]);
  });

  it("follows the reader to another device: their own rows, and only those still running", async () => {
    const maria = running(ANNA, { title: "For Maria" });
    const over = running(ANNA, { title: "Over", status: "ended" });
    const cara = running(ANNA, { title: "Cara's" });
    joins().push(
      { campaign_id: maria, user_id: BEN, places: ["evening"], until_on: null, joined_at: "2026-11-10T00:00:00Z" },
      { campaign_id: over, user_id: BEN, places: ["evening"], until_on: null, joined_at: "2026-11-09T00:00:00Z" },
      { campaign_id: cara, user_id: CARA, places: ["morning"], until_on: null, joined_at: "2026-11-10T00:00:00Z" },
    );
    const mineStarted = running(BEN, { title: "Ben's own", status: "held" });
    signIn(BEN);
    const res = await mine(new Request(`${SITE}/api/campaigns/mine`));
    const body = (await res.json()) as { started: { id: string }[]; carried: { campaign: { id: string }; places: string[] }[]; signedIn: boolean };
    expect(body.signedIn).toBe(true);
    expect(body.carried.map((c) => c.campaign.id)).toEqual([maria]);
    expect(body.carried[0].places).toEqual(["evening"]);
    expect(body.started.map((c) => c.id)).toEqual([mineStarted]);
    expect(JSON.stringify(body)).not.toContain(CARA);
    signIn(null);
    expect(await (await mine(new Request(`${SITE}/api/campaigns/mine`))).json()).toEqual({ started: [], carried: [], signedIn: false });
  });
});

describe("July's campaigns", () => {
  // July's rows are still in the table: public then, with no last day, and
  // never read by a moderator. The rework runs none of them. What would go
  // wrong if this broke: on the day campaigns open, a months-old campaign for
  // someone's illness stands on the board with no end and no moderator's
  // reading, and a reader who tapped "prayed" once in July finds a stranger's
  // name among those they carry.
  /** A campaign as July left it: running, by its row, with no length. */
  const ofJuly = (creator: string, over: Row = {}) => running(creator, { title: "From July", days: null, starts_on: null, ends_on: null, ends_at: null, ...over });

  it("is on no board, with a last day or without", async () => {
    ofJuly(ANNA);
    ofJuly(ANNA, { ends_at: plus(30) });
    const ours = running(BEN);
    for (const reader of [null, BEN, ANNA]) {
      signIn(reader);
      const { campaigns: list } = (await (await board(new Request(`${SITE}/api/campaigns`))).json()) as { campaigns: { id: string }[] };
      expect(list.map((c) => c.id), String(reader)).toEqual([ours]);
    }
  });

  it("opens for nobody but the reader who started it, who finds it ended and can take it down", async () => {
    const id = ofJuly(ANNA);
    for (const reader of [null, BEN]) {
      signIn(reader);
      expect((await getOne(new Request(`${SITE}/api/campaigns/${id}`), params(id))).status, String(reader)).toBe(404);
    }
    signIn(ANNA);
    const res = await getOne(new Request(`${SITE}/api/campaigns/${id}`), params(id));
    expect(res.status).toBe(200);
    expect(((await res.json()) as { campaign: { status: string; mine: boolean; days: number | null } }).campaign).toMatchObject({ status: "ended", mine: true, days: null });
    const own = (await (await mine(new Request(`${SITE}/api/campaigns/mine`))).json()) as { started: { id: string; status: string }[]; carried: unknown[] };
    expect(own.started).toMatchObject([{ id, status: "ended" }]);
    // The row is left exactly as it was.
    expect(byId(id)).toMatchObject({ status: "active", days: null });
  });

  it("is joined by nobody, closed by nobody and reported by nobody", async () => {
    const id = ofJuly(ANNA);
    signIn(BEN);
    expect((await join(new Request(`${SITE}/api/campaigns/${id}/join`, json({ places: ["evening"] })), params(id))).status).toBe(404);
    expect((await report(new Request(`${SITE}/api/campaigns/${id}/report`, json({ reason: "unkind" })), params(id))).status).toBe(404);
    signIn(ANNA);
    expect((await join(new Request(`${SITE}/api/campaigns/${id}/join`, json({ places: ["evening"] })), params(id))).status).toBe(409);
    expect((await patchOne(new Request(`${SITE}/api/campaigns/${id}`, json({ status: "answered" }, "PATCH")), params(id))).status).toBe(409);
    expect(w.tables.prayer_campaign_prayers).toEqual([]);
    expect(byId(id).status).toBe("active");
  });

  it("is carried by nobody: a tap on \"prayed\" in July was no choice to carry a name", async () => {
    const id = ofJuly(ANNA);
    w.tables.prayer_campaign_prayers!.push(
      { campaign_id: id, user_id: BEN, places: null, until_on: null, joined_at: "2026-07-20T00:00:00Z" },
      { campaign_id: id, user_id: ANNA, places: null, until_on: null, joined_at: "2026-07-20T00:00:00Z" },
    );
    for (const reader of [BEN, ANNA]) {
      signIn(reader);
      const body = (await (await mine(new Request(`${SITE}/api/campaigns/mine`))).json()) as { carried: unknown[] };
      expect(body.carried, reader).toEqual([]);
    }
    signIn(null);
    const told = (await (await states(new Request(`${SITE}/api/campaigns/state`, json({ ids: [id] })))).json()) as { states: Record<string, string> };
    expect(told.states[id]).toBe("over");
  });

  it("does not count against the campaigns its creator may have running", async () => {
    // An account in its first day may have one. One of July's is not that one.
    state.trust = { ...state.trust, level: "new", facts: { ...state.trust.facts, accountAgeMs: 3 * 3_600_000 } };
    ofJuly(ANNA);
    expect((await start()).status).toBe(200);
    expect((await start({ title: "Another one", name: "Maria" })).status).toBe(409);
  });
});

describe("what a device asks", () => {
  it("is told which of the campaigns it carries still run, and nothing more", async () => {
    const run = running(ANNA);
    const waiting = running(ANNA, { status: "held", mod_cleared_at: null });
    const closed = running(ANNA, { status: "memory_eternal" });
    const past = running(ANNA, { ends_at: plus(-1) });
    const removed = running(ANNA, { status: "removed" });
    const never = "99999999-9999-4999-8999-999999999999";
    signIn(null);
    const res = await states(new Request(`${SITE}/api/campaigns/state`, json({ ids: [run, waiting, closed, past, removed, never] })));
    expect(res.status).toBe(200);
    const text = await res.text();
    expect(JSON.parse(text)).toEqual({
      states: { [run]: "running", [waiting]: "running", [closed]: "over", [past]: "over", [removed]: "gone", [never]: "gone" },
    });
    expect(text).not.toContain(ANNA);
    expect(text).not.toContain("Maria");
  });

  it("takes ids and nothing else, and not too many", async () => {
    expect((await states(new Request(`${SITE}/api/campaigns/state`, json({ ids: ["nope"] })))).status).toBe(400);
    expect((await states(new Request(`${SITE}/api/campaigns/state`, json({ ids: [] })))).status).toBe(400);
    expect((await states(new Request(`${SITE}/api/campaigns/state`, json({ ids: Array.from({ length: 25 }, () => crypto.randomUUID()) })))).status).toBe(400);
  });
});

describe("reports", () => {
  const reports = () => w.tables.prayer_campaign_reports!;
  const send = (id: string, reason: string, words?: string) =>
    report(new Request(`${SITE}/api/campaigns/${id}/report`, json({ reason, words })), params(id));

  it("keeps a reason to tick and the reader's words, once a reader", async () => {
    const id = running(ANNA);
    signIn(BEN);
    expect((await send(id, "money", "It asks for donations.")).status).toBe(200);
    expect((await send(id, "money", "Again.")).status).toBe(200);
    expect(reports()).toHaveLength(1);
    expect(reports()[0]).toMatchObject({ campaign_id: id, reporter_id: BEN, reason_code: "money", reason: "It asks for donations.", status: "open", target_kind: "campaign" });
    expect(byId(id).status).toBe("active");
  });

  it("needs an account and a reason, and is not for one's own campaign", async () => {
    const id = running(ANNA);
    expect((await send(id, "unkind")).status).toBe(400);
    signIn(BEN);
    expect((await send(id, "because")).status).toBe(400);
    signIn(null);
    expect((await send(id, "unkind")).status).toBe(401);
    expect(reports()).toEqual([]);
  });

  it("hides it at once when someone says it is about them, and writes that in the log", async () => {
    const id = running(ANNA);
    signIn(BEN);
    const res = await send(id, "about_me", "That is my mother. Nobody asked us.");
    expect(res.status).toBe(200);
    // The reporter is told it was sent, and nothing about what happened next.
    expect(await res.json()).toEqual({ ok: true });
    expect(byId(id)).toMatchObject({ status: "held", held_reason: "reports; about_me" });
    expect(w.tables.community_mod_log).toMatchObject([{ action: "auto_hide", target_kind: "campaign", target_id: id, actor_name: "Auto-moderation" }]);
  });

  it("does not hide on that reason from an account made today", async () => {
    const id = running(ANNA);
    w.tables.profiles!.find((p) => p.id === BEN)!.joined_at = new Date(Date.now() - 3_600_000).toISOString();
    signIn(BEN, 0);
    await send(id, "about_me");
    expect(byId(id).status).toBe("active");
  });

  it("hides it when three readers report it, and not at two", async () => {
    const id = running(ANNA);
    signIn(BEN);
    await send(id, "unkind");
    signIn(CARA);
    await send(id, "not_prayer");
    expect(byId(id).status).toBe("active");
    signIn(DAN);
    await send(id, "money");
    expect(byId(id)).toMatchObject({ status: "held", held_reason: "reports (3)" });
  });

  it("cannot silence a campaign a moderator has read and kept", async () => {
    const id = running(ANNA, { mod_cleared_at: new Date().toISOString() });
    for (const who of [BEN, CARA, DAN]) {
      signIn(who);
      await send(id, "about_me");
    }
    expect(byId(id).status).toBe("active");
    expect(reports()).toHaveLength(3);
  });
});

describe("a moderator's decisions", () => {
  const log = () => w.tables.community_mod_log!.map((l) => l.action);

  it("approve puts a waiting campaign on the board: read, and not yet cleared against reports", async () => {
    signIn(ANNA);
    const { id } = (await (await start()).json()) as { id: string };
    expect(await approveCampaign(client(w) as never, MOD, id)).toEqual({ ok: true });
    expect(byId(id)).toMatchObject({ status: "active", held_reason: null });
    // Whoever reads a new campaign cannot know whether the person it names
    // agreed. So the first reading leaves reports able to hide it.
    expect(byId(id).mod_cleared_at).toBeNull();
    signIn(null);
    const { campaigns: list } = (await (await board(new Request(`${SITE}/api/campaigns`))).json()) as { campaigns: { id: string }[] };
    expect(list.map((c) => c.id)).toEqual([id]);
    expect(log()).toEqual(["approve_campaign"]);
    // Twice is refused: it is not waiting any more.
    expect(await approveCampaign(client(w) as never, MOD, id)).toMatchObject({ ok: false, status: 409 });
  });

  it("the whole way: read, reported by the person it names and hidden, kept by a moderator, and then not hidden again", async () => {
    // Every campaign is read before it is public, so the campaign a reader
    // can report has always been approved once. Until 2026-11-10 that first
    // approval cleared it, and no report could hide any campaign.
    signIn(ANNA);
    const { id } = (await (await start()).json()) as { id: string };
    expect(await approveCampaign(client(w) as never, MOD, id)).toEqual({ ok: true });
    const tell = (reason: string) => report(new Request(`${SITE}/api/campaigns/${id}/report`, json({ reason })), params(id));

    signIn(BEN);
    expect((await tell("about_me")).status).toBe(200);
    expect(byId(id)).toMatchObject({ status: "held", held_reason: "reports; about_me" });

    // A moderator looks, and keeps it: now it is cleared.
    expect(await approveCampaign(client(w) as never, MOD, id)).toEqual({ ok: true });
    expect(byId(id).status).toBe("active");
    expect(typeof byId(id).mod_cleared_at).toBe("string");
    expect(w.tables.prayer_campaign_reports!.map((r) => r.status)).toEqual(["dismissed"]);

    for (const who of [BEN, CARA, DAN]) {
      signIn(who);
      expect((await tell("about_me")).status).toBe(200);
    }
    expect(byId(id).status).toBe("active");
  });

  it("approve ends one whose days ran out while it waited, and does not put it up", async () => {
    const id = running(ANNA, { status: "held", ends_at: plus(-1) });
    expect(await approveCampaign(client(w) as never, MOD, id)).toEqual({ ok: true });
    expect(byId(id).status).toBe("ended");
  });

  it("remove takes it from everyone, keeps the row, and closes its reports as acted on", async () => {
    const id = running(ANNA);
    w.tables.prayer_campaign_reports!.push({ id: "r1", campaign_id: id, target_kind: "campaign", reporter_id: BEN, status: "open", reason_code: "money" });
    expect(await removeCampaign(client(w) as never, MOD, id, "Asked for money.")).toEqual({ ok: true });
    expect(byId(id)).toMatchObject({ status: "removed", removed_reason: "Asked for money.", removed_by_email: "edgar@example.com" });
    expect(w.tables.prayer_campaign_reports![0].status).toBe("actioned");
    signIn(ANNA);
    expect((await getOne(new Request(`${SITE}/api/campaigns/${id}`), params(id))).status).toBe(404);
    expect(log()).toEqual(["remove_campaign"]);
  });

  it("restore puts back what was removed, cleared, and nothing that was not", async () => {
    const id = running(ANNA, { status: "removed", removed_reason: "A mistake." });
    expect(await restoreCampaign(client(w) as never, MOD, id)).toEqual({ ok: true });
    expect(byId(id)).toMatchObject({ status: "active", removed_reason: null, removed_by_email: null });
    expect(await restoreCampaign(client(w) as never, MOD, id)).toMatchObject({ ok: false, status: 409 });
  });

  it("a dismissed report is recorded, not deleted", async () => {
    const id = running(ANNA);
    w.tables.prayer_campaign_reports!.push({ id: "r1", campaign_id: id, target_kind: "campaign", reporter_id: BEN, status: "open", reason_code: "unkind" });
    expect(await dismissCampaignReport(client(w) as never, MOD, "r1")).toEqual({ ok: true });
    expect(w.tables.prayer_campaign_reports!).toMatchObject([{ id: "r1", status: "dismissed" }]);
    expect(byId(id).status).toBe("active");
  });

  it("writes nothing a reader's account could be read from into the log", async () => {
    const id = running(ANNA);
    await removeCampaign(client(w) as never, MOD, id);
    expect(JSON.stringify(w.tables.community_mod_log)).not.toContain(ANNA);
  });
});
