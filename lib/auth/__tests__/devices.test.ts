import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Devices: the sign-out goes by the caller's own sign-in.
 *
 * The route itself is run, with the sign-in library itself and nothing of it made up. Only two things are: the cookies of
 * the request, and the accounts server, which writes down what it was asked.
 */

const A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const b64 = (v: unknown) => Buffer.from(JSON.stringify(v)).toString("base64url");
const exp = Math.floor(Date.now() / 1000) + 3600;
const token = (session: string) => `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: A, exp, session_id: session })}.${b64("x")}`;
const PHONE = token("the-phone");
const WEB = token("the-browser");

const jar = vi.hoisted(() => ({ all: [] as { name: string; value: string }[] }));
vi.mock("next/headers", () => ({ cookies: async () => ({ getAll: () => jar.all, set: () => {} }) }));

type Asked = { method: string; url: URL; bearer: string | null; apikey: string | null };
let asked: Asked[] = [];

/** The accounts server: it knows both sign-ins, and answers the sign-out with `status`. */
function accounts(status: number | "silent") {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      const one: Asked = {
        method: init?.method ?? "GET",
        url: new URL(String(input)),
        bearer: headers.get("authorization"),
        apikey: headers.get("apikey"),
      };
      asked.push(one);
      const say = (code: number, body: unknown) => new Response(JSON.stringify(body), { status: code, headers: { "Content-Type": "application/json" } });
      if (one.url.pathname.endsWith("/user")) {
        return [PHONE, WEB].some((t) => one.bearer === `Bearer ${t}`) ? say(200, { id: A, aud: "authenticated", email: "maria@example.com" }) : say(401, { msg: "invalid JWT" });
      }
      if (status === "silent") throw new TypeError("fetch failed");
      return status === 204 ? new Response(null, { status }) : say(status, { code: status, error_code: "refused", msg: "no" });
    }),
  );
}

const signOuts = () => asked.filter((a) => a.url.pathname.endsWith("/logout"));

async function ask(from: "app" | "website" | "nobody") {
  jar.all =
    from === "website"
      ? [{ name: "sb-house-auth-token", value: `base64-${b64({ access_token: WEB, refresh_token: "r", token_type: "bearer", expires_in: 3600, expires_at: exp, user: { id: A, aud: "authenticated" } })}` }]
      : [];
  const { POST } = await import("@/app/api/auth/signout-others/route");
  const res = await POST(
    new Request("https://purifyapp.net/api/auth/signout-others", {
      method: "POST",
      headers: from === "app" ? { Authorization: `Bearer ${PHONE}`, Origin: "https://localhost" } : {},
    }),
  );
  return { status: res.status, body: (await res.json()) as { ok?: boolean; error?: string }, origin: res.headers.get("access-control-allow-origin") };
}

beforeEach(() => {
  asked = [];
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://house.example.com");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
  vi.resetModules();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe.each([
  ["app", PHONE],
  ["website", WEB],
] as const)("the other devices, asked from the %s", (from, own) => {
  it("are signed out by the caller's own sign-in, and then it is said", async () => {
    accounts(204);
    const said = await ask(from);
    expect(signOuts()).toHaveLength(1);
    const [sent] = signOuts();
    expect(sent.method).toBe("POST");
    expect(sent.url.searchParams.get("scope")).toBe("others");
    expect(sent.bearer).toBe(`Bearer ${own}`);
    expect(sent.apikey).toBe("anon");
    expect(said).toMatchObject({ status: 200, body: { ok: true } });
  });

  it.each([401, 403, 404, 422, 429, 500, "silent"] as const)("an answer of %s is told as it is", async (status) => {
    accounts(status);
    const said = await ask(from);
    expect(signOuts().length).toBeGreaterThan(0);
    expect(said.status).toBe(500);
    expect(said.body.ok).toBeUndefined();
    expect(said.body.error).toBeTruthy();
  });
});

describe("the rest of it", () => {
  it("nobody signed in asks for nothing, and is told so", async () => {
    accounts(204);
    const said = await ask("nobody");
    expect(said).toMatchObject({ status: 401, body: { error: "Not signed in." } });
    expect(signOuts()).toHaveLength(0);
  });

  it("the apps may read the answer, a no as well as a yes", async () => {
    accounts(204);
    expect((await ask("app")).origin).toBe("https://localhost");
    accounts(500);
    expect((await ask("app")).origin).toBe("https://localhost");
  });
});
