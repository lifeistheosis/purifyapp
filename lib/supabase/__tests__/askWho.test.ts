import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MemoryStorage } from "@/lib/accounts/__tests__/memoryStorage";
import { NATIVE_SESSION_KEY } from "@/lib/supabase/nativeStore";

/**
 * "Who is this reader?" is asked once as the app opens, and never answered with another reader
 * (lib/supabase/askWho.ts). The apps' own client is used here, with the sign-in library itself and nothing of it made
 * up: only the account server is.
 */

const ANNA = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const BEN = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const b64 = (v: unknown) => Buffer.from(JSON.stringify(v)).toString("base64url");
const HOUR = 3600;

function signIn(who: string, session: string, { left = HOUR, changed = "1" } = {}) {
  const exp = Math.floor(Date.now() / 1000) + left;
  return {
    access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: who, session_id: session, exp })}.${b64("x")}`,
    refresh_token: `${who}|${session}`,
    token_type: "bearer",
    expires_in: left,
    expires_at: exp,
    user: { id: who, aud: "authenticated", updated_at: changed },
  };
}
const kept = (s: ReturnType<typeof signIn>) =>
  JSON.stringify([{ name: "sb-house-auth-token", value: `base64-${b64(s)}` }]);

/** The account server: who it was asked about, in order, and how it answers. */
const server = { asked: [] as string[], wait: [] as Promise<void>[], status: 200, signal: true };
const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
async function answer(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const url = new URL(String(input));
  if (!server.signal) throw new TypeError("Failed to fetch");
  if (url.pathname.endsWith("/logout")) return new Response(null, { status: 204 });
  if (url.pathname.endsWith("/token")) {
    const [who, session] = (JSON.parse(String(init?.body)) as { refresh_token: string }).refresh_token.split("|");
    return json(200, signIn(who, session));
  }
  const bearer = new Headers(init?.headers).get("authorization")!.slice("Bearer ".length);
  const { sub } = JSON.parse(Buffer.from(bearer.split(".")[1], "base64url").toString()) as { sub: string };
  server.asked.push(sub);
  await server.wait.shift();
  if (server.status !== 200) return json(server.status, { code: "no", message: "no" });
  return json(200, { id: sub, aud: "authenticated" });
}
/** Holds the next answer until it is let go. */
function held() {
  let go!: () => void;
  server.wait.push(new Promise<void>((r) => (go = r)));
  return () => go();
}

let store: MemoryStorage;
async function open(first: ReturnType<typeof signIn> | null) {
  store = new MemoryStorage(first ? { [NATIVE_SESSION_KEY]: kept(first) } : {});
  vi.stubGlobal("window", {
    localStorage: store.asStorage,
    dispatchEvent: () => true,
    addEventListener: () => {},
    removeEventListener: () => {},
    Capacitor: { isNativePlatform: () => true },
  });
  vi.stubGlobal("localStorage", store.asStorage);
  vi.stubGlobal("document", { cookie: "", visibilityState: "visible", addEventListener: () => {}, removeEventListener: () => {} });
  vi.stubGlobal("fetch", vi.fn(answer));
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://house.example.com");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
  vi.resetModules();
  const { createClient } = await import("@/lib/supabase/client");
  const { askWho, SHARED_MS } = await import("@/lib/supabase/askWho");
  const auth = createClient().auth;
  await auth.getSession();
  const become = async (s: ReturnType<typeof signIn>) => {
    const { error } = await auth.setSession({ access_token: s.access_token, refresh_token: s.refresh_token });
    expect(error).toBeNull();
    // setSession asks about the newcomer itself; that one is the library's own.
    server.asked.pop();
  };
  const who = async () => (await askWho()).data.user?.id ?? null;
  return { auth, askWho, who, become, SHARED_MS };
}

beforeEach(() => {
  Object.assign(server, { asked: [], wait: [], status: 200, signal: true });
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

/** Who still asks for itself, and why. Nothing here runs as the app opens. */
const FOR_ITSELF: Record<string, string> = {
  "lib/supabase/askWho.ts": "the one question",
  "lib/library/seenSync.ts": "what it does when nobody gives it a way to ask; the app gives it askWho",
  "components/account/security/OAuthConnectionsCard.tsx": "the sign-ins linked to the account, just changed",
  "components/account/security/SecurityTabClient.tsx": "the account as it is now, on its own page",
  "components/billing/PlusPaywall.tsx": "a purchase",
  "components/shop/RequestFormIsland.tsx": "a form of the shop, as it is opened",
  "components/shop/WriteReviewForm.tsx": "a form of the shop, as it is opened",
  "components/shop/WriteStoreReviewForm.tsx": "a form of the shop, as it is opened",
  "lib/shop/catalogClient.ts": "the reader's own orders and requests, on their pages",
  "lib/trapeza/client.ts": "the reader's own recipes, on their page",
  "lib/entitlements/server.ts": "the website's server: each caller, every time",
  "lib/supabase/middleware.ts": "the website's server: each caller, every time",
};

describe("asked once", () => {
  it("is one question for every part of the app that opens, and for the next ones too", async () => {
    const { who } = await open(signIn(ANNA, "one"));
    expect(await Promise.all(Array.from({ length: 25 }, who))).toEqual(Array(25).fill(ANNA));
    expect(await who()).toBe(ANNA);
    expect(server.asked).toEqual([ANNA]);
  });

  it("is asked again after half a minute", async () => {
    const { who, SHARED_MS } = await open(signIn(ANNA, "one"));
    const now = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(now);
    await who();
    vi.spyOn(Date, "now").mockReturnValue(now + SHARED_MS - 5);
    await who();
    expect(server.asked).toHaveLength(1);
    vi.spyOn(Date, "now").mockReturnValue(now + SHARED_MS + 5);
    await who();
    expect(server.asked).toHaveLength(2);
    // A clock set back does not make an answer last.
    vi.spyOn(Date, "now").mockReturnValue(now - 60_000);
    await who();
    expect(server.asked).toHaveLength(3);
  });

  it("is still one question when the token is renewed on the way", async () => {
    const { who } = await open(signIn(ANNA, "one", { left: 30 }));
    expect(await Promise.all([who(), who(), who()])).toEqual([ANNA, ANNA, ANNA]);
    expect(await who()).toBe(ANNA);
    expect(server.asked).toEqual([ANNA]);
  });

  it("asks nothing when nobody is signed in", async () => {
    const { who } = await open(null);
    expect(await Promise.all([who(), who()])).toEqual([null, null]);
    expect(server.asked).toEqual([]);
  });
});

describe("never answered with another reader, in the same minute", () => {
  it("a sign-in", async () => {
    const { who, become } = await open(null);
    expect(await who()).toBe(null);
    await become(signIn(ANNA, "one"));
    expect(await who()).toBe(ANNA);
  });

  it("a sign-out", async () => {
    const { who, auth } = await open(signIn(ANNA, "one"));
    expect(await who()).toBe(ANNA);
    await auth.signOut({ scope: "local" });
    expect(await who()).toBe(null);
  });

  it("another account, and the first one back", async () => {
    const { who, become } = await open(signIn(ANNA, "one"));
    expect(await who()).toBe(ANNA);
    await become(signIn(BEN, "two"));
    expect(await who()).toBe(BEN);
    await become(signIn(ANNA, "one"));
    expect(await who()).toBe(ANNA);
  });

  it("a sign-out while it is being asked", async () => {
    const { who, auth } = await open(signIn(ANNA, "one"));
    const go = held();
    const both = Promise.all([who(), who()]);
    await vi.waitFor(() => expect(server.asked).toHaveLength(1));
    store.asStorage.removeItem(NATIVE_SESSION_KEY);
    go();
    expect(await both).toEqual([null, null]);
    await auth.signOut({ scope: "local" });
  });

  it("another account while it is being asked", async () => {
    const { who } = await open(signIn(ANNA, "one"));
    const go = held();
    const both = Promise.all([who(), who()]);
    await vi.waitFor(() => expect(server.asked).toHaveLength(1));
    store.asStorage.setItem(NATIVE_SESSION_KEY, kept(signIn(BEN, "two")));
    go();
    expect(await both).toEqual([BEN, BEN]);
    expect(await who()).toBe(BEN);
    expect(server.asked).toEqual([ANNA, BEN]);
  });

  it("the same account signed in again, or changed, is asked about anew", async () => {
    const { who } = await open(signIn(ANNA, "one"));
    await who();
    store.asStorage.setItem(NATIVE_SESSION_KEY, kept(signIn(ANNA, "later")));
    await who();
    expect(server.asked).toHaveLength(2);
    store.asStorage.setItem(NATIVE_SESSION_KEY, kept(signIn(ANNA, "later", { changed: "2" })));
    await who();
    expect(server.asked).toHaveLength(3);
  });
});

describe("what is not an answer is not kept", () => {
  it("no signal: the error is the library's own, and the next one asks again", async () => {
    const { askWho, who } = await open(signIn(ANNA, "one"));
    server.signal = false;
    const { data, error } = await askWho();
    expect(data.user).toBe(null);
    // What tells "could not ask" from "nobody" in lib/entitlements/client.ts.
    expect(error?.status ?? 0).toBeLessThan(400);
    server.signal = true;
    expect(await who()).toBe(ANNA);
  });

  it("a server that is down: the same", async () => {
    const { askWho, who } = await open(signIn(ANNA, "one"));
    server.status = 503;
    const { data, error } = await askWho();
    expect(data.user).toBe(null);
    expect(error?.status).toBe(503);
    server.status = 200;
    expect(await who()).toBe(ANNA);
  });
});

describe("for who builds something of the account's upon it (now)", () => {
  it("shares a question on its way, and never an answer already given", async () => {
    const { askWho, who } = await open(signIn(ANNA, "one"));
    const now = async () => (await askWho({ now: true })).data.user?.id;
    expect(await Promise.all([who(), now(), who(), now()])).toEqual([ANNA, ANNA, ANNA, ANNA]);
    expect(server.asked).toHaveLength(1);
    expect(await now()).toBe(ANNA);
    expect(server.asked).toHaveLength(2);
    // And that newer answer is the shared one.
    await who();
    expect(server.asked).toHaveLength(2);
  });
});

describe("who may use it", () => {
  const files = execFileSync("git", ["ls-files", "-co", "--exclude-standard", "app", "components", "lib"], { encoding: "utf8" })
    .split("\n")
    .filter((f) => /\.tsx?$/.test(f) && !f.includes("__tests__"));
  const read = (f: string) => readFileSync(f, "utf8").replace(/^\s*(\/\/|\*|\/\*).*$/gm, "");

  it("no route and nothing on the server: there each caller is asked, every time", () => {
    const users = files.filter((f) => /supabase\/askWho"/.test(read(f)));
    expect(users.length).toBeGreaterThan(8);
    expect(users.filter((f) => f.startsWith("app/") || /^import "server-only"/m.test(read(f)))).toEqual([]);
  });

  it("what runs as the app opens asks here, and not for itself", () => {
    const alone = files.filter((f) => !f.startsWith("app/") && /\.auth\s*\.getUser\(/.test(read(f)) && !/^import "server-only"/m.test(read(f)));
    expect(alone.sort()).toEqual(Object.keys(FOR_ITSELF).sort());
  });
});
