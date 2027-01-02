// What the owner's digest says of the letters about a reader's own Plus, and of a free week that is over (the end of
// the Christmas week, 2027-01-02: a chat could count who had Plus, and neither who was written to nor whether the timer
// had put the accounts back). The route is run for real, over a database that answers from memory the way Supabase does:
// a head request with its count in Content-Range.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { digestHasNoPersonalData } from "../digest";

const TOKEN = "t".repeat(48);
const NOW = new Date("2027-01-02T11:20:00Z");

/** The log of sends and the weeks, made up. */
const sent = (kind: string, sent_at: string, created_at = sent_at) => ({ kind, status: "sent", created_at, sent_at });
const SENDS = [
  sent("plus_ended", "2027-01-02T11:00:04Z"),
  // It failed yesterday morning, and went out today: the second try keeps the row of the first (lib/email/ledger.ts).
  sent("plus_ended", "2027-01-02T11:00:09Z", "2027-01-01T11:00:09Z"),
  { kind: "plus_ended", status: "failed", created_at: "2027-01-02T11:00:05Z", sent_at: null },
  sent("plus_ending", "2027-01-02T11:00:06Z"),
  // The day before, and other letters: none of them is counted.
  sent("plus_ended", "2027-01-01T11:00:04Z"),
  sent("winback", "2026-12-30T11:00:04Z"),
  sent("welcome", "2027-01-02T11:00:07Z"),
];
const WEEKS = [
  { kind: "running", settled_at: null, ends_at: "2027-01-02T04:59:00Z" },
  { kind: "running", settled_at: "2027-01-02T05:00:00Z", ends_at: "2027-01-02T04:59:00Z" },
  { kind: "running", settled_at: null, ends_at: "2027-05-09T03:59:00Z" },
  { kind: "kept", settled_at: null, ends_at: null },
];

let fail: string[] = [];
/** Tables that are not there. Asked for a count, PostgREST answers 404, and a head request has no body to say why. */
let absent: string[] = [];
const moved: string[] = [];

/** The filters these two tables are asked with, done as PostgREST does them. */
function rows(url: URL, all: Record<string, string | null>[]) {
  return all.filter((row) =>
    [...url.searchParams].every(([column, filter]) => {
      if (column === "select") return true;
      const [, op, value] = /^(\w+)\.(.*)$/.exec(filter)!;
      const held = row[column];
      if (op === "is") return value === "null" ? held === null : false;
      if (held === null) return false;
      if (op === "eq") return held === value;
      if (op === "gte") return Date.parse(held) >= Date.parse(value);
      if (op === "lt") return Date.parse(held) < Date.parse(value);
      throw new Error(`not asked before: ${filter}`);
    }),
  ).length;
}

function database(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const url = new URL(String(input instanceof Request ? input.url : input));
  const method = init?.method ?? "GET";
  const table = url.pathname.split("/").pop()!;
  const counted = (n: number) => Promise.resolve(new Response(null, { status: 200, headers: { "content-range": `*/${n}` } }));
  if (fail.includes(table)) return Promise.resolve(new Response(null, { status: 500, statusText: "down" }));
  if (absent.includes(table)) return Promise.resolve(new Response(null, { status: 404 }));
  if (table === "email_sends" || table === "plus_weeks") {
    if (method !== "HEAD") moved.push(`${method} ${table}`);
    return counted(rows(url, table === "email_sends" ? SENDS : WEEKS));
  }
  if (url.pathname.includes("/rpc/")) return Promise.resolve(Response.json(null));
  return method === "HEAD" ? counted(0) : Promise.resolve(Response.json([], { headers: { "content-range": "*/0" } }));
}

async function digest(status = 200) {
  const { GET } = await import("@/app/api/owner/digest/route");
  const { NextRequest } = await import("next/server");
  const res = await GET(new NextRequest("http://localhost/api/owner/digest", { headers: { authorization: `Bearer ${TOKEN}` } }));
  expect(res.status).toBe(status);
  return res.json();
}

beforeEach(() => {
  fail = absent = [];
  moved.length = 0;
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  vi.stubEnv("OWNER_DIGEST_TOKEN", TOKEN);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://database.test");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "made-up");
  vi.stubEnv("MERCURY_API_TOKEN", "");
  vi.stubGlobal("fetch", vi.fn(database));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("the owner's digest, the morning after a free week", () => {
  it("says what the last day's letters about Plus were, by how each ended, and nothing of the days before", async () => {
    const d = await digest();
    expect(d.letters1).toEqual({
      plus_ending: { sent: 1, pending: 0, skipped: 0, failed: 0 },
      plus_ended: { sent: 2, pending: 0, skipped: 0, failed: 1 },
      winback: { sent: 0, pending: 0, skipped: 0, failed: 0 },
    });
    expect(digestHasNoPersonalData(d)).toBe(true);
  });

  it("says how many weeks are over and not put back: not one that is, one still to come, or a member's that waits", async () => {
    expect((await digest()).weeksOver).toBe(1);
    expect(moved).toEqual([]); // head requests alone: no row leaves the database
  });

  it("says that it could not be read, never 0, and still answers the rest", async () => {
    fail = ["email_sends", "plus_weeks"];
    const d = await digest();
    expect([d.letters1, d.weeksOver, d.letters]).toEqual([null, null, null]);
    expect(d.accounts).toBeDefined();
  });

  it("says the same of a table that is not there, and gives no digest at all without the ones it stands on", async () => {
    absent = ["email_sends", "plus_weeks", "plus_events"];
    const d = await digest();
    expect([d.letters1, d.weeksOver, d.letters, d.keep]).toEqual([null, null, null, null]);
    absent = ["profiles"];
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    expect(await digest(500)).toEqual({ error: "A read failed." });
  });
});
