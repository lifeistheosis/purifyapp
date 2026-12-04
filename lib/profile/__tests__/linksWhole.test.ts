// A reader's links on their profile (the 2.0 gate's tap walk, Community, 2026-12-04): a
// website's address runs to 40 characters (lib/profile/socialLinks.ts), more than a phone's
// row holds beside the link's kind, and the row cut it with an ellipsis, so the reader could
// not see where a tap would take them. It wraps now, at any character, and is read whole.
// This test fails on the code of build 102.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ProfileAboutDoor } from "@/components/community/profile/ProfileCard";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { getMessages } from "@/lib/i18n";
import { shownLinks } from "@/lib/profile/socialLinks";

type ProviderProps = Parameters<typeof MessagesProvider>[0];

describe("a reader's links are read whole", () => {
  it("a long website address wraps in its row, never cut by an ellipsis", () => {
    const links = shownLinks([{ k: "website", v: "https://www.example.org/member/3169708640-a-long-name" }]);
    expect(links[0].label.length).toBeGreaterThan(30);
    const out = renderToStaticMarkup(
      createElement(
        MessagesProvider,
        { locale: "en", messages: getMessages("en") } as ProviderProps,
        createElement(ProfileAboutDoor, { profile: { bio: null, patronSaint: null, favoriteVerse: null, joinedAt: null, private: false, links } }),
      ),
    );
    const row = out.slice(out.indexOf("<ul"), out.indexOf("</ul>"));
    expect(row).toContain(links[0].label);
    expect(row).not.toMatch(/\btruncate\b|text-ellipsis|line-clamp/);
    expect(row).toMatch(new RegExp(`<span dir="auto" class="min-w-0 \\[overflow-wrap:anywhere\\]">${links[0].label.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&")}</span>`));
  });
});
