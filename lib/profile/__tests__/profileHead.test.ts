// A Community profile as it is drawn since N41 (docs/plans/update-notes/community/profiles/README.md), rendered to static
// markup: there is no DOM here (vitest runs in node), but react-dom/server needs none, and what a reader sees of color is
// in the markup, where each cloth is a picture written out in text.
//
// What a reader would notice if this broke:
//   - a free reader's profile in gold, or in a Church color: his "two for normal users, one for plus users" gives a free
//     profile black, white and four greys, and a Plus member's the Church's colors and gold;
//   - something they chose gone from their profile, or moved to another name;
//   - a streak's count on a profile, or a number on a prayer rope medal ("on prayer, no figures");
//   - a part of a profile with nothing in it.

import { createElement, type ReactElement } from "react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Medal, MedalCase } from "@/components/community/profile/ProfileBadges";
import { ProfileFoot, ProfileHead, profileSurface, surfaceClass } from "@/components/community/profile/ProfileHead";
import { STANDING_BADGES, BADGE_ORDER, type BadgeId, type EarnedBadge } from "@/lib/profile/badges";
import { BANNER_COLORS, GREYS, THEMES, visibleCosmetics, type Cosmetics } from "@/lib/profile/cosmetics";
import { CAMPAIGNS_DOOR, profileDoors } from "@/lib/profile/doors";
import type { PublicProfile } from "@/lib/profile/publicProfile";
import { isGoldTone, oklchOf, rgbOfHex, type Rgb } from "@/lib/ui/goldTone";

const ROOT = process.cwd();
const render = (el: ReactElement) => renderToStaticMarkup(el);
/** The pictures in the markup, written out: a cloth is a data address, its colors as %23rrggbb. */
const openly = (html: string) => html.replace(/(?:%[0-9A-F]{2})+/gi, (m) => decodeURIComponent(m));

