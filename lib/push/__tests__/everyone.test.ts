// Nothing goes to everyone (note N55). Most devices are here for the prayer reminders alone, and a word to "Everyone"
// reached them too. Both routes of the panel are run for real here, over a database that answers from memory: the old
// choice is refused and sends nothing, and a version's news reaches the readers who turned Update alerts on.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

type Row = Record<string, unknown>;
const ASKED = "reader-who-asked-for-news";
const PRAYERS = "reader-who-asked-for-prayers";

const state = vi.hoisted(() => ({
  tables: {} as Record<string, Record<string, unknown>[]>,
  logged: [] as Record<string, unknown>[],
  sentTo: [] as string[],
}));

vi.mock("@/lib/admin/access", () => ({ getAdminUser: async () => ({ id: "owner", email: null }) }));
vi.mock("@/lib/supabase/admin", () => ({
  createAdminClient: () => ({
    from(name: string) {
      let rows: Row[] = state.tables[name] ?? [];
      const q = {
        select: () => q,
        order: () => q,
        gt: () => q,
        eq: (k: string, v: unknown) => ((rows = rows.filter((r) => r[k] === v)), q),
        range: (a: number, b: number) => ((rows = rows.slice(a, b + 1)), q),
        insert: async (row: Row) => (state.logged.push(row), { error: null }),
        then: (done: (v: unknown) => unknown) => Promise.resolve({ data: rows, error: null }).then(done),
      };
      return q;
    },
  }),
}));
vi.mock("@/lib/push/send", () => ({
  webPushConfigured: () => true,
  webPushProblem: () => null,
  apnsConfigured: () => true,
  fcmConfigured: () => true,
  broadcastStatus: () => "sent",
  broadcast: async (_admin: unknown, _payload: unknown, to: { webSubs: { endpoint: string }[]; tokens: { token: string }[] }) => {
    state.sentTo.push(...to.webSubs.map((s) => s.endpoint), ...to.tokens.map((t) => t.token));
    return { web: { sent: to.webSubs.length, failed: 0 }, native: { sent: to.tokens.length, failed: 0 } };
  },
}));

async function ask(route: "send" | "preview", audience: string) {
  const { POST } = route === "send" ? await import("@/app/api/admin/push/send/route") : await import("@/app/api/admin/push/preview/route");
  const res = await POST(
    new Request("http://localhost/", {
      method: "POST",
      body: JSON.stringify({ title: "Purify 2.1 is here", body: "See what is new.", url: "/whats-new", audience, confirm: true }),
    }),
  );
  return { status: res.status, answer: (await res.json()) as Record<string, unknown> };
}

beforeEach(() => {
  state.logged.length = 0;
  state.sentTo.length = 0;
  state.tables = {
    profiles: [
      { id: ASKED, push_updates: true, push_shop: false },
      { id: PRAYERS, push_updates: false, push_shop: false },
    ],
    push_subscriptions: [ASKED, PRAYERS].map((user_id) => ({ endpoint: `browser of ${user_id}`, p256dh: "k", auth: "a", user_id })),
    device_push_tokens: [ASKED, PRAYERS].map((user_id) => ({ token: `phone of ${user_id}`, platform: "ios", user_id })),
  };
});

describe("a word from the panel", () => {
  it("cannot be sent to everyone: refused, nothing sent, nothing logged", async () => {
    expect((await ask("send", "all")).status).toBe(400);
    expect((await ask("preview", "all")).status).toBe(400);
    expect(state.sentTo).toEqual([]);
    expect(state.logged).toEqual([]);
  });

  it("goes, as a version's news, only to the readers who turned Update alerts on", async () => {
    expect((await ask("preview", "updates")).answer).toMatchObject({ web: 1, native: 1, total: 2 });
    expect((await ask("send", "updates")).status).toBe(200);
    expect(state.sentTo.sort()).toEqual([`browser of ${ASKED}`, `phone of ${ASKED}`]);
    expect(state.logged).toMatchObject([{ audience: "updates", recipients_count: 2 }]);
  });

  it("says why nothing went when nobody asked, and not that a key is missing", async () => {
    state.tables.profiles = [];
    const { status, answer } = await ask("send", "updates");
    expect(status).toBe(409);
    expect(answer.error).toBe("No device belongs to a reader who turned this alert on, so nothing was sent.");
  });
});

describe("the panel itself", () => {
  const panel = readFileSync(join(process.cwd(), "components/admin/releases/push.tsx"), "utf8");

  it("offers no Everyone, and opens on Update alerts", () => {
    const choices = [...panel.slice(panel.indexOf("const AUDIENCES"), panel.indexOf("];", panel.indexOf("const AUDIENCES"))).matchAll(/^ {2}\["(\w+)", "([^"]+)"\]/gm)].map((m) => [m[1], m[2]]);
    expect(choices[0]).toEqual(["updates", "Update alerts: readers who asked"]);
    expect(choices.map(([id]) => id).sort()).toEqual(["native", "plus", "pro", "shop", "updates", "web"]);
    expect(panel).toContain('useState<Audience>("updates")');
    expect(panel).not.toContain('"Everyone"');
  });
});
