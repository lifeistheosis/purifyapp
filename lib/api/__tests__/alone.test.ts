// The one call a phone makes for itself, not for the account signed in on it, carries no sign-in
// (lib/push/native.ts, sayLeaving): the website lets a row go by its token alone only when nobody is signed in.
import { afterEach, expect, it, vi } from "vitest";

vi.mock("@/lib/platform/native", () => ({ isNativeClient: () => true }));
vi.mock("@/lib/errors/report", () => ({ reportError: () => {} }));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ auth: { getSession: async () => ({ data: { session: { access_token: "a-session" } } }) } }),
}));

import { apiFetch } from "../client";

afterEach(() => vi.unstubAllGlobals());

it("carries the sign-in, unless the call is the phone's alone", async () => {
  const sent: (string | null)[] = [];
  vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
    sent.push(new Headers(init.headers).get("Authorization"));
    return new Response("{}");
  });
  await apiFetch("/api/push/device?token=t", { method: "DELETE" });
  await apiFetch("/api/push/device?token=t", { method: "DELETE" }, { alone: true });
  expect(sent).toEqual(["Bearer a-session", null]);
});