/** Every color written in a piece of markup: hex, and rgb() however it is written. */
function colors(text: string): { literal: string; rgb: Rgb }[] {
  const out: { literal: string; rgb: Rgb }[] = [];
  for (const m of text.matchAll(/(?<!url\(|&)#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])/g)) {
    const rgb = rgbOfHex(m[0]);
    if (rgb) out.push({ literal: m[0], rgb });
  }
  for (const m of text.matchAll(/rgba?\(\s*([\d.]+)[\s,_]+([\d.]+)[\s,_]+([\d.]+)/g)) {
    out.push({ literal: m[0], rgb: [Number(m[1]), Number(m[2]), Number(m[3])] as unknown as Rgb });
  }
  return out;
}

/** A grey, white or black: no hue a reader would call a color (the greys' own is 0.012). */
const greyOnly = (c: { rgb: Rgb }) => oklchOf(c.rgb).C < 0.02;
const gold = (c: { rgb: Rgb }) => isGoldTone(oklchOf(c.rgb));

/** Everything a reader could put on, gold and the Church's colors throughout. */
const SAVED: Cosmetics = {
  bannerColor: BANNER_COLORS.find((c) => c.id === "gold")!.hex,
  bannerUrl: "https://example.supabase.co/storage/v1/object/public/avatars/b/x.webp",
  themePrimary: THEMES.find((t) => t.id === "gilded")!.primary,
  themeAccent: THEMES.find((t) => t.id === "gilded")!.accent,
  decoration: "laurel",
  effect: "gold-dust",
  nameColor: "gilded",
  bannerMotion: "shimmer",
};
const NONE: Cosmetics = { bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: null, effect: null, nameColor: null, bannerMotion: null };

const BADGES: EarnedBadge[] = [
  { id: "verified", since: null },
  { id: "psalter", since: "2026-10-01T00:00:00Z" },
  { id: "streak_40", since: "2026-09-01T00:00:00Z" },
  { id: "early_reader", since: "2026-07-03T00:00:00Z" },
  { id: "bug_hunter", since: "2026-10-12T00:00:00Z" },
];

function person(cosmetics: Cosmetics): Pick<PublicProfile, "name" | "handle" | "avatar" | "status" | "cosmetics" | "clergy"> {
  return { name: "Herman", handle: "herman", avatar: null, status: "Learning the Paschal Canon by heart", cosmetics, clergy: null };
}
const head = (cosmetics: Cosmetics) => openly(render(createElement(ProfileHead, { profile: person(cosmetics), celebrating: true })));

/** The card as a reader sees it: its own colors, the band, the face, the effect, the medals and the hem at its foot. */
function card(cosmetics: Cosmetics): { markup: string; ground: string } {
  const markup = [head(cosmetics), openly(render(createElement(ProfileFoot, { cosmetics }))), render(createElement(MedalCase, { badges: BADGES }))].join("\n");
  // Red and green are the same two signs on every look of the app, a grey one too.
  const ground = JSON.stringify(Object.entries(profileSurface(cosmetics).style ?? {}).filter(([k]) => k !== "--red" && k !== "--green"));
  return { markup, ground };
}

describe("a free reader's profile (way 2)", () => {
  const free = visibleCosmetics(SAVED, false);
  const { markup, ground } = card(free);

  it("is black, white and grey: no gold and no Church color anywhere on it", () => {
    const found = [...colors(markup), ...colors(ground)];
    expect(found.length).toBeGreaterThan(20);
    expect(found.filter(gold).map((c) => c.literal)).toEqual([]);
    expect(found.filter((c) => !greyOnly(c)).map((c) => c.literal)).toEqual([]);
    // And none of the Church's colors by name (Holy Week black and Theophany's foot are greys themselves, and the medals' enamel is one).
    const church = [...BANNER_COLORS.map((c) => c.hex), ...THEMES.flatMap((t) => [t.primary, t.accent])].filter((hex) => !greyOnly({ rgb: rgbOfHex(hex)! }));
    expect(church.length).toBeGreaterThan(8);
    for (const hex of church) expect(markup + ground, hex).not.toContain(hex);
  });

  it("wears none of Plus: no frame, no effect, no name color, no moving banner, no picture", () => {
    for (const mark of ["data-frame", "data-effect", "data-light", "data-drift", "pf-sheen", "name-color", "<img"]) expect(markup, mark).not.toContain(mark);
  });

  it("keeps the color saved, shown as the nearest grey (gold, as light as Silver, is Silver)", () => {
    expect(free.bannerColor).toBe(GREYS.find((g) => g.id === "silver")!.primary);
    expect(markup).toContain(`background-color:${free.bannerColor}`);
    expect(SAVED.bannerColor).toBe("#8f6f35");
  });

  it("with nothing chosen, wears the plain cloth in the look's own colors, and its card is the page's", () => {
    const none = visibleCosmetics(NONE, false);
    const plain = head(none);
    expect(plain).toContain('data-profile-top="plain"');
    expect(plain).toContain('class="pf-weave" data-plain=""');
    expect(plain).not.toMatch(/background-color:#|gradient/);
    expect(profileSurface(none)).toEqual({ themed: false, island: false, style: undefined });
    expect(surfaceClass(profileSurface(none))).toBe("pf-ground");
    expect(render(createElement(ProfileFoot, { cosmetics: none }))).toBe("");
  });
});

describe("a Plus member's profile (way 1)", () => {
  const plus = visibleCosmetics(SAVED, true);
  const { markup, ground } = card(plus);

  it("may wear gold: the laurel, the gilded name, the gold dust, the gold leaf, the gilded theme", () => {
    expect(colors(markup).filter(gold).length).toBeGreaterThan(0);
    expect(markup).toContain('data-frame="laurel"');
    expect(markup).toContain("name-color-gilded");
    expect(markup).toContain('data-effect="gold-dust"');
    expect(markup).toContain('data-light="shimmer"');
    expect(colors(ground).some(gold)).toBe(true);
  });

  it("may wear the Church's colors: a Theotokos banner is its own blue, in its own cloth", () => {
    const blue = BANNER_COLORS.find((c) => c.id === "theotokos")!.hex;
    const top = head(visibleCosmetics({ ...SAVED, bannerColor: blue, bannerUrl: null }, true));
    expect(top).toContain(`background-color:${blue}`);
    expect(top).toContain('data-profile-top="banner"');
  });

  it("shows a picture of their own whole, over the cloth, with no shade laid on it", () => {
    const top = head(plus);
    expect(top).toMatch(/<img[^>]*class="[^"]*pf-picture/);
    const css = readFileSync(join(ROOT, "components", "community", "profile", "profile.css"), "utf8");
    expect(/\.pf-picture \{([^}]*)\}/.exec(css)?.[1]).not.toMatch(/filter|opacity|mask/);
  });

  it("wears its theme as a whole look, on the card itself, and ends in the theme's hem", () => {
    const s = profileSurface(plus);
    expect(s.themed).toBe(true);
    expect(surfaceClass(s).split(" ")).toEqual(["pf-ground", "dark-island", "theme-island"]);
    expect(Object.keys(s.style ?? {})).toEqual(["--page", "--card", "--fill", "--line", "--ink", "--quiet", "--accent", "--on", "--red", "--green"]);
    expect(render(createElement(ProfileFoot, { cosmetics: plus }))).toContain("pf-foot");
  });
});

describe("the medals", () => {
  it("are struck for every badge, silver and white, never gold or a color", () => {
    for (const id of BADGE_ORDER) {
      const svg = render(createElement(Medal, { id, size: 58 }));
      expect(svg, id).toContain(`data-medal="${id}"`);
      expect(colors(svg).filter((c) => !greyOnly(c)).map((c) => `${id} ${c.literal}`)).toEqual([]);
    }
  });

  it("set the standing badges on silver with a dark glyph, the rest on enamel with a white one", () => {
    const standing = render(createElement(Medal, { id: STANDING_BADGES[0] as BadgeId }));
    const earned = render(createElement(Medal, { id: "psalter" }));
    expect(standing).toContain("color:#16161a");
    expect(earned).toContain("color:#ffffff");
  });

  it("draw the streak's three as a prayer rope, seven, forty and a hundred knots, with no number", () => {
    for (const [id, knots, r] of [["streak_7", 7, 17], ["streak_40", 40, 19], ["streak_100", 100, 19]] as const) {
      const svg = render(createElement(Medal, { id }));
      // The knots are one ring of round dots: as many of its steps as there are knots go round it.
      const gap = Number(new RegExp(`<circle cx="50" cy="45" r="${r}"[^>]*stroke-dasharray="0 ([\\d.]+)"`).exec(svg)?.[1]);
      expect((Math.PI * 2 * r) / gap, id).toBeCloseTo(knots, 0);
      expect(svg, id).not.toContain("<text");
      expect(svg.replace(/<[^>]*>/g, ""), id).toBe("");
    }
  });

  it("light the one tapped, and the case says what the lit one means", () => {
    const html = render(createElement(MedalCase, { badges: BADGES, initial: "psalter" }));
    expect(html.match(/data-lit=""/g)?.length).toBe(1);
    expect(html).toContain("profile.badgeAbout.psalter");
    expect(html.match(/aria-pressed="true"/g)?.length).toBe(1);
  });
});

describe("the parts under the head", () => {
  const base = {
    private: false,
    postsHidden: false,
    badges: BADGES,
    bio: "Reader at our parish.",
    patronSaint: { slug: "herman-of-alaska", name: "St. Herman of Alaska" },
    favoriteVerse: null,
    joinedAt: "2026-07-03T00:00:00Z",
    parish: null,
    nowReading: null,
  } satisfies Parameters<typeof profileDoors>[0];

  it("are About, Badges and Posts, in that order; Campaigns waits for campaigns (1.9)", () => {
    expect(CAMPAIGNS_DOOR).toBe(false);
    expect(profileDoors(base)).toEqual(["about", "badges", "posts"]);
    expect(profileDoors(base, { campaigns: true })).toEqual(["about", "badges", "posts", "campaigns"]);
  });

  it("are only the ones a profile has", () => {
    expect(profileDoors({ ...base, bio: null, patronSaint: null, joinedAt: null })).toEqual(["badges", "posts"]);
    expect(profileDoors({ ...base, bio: null, patronSaint: null, joinedAt: null }, { inCommon: 2 })).toEqual(["about", "badges", "posts"]);
    expect(profileDoors({ ...base, postsHidden: true })).toEqual(["about", "badges"]);
    expect(profileDoors(base, { posts: false })).toEqual(["about", "badges"]);
  });

  it("on a private profile, About says so, and Badges holds the standing ones, if any", () => {
    const priv = { ...base, private: true, postsHidden: true, bio: null, patronSaint: null, joinedAt: null };
    expect(profileDoors({ ...priv, badges: [{ id: "verified", since: null }] })).toEqual(["about", "badges"]);
    expect(profileDoors({ ...priv, badges: [] })).toEqual(["about"]);
  });

  it("stand one under another on one scroll: none is behind a tab", () => {
    const viewer = readFileSync(join(ROOT, "components", "community", "profile", "ProfileViewer.tsx"), "utf8");
    expect(viewer).not.toMatch(/role="tab|aria-selected/);
    const order = ["<ProfileHead", "<ProfileMoment", "<ProfileAbout ", "<MedalCase ", "{postList}", "<ProfileCampaigns ", 't("profile.commonHint")', "<ProfileFoot "].map((p) => viewer.indexOf(p, viewer.indexOf("return createPortal(")));
    expect(order.every((at) => at > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });
});

describe("the head's words", () => {
  const src = readFileSync(join(ROOT, "components", "community", "profile", "ProfileHead.tsx"), "utf8");

  it("show no streak and no status bubble: the status is one line in the language's own quotation marks", () => {
    expect(src).not.toMatch(/StreakChip|StatusBubble|\.streak\b/);
    const html = head(visibleCosmetics(SAVED, false));
    // Outside a MessagesProvider the key stands for the words.
    expect(html).toContain("profile.statusAria");
    expect(html).toContain("Learning the Paschal Canon by heart");
    expect(html).toMatch(/<h2[^>]*id="profile-name"/);
  });

  it("are the app's own sans, and carry the clergy's seal beside the name", () => {
    expect(src).not.toMatch(/font-serif|\bitalic\b/);
    expect(src).toContain('<ClergySeal mark={profile.clergy.rank ?? "clergy"} size={22} />');
  });
});
