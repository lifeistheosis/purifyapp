import { beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.fn().mockResolvedValue({ error: null });
let user: Record<string, unknown>;
vi.mock("@/lib/supabase/server", () => ({ createClientFromRequest: async () => ({ auth: { getUser: async () => ({ data: { user } }) }, rpc }) }));
vi.mock("@/lib/shop/flags", async (real) => ({ ...(await real<object>()), shopEnabled: () => true }));
vi.mock("@/lib/security/ratelimit", async (real) => ({ ...(await real<object>()), rateLimited: async () => false }));

import { POST as product } from "@/app/api/shop/reviews/route";
import { POST as store } from "@/app/api/shop/store-reviews/route";

const ID = "11111111-1111-4111-8111-111111111111";
const send = async (displayName: string | null) => {
  const out: unknown[] = [];
  for (const [post, key] of [[product, "productId"], [store, "storeId"]] as const) {
    const r = await post(new Request("https://purifyapp.net/api/shop/x", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ [key]: ID, stars: 5, displayName }) }));
    expect(r.status).toBe(200);
    out.push((rpc.mock.lastCall![1] as { p_display_name: unknown }).p_display_name);
  }
  return out;
};

describe("the name on a review in the shop", () => {
  beforeEach(() => { rpc.mockClear(); user = { id: ID, email: "quiet.lamp@example.org", user_metadata: {} }; });

  it("is none when the form filled it in for a reader who chose no name", async () => {
    expect(await send("quiet.lamp")).toEqual([null, null]);
    user.email = `${"a".repeat(30)}@example.org`;
    expect(await send("a".repeat(24))).toEqual([null, null]);
    expect(await send(null)).toEqual([null, null]);
  });

  it("is what they typed", async () => {
    expect(await send("Theodora L.")).toEqual(["Theodora L.", "Theodora L."]);
  });

  it("is the name they chose, whatever it is", async () => {
    user.user_metadata = { display_name: "quiet.lamp" };
    expect(await send("quiet.lamp")).toEqual(["quiet.lamp", "quiet.lamp"]);
  });
});
