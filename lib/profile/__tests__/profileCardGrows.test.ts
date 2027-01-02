/**
 * The profile card grows on a transform, never by moving in layout (Updates
 * 25's walk, the profile card's jumps). Placed by its foot, the card's top
 * moved in layout by the whole of what the profile added when it came: the
 * browser reported 240px in one frame, then 46, 40, 34 and 28px a frame as its
 * height was handed over. Placed by its top and lifted by its own height, its
 * top stays put in layout and the growth is the lift's. And the status line,
 * the one row of the face the feed did not know, now comes with the feed, so
 * it no longer pushes the rows under it down when the profile arrives. So
 * does the name the writer goes by now (the arbiter's call, 2026-11-13): a
 * post keeps the name its writer had when posting, and ivan.rizevski's card
 * heading, "IvanTheHumbleSinner", moved 62px sideways when the profile came.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { writerSeed } from "@/components/community/feed/Writer";
import { aPost, aReply } from "@/lib/community/__tests__/drawn";
import { authorsNow, colorsOf, nameOf, statusOf } from "@/lib/community/authorStatus";
import { BUILT_IN_TERMS } from "@/lib/moderation/terms";
import { GREYS, cardColors, visibleCosmetics } from "@/lib/profile/cosmetics";

const read = (file: string) => readFileSync(join(process.cwd(), file), "utf8");
const VIEWER = read("components/community/profile/ProfileViewer.tsx");

/** What is asked of the writers' profiles, and what was asked before a profile could be private. */
const COLS_BEFORE_PRIVATE = "handle, display_name, status_text, banner_color, theme_primary, theme_accent";
const COLS = `${COLS_BEFORE_PRIVATE}, profile_private`;

type Answer = { data: unknown[] | null; error: { code?: string; message?: string } | null };

/** A stand-in for the admin client: answers each select by its column list, and records what was asked. */
function admin(answers: Record<string, Answer>) {
  const asked: { cols: string; handles: string[] }[] = [];
  const client = {
    from(table: string) {
      // The mask's own list (lib/moderation/server.ts): none of the team's words, so the built-in list stands.
      if (table === "community_filter_terms") {
        const none = { order: () => none, range: () => Promise.resolve({ data: [], error: null }) };
        return { select: () => none };
      }
      expect(table).toBe("profiles");
      return {
        select(cols: string) {
          return {
            in(col: string, handles: string[]) {
              expect(col).toBe("handle");
              asked.push({ cols, handles });
              return Promise.resolve(answers[cols] ?? { data: [], error: null });
            },
          };
        },
      };
    },
  };
  return { client: client as never, asked };
}

describe("the profile card grows on a transform", () => {
  it("is placed by its top and lifted by its own height, centred on a wide screen by half of it", () => {
    const dialog = /className="fixed inset-0 z-\[80\] ([^"]*)"/.exec(VIEWER)?.[1] ?? "";
    expect(dialog.split(" ")).toContain("items-start");
    expect(dialog).not.toMatch(/items-end|items-center/);
    const panel = /ref=\{panelRef\}\s*data-profile-card\s*className=\{cn\(\s*"([^"]*)"/.exec(VIEWER)?.[1] ?? "";
    for (const cls of ["top-full", "-translate-y-full", "md:top-1/2", "md:-translate-y-1/2"]) expect(panel.split(" ")).toContain(cls);
  });

  it("draws the status line from the feed, not when the profile comes", () => {
    expect(VIEWER).toMatch(/status: seed\.status \?\? null,/);
    expect(read("components/community/profile/ProfileHoverCard.tsx")).toMatch(/status: target\.seed\.status \?\? null,/);
    // As it came: undefined when the server did not say, so the card holds the line's place (statusWay, Updates 66).
    for (const of of [aPost(), aReply()]) {
      for (const said of [undefined, "Glory to God for all things"]) expect(writerSeed({ ...of, author_status: said })?.status).toBe(said);
    }
    for (const route of ["app/api/community/posts/route.ts", "app/api/community/posts/[id]/replies/route.ts"]) {
      const src = read(route);
      expect(src).toContain("author_status: statusOf(row, authors),");
      expect(src).toMatch(/const authors = await authorsNow\(admin, /);
    }
  });
});

