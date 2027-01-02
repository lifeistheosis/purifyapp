import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LIST_KEY } from "@/lib/accounts/saved";
import { signOutEverywhere } from "@/lib/accounts/signOutEverywhere";
import { signOutHere } from "@/lib/accounts/signOutHere";
import { NATIVE_SESSION_KEY, readNativeStore } from "@/lib/supabase/nativeStore";

import { MemoryStorage } from "./memoryStorage";

/**
 * Sign out signs out, with a signal or without one (2.1). The apps' own client is used here, with the sign-in library
 * itself and nothing of it made up: only the network's answer is.
 */

const A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const b64 = (v: unknown) => Buffer.from(JSON.stringify(v)).toString("base64url");

/** A sign-in as the apps keep it, good for another hour. */
function kept(): string {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const session = {
    access_token: `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub: A, exp })}.${b64("x")}`,
    refresh_token: "r",
    token_type: "bearer",
    expires_in: 3600,
    expires_at: exp,
    user: { id: A, email: "maria@example.com", aud: "authenticated" },
  };
  return JSON.stringify([{ name: "sb-house-auth-token", value: `base64-${b64(session)}` }]);
}

function phone(answer: () => Promise<Response>, native = true) {
  const store = new MemoryStorage({ [NATIVE_SESSION_KEY]: kept(), [LIST_KEY]: "[]" });
  vi.stubGlobal("window", {
    localStorage: store.asStorage,
    dispatchEvent: () => true,
    addEventListener: () => {},
    removeEventListener: () => {},
    ...(native ? { Capacitor: { isNativePlatform: () => true } } : {}),
  });
  vi.stubGlobal("localStorage", store.asStorage);
  vi.stubGlobal("fetch", vi.fn(answer));
  return store;
}

async function client() {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://house.example.com");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon");
  vi.resetModules();
  const { createClient } = await import("@/lib/supabase/client");
  const auth = createClient().auth;
  const heard: string[] = [];
  auth.onAuthStateChange((event) => void heard.push(event));
  await vi.waitFor(() => expect(heard).toContain("INITIAL_SESSION"));
  return { auth, heard };
}

const noSignal = async () => {
  throw new TypeError("Failed to fetch");
};

beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => {}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("signing out in the apps", () => {
  it("the library alone keeps the sign-in when it is not answered: what this is for", async () => {
    phone(noSignal);
    const { auth, heard } = await client();
    const { error } = await auth.signOut({ scope: "local" });
    expect(error).toBeTruthy();
    expect(readNativeStore()).toHaveLength(1);
    expect(heard).not.toContain("SIGNED_OUT");
  });

  it("without a signal the phone forgets the sign-in, and every listener hears of it", async () => {
    const store = phone(noSignal);
    const { auth, heard } = await client();
    await signOutHere(auth, true);
    expect(readNativeStore()).toEqual([]);
    expect(heard).toContain("SIGNED_OUT");
    expect(store.getItem(LIST_KEY)).toBe("[]");
  });

  it("the same when the server answers that it cannot", async () => {
    phone(async () => new Response("{}", { status: 503, headers: { "Content-Type": "application/json" } }));
    const { auth, heard } = await client();
    await signOutHere(auth, true);
    expect(readNativeStore()).toEqual([]);
    expect(heard).toContain("SIGNED_OUT");
  });

  it("with a signal the server is asked once, as before", async () => {
    phone(async () => new Response(null, { status: 204 }));
    const { auth, heard } = await client();
    await signOutHere(auth, true);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(readNativeStore()).toEqual([]);
    expect(heard.filter((e) => e === "SIGNED_OUT")).toHaveLength(1);
  });

  it("the website forgets nothing by itself: its server clears the cookies", async () => {
    const signOut = vi.fn(async () => ({ error: new Error("no answer") }));
    await signOutHere({ signOut }, false);
    expect(signOut).toHaveBeenCalledTimes(1);
  });

  it("the page asks it, and forgets before it goes home even when nothing came back", () => {
    const page = readFileSync(join(process.cwd(), "app/(auth)/signout/page.tsx"), "utf8");
    expect(page).toMatch(/await signOutHere\(createClient\(\)\.auth, native\);/);
    expect(page).toMatch(/const goHome = \(\) => \{\s*if \(native\) forgetNativeSession\(\);\s*window\.location\.assign\(landing\);/);
    expect(page).toMatch(/window\.setTimeout\(goHome, 4000\)/);
  });
});

describe("signing out everywhere", () => {
  const scopes = () => vi.mocked(fetch).mock.calls.map(([url]) => new URL(String(url)).searchParams.get("scope"));

  it("asks for every device with this one's own sign-in, and then lets this one go", async () => {
    phone(async () => new Response(null, { status: 204 }));
    const own = JSON.parse(Buffer.from(JSON.parse(kept())[0].value.slice("base64-".length), "base64url").toString()).access_token;
    const { auth, heard } = await client();
    expect(await signOutEverywhere(auth, true)).toBe(true);
    expect(scopes()[0]).toBe("global");
    expect(new Headers(vi.mocked(fetch).mock.calls[0][1]?.headers).get("authorization")?.split(".")[0]).toBe(`Bearer ${own.split(".")[0]}`);
    expect(readNativeStore()).toEqual([]);
    expect(heard).toContain("SIGNED_OUT");
  });

  it.each([401, 403, 404, 500])("says it could not when the answer is %s, and stays signed in", async (status) => {
    phone(async () => new Response(JSON.stringify({ code: status, msg: "no" }), { status, headers: { "Content-Type": "application/json" } }));
    const { auth, heard } = await client();
    expect(await signOutEverywhere(auth, true)).toBe(false);
    expect(readNativeStore()).toHaveLength(1);
    expect(heard).not.toContain("SIGNED_OUT");
  });

  it("the same without a signal", async () => {
    phone(noSignal);
    const { auth } = await client();
    expect(await signOutEverywhere(auth, true)).toBe(false);
    expect(readNativeStore()).toHaveLength(1);
  });
});
