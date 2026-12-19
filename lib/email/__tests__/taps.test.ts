import { describe, expect, it } from "vitest";

import { mailingTag, pageName, tapsByMailing, type TapRow } from "@/lib/email/taps";

const release = { key: "release:2.1", kind: "release", firstAt: "2026-12-28T15:00:00Z" };

describe("a mailing's taps", () => {
  it("are its tag's, the send's own", () => {
    expect(mailingTag(release)).toBe("email-release-2.1");
  });

  it("add up each link over the days, most tapped first", () => {
    const rows: TapRow[] = [
      { tag: "email-release-2.1", path: "/whats-new", day: "2026-12-28", taps: 40 },
      { tag: "email-release-2.1", path: "/whats-new", day: "2026-12-29", taps: 12 },
      { tag: "email-release-2.1", path: "/", day: "2026-12-28", taps: 5 },
      { tag: "tiktok-bio", path: "/", day: "2026-12-28", taps: 9 },
    ];
    expect(tapsByMailing([release], rows, "2026-12-20").get("release:2.1")).toEqual({
      total: 57,
      links: [
        { path: "/whats-new", taps: 52 },
        { path: "/", taps: 5 },
      ],
    });
  });

  it("are 0 for a mailing sent once taps were counted, and nothing before, where 0 would mislead", () => {
    expect(tapsByMailing([release], [], "2026-12-20").get("release:2.1")).toEqual({ total: 0, links: [] });
    const old = { key: "release:2.0", kind: "release", firstAt: "2026-12-08T15:00:00Z" };
    expect(tapsByMailing([old], [], "2026-12-20").get("release:2.0")).toBeNull();
    expect(tapsByMailing([release], [], null).get("release:2.1")).toBeNull();
  });

  it("are given to neither of two mailings whose links carried the same tag", () => {
    const a = { key: "welcome", kind: "lifecycle", firstAt: "2026-12-28T15:00:00Z" };
    const b = { key: "day-3", kind: "lifecycle", firstAt: "2026-12-28T15:00:00Z" };
    expect(mailingTag(a)).toBe(mailingTag(b));
    const rows: TapRow[] = [{ tag: mailingTag(a), path: "/", day: "2026-12-28", taps: 3 }];
    const taps = tapsByMailing([a, b], rows, "2026-12-20");
    expect(taps.get("welcome")).toBeNull();
    expect(taps.get("day-3")).toBeNull();
  });
});

describe("a page's name in the admin", () => {
  it("names the two an email links to and gives any other its address", () => {
    expect(pageName("/")).toBe("Home");
    expect(pageName("/whats-new")).toBe("What's New");
    expect(pageName("/saints/nino")).toBe("/saints/nino");
  });
});
