import { readFileSync } from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { geolocate } from "@/lib/analytics/geo";

/**
 * A reader's internet address goes to ipwho.is alone, over https (his word, 2026-12-14: "yes drop ip-api.com").
 * ip-api.com was the second fallback, and its free tier answers only over plain http, so the address crossed the
 * network unencrypted, while the privacy page names ipwho.is alone (components/legal/PrivacyText.tsx). Cloudflare's
 * headers still place a visit first, with no outside call (geoCloudflare.test.ts).
 */

afterEach(() => vi.unstubAllGlobals());

describe("the place lookup by IP", () => {
  it("asks ipwho.is over https, and no one else when it fails", async () => {
    const asked: string[] = [];
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string | URL) => {
        asked.push(String(url));
        return new Response("{}", { status: 503 });
      }),
    );
    expect(await geolocate("203.0.113.7")).toBeNull();
    expect(asked).toEqual(["https://ipwho.is/203.0.113.7"]);
  });

  it("keeps ipwho.is's answer", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({ success: true, country: "Serbia", country_code: "RS", region: "Belgrade", city: "Belgrade", latitude: 44.8, longitude: 20.46 }),
          { status: 200 },
        ),
      ),
    );
    expect(await geolocate("203.0.113.8")).toEqual({
      country: "Serbia",
      country_code: "RS",
      region: "Belgrade",
      city: "Belgrade",
      lat: 44.8,
      lng: 20.46,
    });
  });

  it("has no address over plain http in it", () => {
    const src = readFileSync(path.join(process.cwd(), "lib/analytics/geo.ts"), "utf8");
    expect(src).not.toMatch(/http:\/\//);
    expect(src).not.toMatch(/ip-api\.com\/json/);
  });
});