describe("authorsNow: the writers' status lines, as their public profiles give them", () => {
  it("gives a public profile's line, none for a private one, in one read for the whole list", async () => {
    const { client, asked } = admin({
      [COLS]: {
        data: [
          { handle: "anna", status_text: "Lord, have mercy", profile_private: false },
          { handle: "basil", status_text: "Hidden away", profile_private: true },
          { handle: "chris", status_text: null, profile_private: null },
          { handle: "dora", status_text: "", profile_private: false },
        ],
        error: null,
      },
    });
    const rows = [{ author_handle: "anna" }, { author_handle: "basil" }, { author_handle: "anna" }, { author_handle: "chris" }, { author_handle: "dora" }, { author_handle: null }];
    const got = await authorsNow(client, rows);
    expect([...got.statuses]).toEqual([["anna", "Lord, have mercy"]]);
    expect(asked).toEqual([{ cols: COLS, handles: ["anna", "basil", "chris", "dora"] }]);
    expect(statusOf({ author_handle: "anna" }, got)).toBe("Lord, have mercy");
    expect(statusOf({ author_handle: "basil" }, got)).toBeNull();
    expect(statusOf({ author_handle: null }, got)).toBeNull();
  });

  it("reads every profile as public before profile_private exists, as buildProfile does", async () => {
    const { client, asked } = admin({
      [COLS]: { data: null, error: { code: "42703", message: 'column profiles.profile_private does not exist' } },
      [COLS_BEFORE_PRIVATE]: { data: [{ handle: "anna", display_name: "Anna", status_text: "Glory to God" }], error: null },
    });
    const got = await authorsNow(client, [{ author_handle: "anna" }]);
    expect([...got.statuses]).toEqual([["anna", "Glory to God"]]);
    expect([...got.names]).toEqual([["anna", "Anna"]]);
    expect(asked.map((a) => a.cols)).toEqual([COLS, COLS_BEFORE_PRIVATE]);
  });

  it("gives nobody a line on any other error, and asks nothing of a list with no handles", async () => {
    const failing = admin({ [COLS]: { data: null, error: { code: "500", message: "down" } } });
    const down = await authorsNow(failing.client, [{ author_handle: "anna", author_name: "Anna of old" }]);
    expect(down.statuses.size + down.names.size).toBe(0);
    // The post's own name stands.
    expect(nameOf({ author_handle: "anna", author_name: "Anna of old" }, down)).toBe("Anna of old");
    const empty = admin({});
    const none = await authorsNow(empty.client, [{ author_handle: null }, {}]);
    expect(none.statuses.size + none.names.size).toBe(0);
    expect(empty.asked).toEqual([]);
  });
});

describe("authorsNow: the name a writer goes by now, as the card shows it", () => {
  it("gives a public profile's name in place of the post's, and a private profile keeps the post's own", async () => {
    const { client, asked } = admin({
      [COLS]: {
        data: [
          { handle: "ivan.rizevski", display_name: "IvanTheHumbleSinner", status_text: null, profile_private: false },
          { handle: "basil", display_name: "Basil the Hidden", status_text: null, profile_private: true },
          { handle: "chris", display_name: "   ", status_text: null, profile_private: null },
          { handle: "dora", display_name: null, status_text: null, profile_private: false },
          { handle: "eli", display_name: "  Elias of Ohio  ", status_text: null, profile_private: false },
        ],
        error: null,
      },
    });
    const rows = [
      { author_handle: "ivan.rizevski", author_name: "Ivan" },
      { author_handle: "basil", author_name: "Basil" },
      { author_handle: "chris", author_name: "Chris" },
      { author_handle: "dora", author_name: "Dora" },
      { author_handle: "eli", author_name: "Eli" },
      { author_handle: null, author_name: "No handle yet" },
    ];
    const got = await authorsNow(client, rows);
    // One read for the list: the same one that gives the status lines.
    expect(asked).toEqual([{ cols: COLS, handles: ["ivan.rizevski", "basil", "chris", "dora", "eli"] }]);
    expect(rows.map((r) => nameOf(r, got))).toEqual(["IvanTheHumbleSinner", "Basil", "Chris", "Dora", "Elias of Ohio", "No handle yet"]);
  });

  it("masks a listed word and cuts the name to 80, as identity() gives it to the card", async () => {
    const [word] = BUILT_IN_TERMS.find(([term, flags]) => flags.startsWith("t") && /^[a-z]{4,}$/i.test(term)) ?? [""];
    expect(word, "a listed word to try").toBeTruthy();
    const long = "A".repeat(120);
    const { client } = admin({
      [COLS]: {
        data: [
          { handle: "anna", display_name: `Brother ${word}`, status_text: null, profile_private: false },
          { handle: "long", display_name: long, status_text: null, profile_private: false },
        ],
        error: null,
      },
    });
    const got = await authorsNow(client, [{ author_handle: "anna" }, { author_handle: "long" }]);
    const masked = String(nameOf({ author_handle: "anna", author_name: "Anna" }, got));
    expect(masked.startsWith("Brother ")).toBe(true);
    expect(masked.toLowerCase()).not.toContain(word.toLowerCase());
    expect(nameOf({ author_handle: "long" }, got)).toBe("A".repeat(80));
  });

  it("is what both lists serve as the writer's name", () => {
    for (const route of ["app/api/community/posts/route.ts", "app/api/community/posts/[id]/replies/route.ts"]) {
      expect(read(route), route).toContain("author_name: nameOf(row, authors),");
      expect(read(route), route).not.toContain("author_name: row.author_name,");
    }
  });
});

