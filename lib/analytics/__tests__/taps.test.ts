import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { parseTap, tapPath } from "@/lib/analytics/taps";

const read = (f: string) => readFileSync(path.join(process.cwd(), f), "utf8");

describe("a tap's page", () => {
  it("is the path alone, without its query, hash or trailing slash", () => {
    expect(tapPath("/whats-new")).toBe("/whats-new");
    expect(tapPath("/whats-new/")).toBe("/whats-new");
    expect(tapPath("/whats-new?via=email-release-2.1#top")).toBe("/whats-new");
    expect(tapPath("/")).toBe("/");
  });

  it("is never a staff page, an /api address or something that is not a path", () => {
    for (const bad of ["/admin", "/admin/email", "/owner", "/api/track", "//evil.example", "whats-new", "", "/a/../b", "/a\\b", 5, null]) {
      expect(tapPath(bad)).toBeNull();
    }
    expect(tapPath(`/${"x".repeat(200)}`)).toBeNull();
  });
});

describe("a tap as it is counted", () => {
  it("is a clean tag and a page, nothing else", () => {
    expect(parseTap({ tag: "email-release-2.1", path: "/whats-new" })).toEqual({ tag: "email-release-2.1", path: "/whats-new" });
    expect(parseTap({ tag: "Email-Release-2.1", path: "/whats-new/" })).toEqual({ tag: "email-release-2.1", path: "/whats-new" });
  });

  it("counts an email's links only, not a post's", () => {
    expect(parseTap({ tag: "email", path: "/" })).toEqual({ tag: "email", path: "/" });
    expect(parseTap({ tag: "tiktok-bio", path: "/" })).toBeNull();
  });

  it("drops a tag that is not one, a page that is not one, and any other shape", () => {
    expect(parseTap({ tag: "a person@example.com", path: "/" })).toBeNull();
    expect(parseTap({ tag: "email-release-2.1", path: "/admin" })).toBeNull();
    expect(parseTap({ tag: "email-release-2.1" })).toBeNull();
    expect(parseTap("email-release-2.1")).toBeNull();
    expect(parseTap(null)).toBeNull();
  });
});

describe("where a tap is counted", () => {
  it("the tracker counts it the moment the tagged page opens, before the wait for input, tag and page only", () => {
    const tracker = read("components/analytics/AnalyticsTracker.tsx");
    const take = tracker.slice(tracker.indexOf("function takeTag()"), tracker.indexOf("function keptTag()"));
    expect(take).toContain("countTap(tag, window.location.pathname);");
    expect(take.indexOf("countTap(")).toBeLessThan(take.indexOf("sessionStorage"));
    expect(take).toMatch(/apiFetch\("\/api\/track\/tap"[\s\S]*body: JSON\.stringify\(\{ tag, path \}\)/);
    expect(take).toContain("looksAutomated()");
    expect(take).toContain("isEmailTag(tag)");
  });

  it("goes live only with the privacy page saying so, in English and in German", () => {
    const privacy = read("components/legal/PrivacyText.tsx").replace(/\s+/g, " ");
    expect(privacy).toContain("When you open a link from one of our emails, we also add one to a count for that email and the page the link opened, for that day. It counts taps, not people");
    expect(privacy).toContain("Wenn du einen Verweis aus einer unserer E-Mails öffnest, zählen wir außerdem für diese E-Mail");
  });

  it("the route keeps /api/track's guards and writes through count_link_tap alone", () => {
    const route = read("app/api/track/tap/route.ts");
    for (const guard of ["isAllowedNativeOrigin", "isAutomatedAgent", "rateLimited(`tap:", "parseTap(", "corsRoute(handlePOST)", "corsPreflight"]) {
      expect(route).toContain(guard);
    }
    expect(route).toContain('rpc("count_link_tap"');
    expect(route).not.toMatch(/sessionId|user_id|\.from\(/);
  });
});
