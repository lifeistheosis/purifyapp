// A prayer campaign its writer attaches to their own Community post (2.0). His word, 2026-11-29:
// "allow a user to attach their prayer campaign into their own community post". The post keeps the
// campaign's id; the feed draws the board's own row of it (2.1), as it stands, and only while the campaign
// is open to every reader. Only the writer's own campaign, never someone else's, a held one, one kept
// to a circle, one of July's, or into a circle's thread.

import type { SupabaseClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { campaignHref } from "@/lib/campaigns/href";
import { KIND_LABEL, type PublicCampaign } from "@/lib/campaigns/model";
import { iconOfNeed, needRow } from "@/lib/campaigns/need";
import { standingLabel } from "@/lib/campaigns/words";
import { postInput } from "@/lib/community/newPost";
import type { FlorilegiumItem } from "@/lib/florilegium/florilegium";
import { cappedApi } from "@/lib/supabase/__tests__/cappedApi";

import { aPost, attr, card, en, tags, words } from "./drawn";

type Row = Record<string, unknown>;
const ANNA = "11111111-1111-4111-8111-111111111111";
const BEN = "22222222-2222-4222-8222-222222222222";
const HERS = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa"; // Anna's, read and open to all
const HERS_HELD = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb"; // Anna's, waiting for a moderator
const HERS_CIRCLE = "cccccccc-cccc-4ccc-8ccc-cccccccccccc"; // Anna's, kept to a circle
const HERS_JULY = "dddddddd-dddd-4ddd-8ddd-dddddddddddd"; // Anna's, one of July's (no days)
const HIS = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee"; // Ben's
const GROUP = "ffffffff-ffff-4fff-8fff-ffffffffffff";

const state = vi.hoisted(() => ({
  admin: null as unknown,
  user: null as null | { id: string; email?: string; created_at?: string; user_metadata?: Record<string, unknown> },
  /** Campaigns are open to the reader who is looking. */
  open: true,
}));
vi.mock("@/lib/campaigns/useCampaignsOpen", async (original) => ({ ...(await original<object>()), useCampaignsOpen: () => state.open }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => state.admin }));
vi.mock("@/lib/supabase/server", () => ({
  createClientFromRequest: async () => ({ auth: { getUser: async () => ({ data: { user: state.user }, error: null }) } }),
}));
vi.mock("@/lib/security/ratelimit", () => ({ rateLimited: async () => false, ipKey: () => "203.0.113.9" }));
vi.mock("@/lib/community/adminStanding", () => ({ requestStanding: async () => "reader" }));
vi.mock("@/lib/community/groupAccess", () => ({ callerIsGroupMember: async () => true }));
vi.mock("@/lib/moderation/server", () => ({
  censorPost: async (_admin: unknown, input: { title?: string | null; body?: string | null }) => ({ title: input.title ?? null, body: input.body ?? null, hits: 0 }),
  censorName: async (_admin: unknown, name: string) => name,
  getBlockedHosts: async () => [],
}));
vi.mock("@/lib/community/trustServer", async (importOriginal) => {
  const real = await importOriginal<typeof import("@/lib/community/trustServer")>();
  const { TRUST_LIMITS } = await import("@/lib/community/trust");
  return { ...real, readTrust: async () => ({ level: "member", limits: TRUST_LIMITS.member, facts: {} }) };
});

const campaign = (id: string, creator: string, over: Row = {}): Row => ({
  id, creator_id: creator, title: `Campaign ${id.slice(0, 4)}`, for_whom: "living", status: "active", audience: "public", image_url: null, days: 30, ...over,
});

function world() {
  const tables = {
    community_posts: [] as Row[],
    community_post_replies: [] as Row[],
    community_text_holds: [] as Row[],
    community_notifications: [] as Row[],
    community_blocks: [] as Row[],
    community_mutes: [] as Row[],
    community_reports: [] as Row[],
    community_mod_log: [] as Row[],
    prayer_campaign_group_members: [{ group_id: GROUP, user_id: ANNA }] as Row[],
    user_badges: [] as Row[],
    profiles: [] as Row[],
    prayer_campaigns: [
      campaign(HERS, ANNA, { image_url: "icon:pentecost", for_whom: "departed", intention: "departed" }),
      campaign(HERS_HELD, ANNA, { status: "held" }),
      campaign(HERS_CIRCLE, ANNA, { audience: "circle" }),
      campaign(HERS_JULY, ANNA, { days: null }),
      campaign(HIS, BEN),
    ] as Row[],
  };
  const { client } = cappedApi(tables, { community_bump_reply_count: () => [] });
  state.admin = client as SupabaseClient;
  return tables;
}

const as = (id: string) => {
  state.user = { id, email: `${id.slice(0, 4)}@example.com`, created_at: "2025-01-01T00:00:00.000Z", user_metadata: {} };
};

async function post(body: Row) {
  const { POST } = await import("@/app/api/community/posts/route");
  const res = await POST(new Request("https://purifyapp.net/api/community/posts", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }));
  return { status: res.status, json: (await res.json()) as Row };
}

async function feed() {
  const { GET } = await import("@/app/api/community/posts/route");
  const res = await GET(new Request("https://purifyapp.net/api/community/posts"));
  return ((await res.json()) as { posts: Row[] }).posts;
}

const WORDS = { kind: "discussion", title: "Pray with us", body: "Forty days for the martyrs of Oromia." };

beforeEach(() => {
  process.env.NEXT_PUBLIC_COMMUNITY_ENABLED = "1";
});