describe("the card opens in its writer's own colours (2.1)", () => {
  // It opened grey, and the whole of it changed to the writer's colours when the profile came: one of the four changes
  // in half a second that his note 47 is about. What a reader sees if this breaks is that change, or a card that opens
  // in a colour its profile does not show.
  const WINE = { bannerColor: "#7a1f2b", themePrimary: "#4a1320", themeAccent: "#14060a" };
  const GREY = { bannerColor: GREYS[1].primary, themePrimary: GREYS[1].primary, themeAccent: GREYS[1].accent };
  const saved = (c: Partial<typeof WINE>) => ({ bannerUrl: null, decoration: null, effect: null, bannerColor: null, themePrimary: null, themeAccent: null, ...c });
  const shownOf = (c: Partial<typeof WINE>, subscribed: boolean) => {
    const { bannerColor, themePrimary, themeAccent } = visibleCosmetics(saved(c), subscribed);
    return { bannerColor, themePrimary, themeAccent };
  };

  it("as the profile shows them, and in none where the list cannot know it", () => {
    for (const c of [WINE, GREY, { bannerColor: WINE.bannerColor }, { themePrimary: WINE.themePrimary, themeAccent: WINE.themeAccent }]) {
      expect(cardColors(saved(c), true)).toEqual(shownOf(c, true));
    }
    // The four greys are everyone's.
    expect(cardColors(saved(GREY), false)).toEqual(shownOf(GREY, false));
    // No mark beside the name: Plus has ended, or runs and is not shown. The profile knows which.
    expect(cardColors(saved(WINE), false)).toBeNull();
    expect(cardColors(saved({ ...GREY, bannerColor: WINE.bannerColor }), false)).toBeNull();
    expect(cardColors(saved({}), true)).toBeNull();
    // Half of a theme is not drawn.
    expect(cardColors(saved({ themePrimary: WINE.themePrimary }), true)).toBeNull();
  });

  it("read with the status line, and for no private profile", async () => {
    const row = (handle: string, c: typeof WINE, profile_private = false) => ({ handle, display_name: null, status_text: null, banner_color: c.bannerColor, theme_primary: c.themePrimary, theme_accent: c.themeAccent, profile_private });
    const { client, asked } = admin({ [COLS]: { data: [row("anna", WINE), row("basil", WINE, true), row("chris", GREY)], error: null } });
    const got = await authorsNow(client, ["anna", "basil", "chris", "dora"].map((author_handle) => ({ author_handle })));
    expect(asked).toHaveLength(1);
    expect(colorsOf({ author_handle: "anna" }, got, true)).toEqual(shownOf(WINE, true));
    expect(colorsOf({ author_handle: "anna" }, got, false)).toBeNull();
    expect(colorsOf({ author_handle: "basil" }, got, true)).toBeNull();
    expect(colorsOf({ author_handle: "chris" }, got, false)).toEqual(shownOf(GREY, false));
    for (const author_handle of ["dora", null]) expect(colorsOf({ author_handle }, got, true)).toBeNull();
  });

  it("served with every post and reply, and drawn by both cards from their first frame", () => {
    for (const route of ["app/api/community/posts/route.ts", "app/api/community/posts/[id]/replies/route.ts"]) {
      expect(read(route)).toContain("author_colors: colorsOf(row, authors, mark !== null),");
    }
    for (const of of [aPost(), aReply()]) expect(writerSeed({ ...of, author_colors: WINE })?.colors).toEqual(WINE);
    expect(VIEWER).toMatch(/cosmetics: \{ \.\.\.NO_COSMETICS, \.\.\.seed\.colors, /);
    expect(read("components/community/profile/ProfileHoverCard.tsx")).toMatch(/themeAccent: null,\s*\.\.\.target\.seed\.colors,/);
  });
});
