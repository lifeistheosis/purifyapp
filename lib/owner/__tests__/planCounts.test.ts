// Each reading plan's begun and finished, in the owner's digest (note N76, Great Lent: "one number, of those who
// began, how many finished"). The route is run for real, over a database that answers from memory the way Supabase
// does: a head request with its count in Content-Range.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { READING_PLANS } from "@/lib/plans/plans";
import { digestHasNoPersonalData } from "../digest";
import { planLines } from "../planLines.mjs";

const TOKEN = "t".repeat(48);

/** What the devices sent (lib/analytics/featureCounting.ts), made up. */
const EVENTS = [
  ...Array.from({ length: 5 }, () => ({ name: "plan_begun", plan: "nativity" })),
  ...Array.from({ length: 2 }, () => ({ name: "plan_finished", plan: "nativity" })),
  { name: "plan_begun", plan: "psalter" },
  // Somebody's own words, in the shape of an id.
  { name: "plan_begun", plan: "a-made-up-plan" },
];

/** Every request for the plans' counts, and whether the database fails them. */
const asked: { method: string; prefer: string; plan: string | null; name: string | null }[] = [];
let plansFail = false;

function database(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const url = new URL(String(input instanceof Request ? input.url : input));
  const headers = new Headers(init?.headers);
  const method = init?.method ?? "GET";
  const plan = url.searchParams.get("props->>plan");
  if (url.pathname.endsWith("/analytics_events")) {
    const name = url.searchParams.get("name");
    asked.push({ method, prefer: headers.get("prefer") ?? "", plan, name });
    if (plansFail) return Promise.resolve(new Response(null, { status: 500, statusText: "down" }));
    const n = EVENTS.filter((e) => `eq.${e.name}` === name && `eq.${e.plan}` === plan).length;
    return Promise.resolve(new Response(null, { status: 200, headers: { "content-range": `*/${n}` } }));
  }
  if (url.pathname.includes("/rpc/")) return Promise.resolve(Response.json(null));
  if (method === "HEAD") return Promise.resolve(new Response(null, { status: 200, headers: { "content-range": "*/0" } }));
  return Promise.resolve(Response.json([], { headers: { "content-range": "*/0" } }));
}

async function digest() {
  const { GET } = await import("@/app/api/owner/digest/route");
  const { NextRequest } = await import("next/server");
  return GET(new NextRequest("http://localhost/api/owner/digest", { headers: { authorization: `Bearer ${TOKEN}` } }));
}

beforeEach(() => {
  asked.length = 0;
  plansFail = false;
  vi.stubEnv("OWNER_DIGEST_TOKEN", TOKEN);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://database.test");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "made-up");
  vi.stubEnv("MERCURY_API_TOKEN", "");
  vi.stubGlobal("fetch", vi.fn(database));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("the owner's digest says how many began and finished each reading plan", () => {
  it("counts every plan Purify has, a true zero among them, and no other word", async () => {
    const res = await digest();
    expect(res.status).toBe(200);
    const { plans, ...rest } = await res.json();
    expect(Object.keys(plans).sort()).toEqual(READING_PLANS.map((p) => p.id).sort());
    expect(plans.nativity).toEqual({ begun: 5, finished: 2 });
    expect(plans.psalter).toEqual({ begun: 1, finished: 0 });
    expect(plans.holyweek).toEqual({ begun: 0, finished: 0 });
    expect(JSON.stringify(plans)).not.toContain("made-up");
    expect(digestHasNoPersonalData({ plans, ...rest })).toBe(true);
  });

  it("moves no rows: each count is a head request", async () => {
    await digest();
    expect(asked).toHaveLength(READING_PLANS.length * 2);
    for (const a of asked) expect(a, JSON.stringify(a)).toMatchObject({ method: "HEAD", prefer: expect.stringContaining("count=exact") });
  });

  it("says that they could not be read, never 0, and still answers the rest", async () => {
    plansFail = true;
    const res = await digest();
    expect(res.status).toBe(200);
    const d = await res.json();
    expect(d.plans).toBeNull();
    expect(d.accounts).toBeDefined();
  });
});

describe("the owner's report prints them", () => {
  it("the most begun first, each with both counts", () => {
    expect(planLines({ psalter: { begun: 1, finished: 0 }, nativity: { begun: 5, finished: 2 }, holyweek: { begun: 0, finished: 0 } })).toEqual([
      "Reading plans, once for each on a device since 1.9:",
      "  nativity: 5 begun, 2 finished",
      "  psalter: 1 begun, 0 finished",
      "  holyweek: 0 begun, 0 finished",
    ]);
  });

  it("names them as missing when the read failed, and while the live website is the older one", () => {
    expect(planLines(null)).toEqual(["Reading plans: could not read"]);
    expect(planLines(undefined)).toEqual(["Reading plans: missing, the live website does not send them yet"]);
  });
});