describe("a campaign with its writer's own post", () => {
  it("goes with the post, and the feed draws its card from the campaign as it stands", async () => {
    const t = world();
    as(ANNA);
    const { status } = await post({ ...WORDS, campaignId: HERS });
    expect(status).toBe(200);
    expect(t.community_posts).toHaveLength(1);
    expect(t.community_posts[0].attached_campaign).toBe(HERS);
    const [shown] = await feed();
    // What is asked goes with it since 2.1: a row with no icon chosen wears that need's own.
    expect(shown.campaign).toEqual({ id: HERS, title: "Campaign aaaa", for_whom: "departed", banner: "pentecost", intention: "departed", status: "active" });
    // Nothing of who started it: the card carries no account.
    expect(JSON.stringify(shown.campaign)).not.toContain(ANNA);
  });

  it("is never someone else's, a held one, one kept to a circle or one of July's, and nothing is written", async () => {
    const t = world();
    as(ANNA);
    for (const id of [HIS, HERS_HELD, HERS_CIRCLE, HERS_JULY, "not-a-campaign"]) {
      const { status, json } = await post({ ...WORDS, campaignId: id });
      expect(status, id).toBe(400);
      if (id !== "not-a-campaign") expect(json.code, id).toBe("campaign_not_yours");
    }
    expect(t.community_posts).toHaveLength(0);
  });

  it("does not go into a circle's thread", async () => {
    const t = world();
    as(ANNA);
    const { status, json } = await post({ ...WORDS, groupId: GROUP, campaignId: HERS });
    expect([status, json.code]).toEqual([400, "campaign_in_circle"]);
    expect(t.community_posts).toHaveLength(0);
  });

  it("leaves the post standing, and its card gone, once the campaign is no longer open to every reader", async () => {
    const t = world();
    as(ANNA);
    expect((await post({ ...WORDS, campaignId: HERS })).status).toBe(200);
    t.prayer_campaigns.find((c) => c.id === HERS)!.status = "held";
    const [shown] = await feed();
    expect(shown.title).toBe("Pray with us");
    expect(shown.campaign).toBeUndefined();
  });

  it("is optional: a post with none is as it always was", async () => {
    const t = world();
    as(BEN);
    expect((await post(WORDS)).status).toBe(200);
    expect(t.community_posts[0].attached_campaign ?? null).toBeNull();
    expect((await feed())[0].campaign).toBeUndefined();
  });
});

describe("the screens", () => {
  const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

  it("offer the writer's own campaigns under the words, in the feed only, where campaigns are open to them", () => {
    const write = read("components/community/write/NewPost.tsx");
    expect(write).toContain("{campaignsOpen && !inGroup ? <PostCampaignPick key={draft.id} picked={draft.attached ?? null} onPick={(attached) => change({ attached })} /> : null}");
    // It goes with the reader's own words and with a line they share.
    const draft = { id: "a", group: null, kind: "discussion" as const, title: "", body: "A few words.", chapter: null, line: null, attached: { id: HERS } as PublicCampaign, at: 0 };
    const line: FlorilegiumItem = { id: "l", addedAt: 0, kind: "scripture", text: "Jesus wept.", reference: "John 11:35", book: "john", chapter: 11, verse: 35 };
    expect(postInput(draft, null)).toMatchObject({ kind: "discussion", campaignId: HERS });
    expect(postInput({ ...draft, kind: "share" }, line)).toMatchObject({ kind: "scripture", campaignId: HERS });
    expect(postInput({ ...draft, attached: null }, null)).toMatchObject({ campaignId: null });
    const pick = read("components/community/PostCampaignPick.tsx");
    expect(pick).toContain('return c.status !== "held" && !c.circle && c.days !== null;');
    // Under its row, in the page: a sheet opened from the composer stood behind it (walked 2026-11-29).
    expect(pick).not.toContain("<Sheet");
    expect(pick).toContain('aria-expanded={open}');
  });

  it("draw the one attached as the board's own row, for a reader campaigns are open to", () => {
    const post = aPost({ campaign: { id: HERS, title: "Forty days for a friend", for_whom: "living", banner: null, intention: "healing", status: "active" } });
    state.open = true;
    const shown = card(post);
    expect(words(shown)).toContain(`Forty days for a friend ${en["community.prayTogether"]} · ${en[KIND_LABEL.healing]}`);
    expect(tags(shown, "<a ").map((a) => attr(a, "href"))).toContain(campaignHref(HERS));
    expect(read("components/community/PostCampaignCard.tsx")).toContain("<PersonRow");
    // The icon it chose, or its need's own; and one that is over says so in place of what was asked.
    const icon = (over: object) => attr(tags(card({ ...post, campaign: { ...post.campaign!, ...over } }), ' src="/icons/')[0], "src");
    expect([icon({}), icon({ banner: "pentecost" })]).toEqual([needRow(iconOfNeed({ forWhom: "living", kind: "healing" })), needRow("pentecost")]);
    expect(words(card({ ...post, campaign: { ...post.campaign!, status: "answered" } }))).toContain(`${en["community.prayTogether"]} · ${en[standingLabel("answered")!]}`);
    // A post its writer took down keeps none of it, and a reader campaigns are closed to reads the post on its own words.
    expect(words(card({ ...post, removed_by_author: true }))).not.toContain("Forty days");
    state.open = false;
    expect(words(card(post))).not.toContain("Forty days");
    expect(words(card(post))).toContain("A few words.");
  });

  it("the migration can run twice and leaves a post standing when its campaign goes", () => {
    const sql = read("supabase/migrations/20261129005240_post_attached_campaign.sql");
    expect(sql).toContain("add column if not exists attached_campaign uuid;");
    expect(sql).toContain("if not exists (select 1 from pg_constraint where conname = 'community_posts_attached_campaign_fkey')");
    expect(sql).toContain("on delete set null");
    expect(sql).toContain("create index if not exists community_posts_attached_campaign_idx");
  });
});
