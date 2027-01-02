// The marks beside a name in Community, in the house greys (1.8, the owner's
// pick of r3-02 drew them so; an open question, built as drawn): the clergy
// seal white and softly lit, the verified tick grey, the Plus cross silver.
// Until 1.8 the seal was wine red with a gold cross, and the owner wants no
// colour in the app but white, grey and black ("that yellow is vibe coded").
//
// Each follows the palette: on Parchment the white seal is the page's ink and
// glows not at all, since white cannot glow on paper.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ClergySeal } from "@/components/community/ClergySeal";
import { SupporterMark } from "@/components/community/SupporterMark";
import roles from "@/lib/looks/roles.json";
import { luminance } from "@/lib/profile/cosmetics";

import { aPost, aReply, card, en, replies } from "./drawn";

const root = join(__dirname, "..", "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8").replace(/\r\n/g, "\n");
const css = read("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");

/** Every body of a rule whose selector list is exactly `selector`, together. */
function bodies(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(^|[{};])\\s*${escaped}\\s*\\{([^}]*)\\}`, "g");
  return [...css.matchAll(re)].map((m) => m[2]).join("\n");
}

describe("the clergy seal", () => {
  it("is white, the page's ink, with the cross cut in the page's ground", () => {
    const html = renderToStaticMarkup(createElement(ClergySeal, { mark: "priest" }));
    expect(html).toContain('class="clergy-seal"');
    expect(html).toContain('fill="var(--color-paper)"');
    expect(html).toContain('stroke="var(--color-night)"');
    // No wine and no gold left in it.
    expect(html).not.toMatch(/#[0-9a-f]{3,6}\b/i);
  });

  it("keeps its contract: a label spoken once, no tab stop, nothing for no mark", () => {
    const html = renderToStaticMarkup(createElement(ClergySeal, { mark: "clergy" }));
    expect(html).toContain('role="img"');
    expect(html).not.toContain("tabindex");
    expect(html).toContain('aria-hidden="true"');
    expect(renderToStaticMarkup(createElement(ClergySeal, { mark: null }))).toBe("");
  });
});

describe("the verified tick", () => {
  const tick = (html: string) => /<svg[^>]*class="verified-tick shrink-0"[^>]*>[\s\S]*?<\/svg>/.exec(html)?.[0] ?? "";

  it("is a grey disc, with a tick that reads on it on every look", () => {
    const badge = tick(card(aPost({ author_verified: true })));
    expect(badge).toContain('class="verified-tick-disc"');
    expect(badge).toContain(`aria-label="${en["community.verified"]}"`);
    // It was the near-white accent (text-gold) before 1.8.
    expect(badge).not.toContain("text-gold");
    const role = /stroke="var\(--([a-z]+)\)"/.exec(badge)?.[1];
    expect(role).toBeDefined();
    for (const look of Object.values(roles) as Record<string, string>[]) {
      // The disc as it is mixed below: 62 parts of the ink, 38 of the page.
      const part = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
      const disc = `#${[1, 3, 5].map((i) => Math.round(part(look.ink, i) * 0.62 + part(look.page, i) * 0.38).toString(16).padStart(2, "0")).join("")}`;
      const [light, dark] = [luminance(disc), luminance(look[role!])].sort((x, y) => y - x);
      expect((light + 0.05) / (dark + 0.05), `${look.name}: the tick on its disc`).toBeGreaterThanOrEqual(3);
    }
  });

  it("mixes its grey from the page's own ink and ground, so it is grey on every palette", () => {
    const disc = bodies(".verified-tick-disc");
    expect(disc).toMatch(/fill:\s*#a9abb3;/);
    expect(disc).toMatch(/fill:\s*color-mix\(in srgb, var\(--color-paper\) 62%, var\(--color-night\)\);/);
  });

  it("stands beside a verified writer's name in the feed and in a thread, and beside no other", () => {
    expect(tick(card(aPost({ author_verified: true })))).not.toBe("");
    expect(tick(replies({ replies: [aReply({ author_verified: true })] }))).not.toBe("");
    expect(tick(card(aPost()))).toBe("");
    expect(tick(replies({ replies: [aReply()] }))).toBe("");
  });
});

describe("the Plus cross", () => {
  it("is the Premium silver", () => {
    const html = renderToStaticMarkup(createElement(SupporterMark, { tier: "plus" }));
    expect(html).toContain('stroke="var(--color-premium)"');
    expect(html).not.toContain("--color-festal");
  });
});
