import type { SupabaseClient } from "@supabase/supabase-js";
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { GET as versesOf } from "@/app/api/bible/verse/route";
import { excerptOf, verseRef } from "../publicProfile";
import { buildMyProfile, buildProfile, type ProfileRow } from "../server";

describe("verseRef", () => {
  const names = (slug: string) => ({ john: "John", psalms: "Psalms" })[slug] ?? null;

  it("turns a stored reference into a label and a link", () => {
    expect(verseRef("john/3/16", names)).toEqual({ ref: "john/3/16", label: "John 3:16", href: "/bible/john/3#v16" });
  });

  it("refuses a malformed reference or an unknown book", () => {
    expect(verseRef("john/3", names)).toBeNull();
    expect(verseRef("gospel-of-thomas/1/1", names)).toBeNull();
    expect(verseRef(null, names)).toBeNull();
  });
});

describe("excerptOf", () => {
  it("keeps short text whole and cuts long text at a word", () => {
    expect(excerptOf("  Lord,   have mercy.  ")).toBe("Lord, have mercy.");
    const long = "word ".repeat(80);
    const cut = excerptOf(long, 50);
    expect(cut.length).toBeLessThanOrEqual(51);
    expect(cut.endsWith("word…")).toBe(true);
  });
});

/**
 * What a public profile carries, end to end, from a service-role client
 * that has everything: the auth uuid, an email, subscription dates, a
 * granted badge's admin. None of that may come out.
 */
describe("the public profile", () => {
  const UID = "7d8a2a52-1d1e-4c55-9f0f-2f3c4d5e6f70";
  const EMAIL = "someone.private@example.com";

  /** `shared`: when they first shared a line of the Fathers, where they have. */
  function fakeAdmin(metaAvatar: string | null = null, shared: string | null = null): SupabaseClient {
    const tables: Record<string, unknown> = {
      entitlements: { plus_until: "2999-01-01T00:00:00Z", pro_until: null },
      user_verification: { status: "verified" },
      ambassadors: null,
      user_badges: [{ badge: "beta_tester", granted_at: "2026-09-01T00:00:00Z", granted_by: "owner@purify" }],
      community_posts: [
        {
          id: "post-1",
          kind: "discussion",
          title: "On fasting",
          body: "A body",
          quote_text: null,
          quote_source: null,
          created_at: "2026-09-30T00:00:00Z",
          like_count: 2,
          reply_count: 1,
          user_id: UID,
        },
        ...(shared ? [{ id: "post-2", kind: "father", title: null, body: null, quote_text: "A line", quote_source: null, created_at: shared, like_count: 0, reply_count: 0, user_id: UID }] : []),
      ],
    };
    const from = (table: string) => {
      // Rows are filtered by the eq and in filters a query names, where the
      // rows carry that column, so each read gets what it asked for.
      const filters: [string, unknown[]][] = [];
      const answer = () => {
        const all = tables[table] ?? null;
        if (!Array.isArray(all)) return { data: all, error: null };
        const rows = all.filter((r) =>
          filters.every(([col, vals]) => !(col in (r as object)) || vals.includes((r as Record<string, unknown>)[col])),
        );
        return { data: rows, error: null };
      };
      const q: Record<string, unknown> = {};
      for (const m of ["select", "is", "order", "limit", "gte", "lt", "neq"]) q[m] = () => q;
      q.eq = (col: string, v: unknown) => (filters.push([col, [v]]), q);
      q.in = (col: string, vs: unknown[]) => (filters.push([col, vs]), q);
      q.maybeSingle = () => Promise.resolve(answer());
      q.then = (ok: (v: unknown) => unknown, bad: (e: unknown) => unknown) => Promise.resolve(answer()).then(ok, bad);
      return q;
    };
    return {
      from,
      auth: {
        admin: {
          getUserById: async () => ({
            data: { user: { id: UID, email: EMAIL, user_metadata: { display_name: "Maria", avatar_url: metaAvatar } } },
          }),
        },
      },
    } as unknown as SupabaseClient;
  }

  const row: ProfileRow = {
    id: UID,
    handle: "maria",
    handle_changed_at: null,
    display_name: "Maria",
    joined_at: "2026-08-15T00:00:00Z",
    bio: "Lord, have mercy.",
    status_text: "Reading the Psalter",
    favorite_verse: "john/3/16",
    banner_color: "#1f3a6b",
    banner_url: null,
    theme_primary: "#1f3a6b",
    theme_accent: "#0b1424",
    avatar_decoration: "stars",
    profile_effect: "snowfall",
    patron_saint: null,
    show_supporter_mark: true,
  };

  it("carries no auth id, no email and no subscription date", async () => {
    const { profile } = await buildProfile(fakeAdmin(), row, { posts: true });
    const json = JSON.stringify(profile);
    expect(json).not.toContain(UID);
    expect(json).not.toContain(EMAIL);
    expect(json).not.toContain("2999");
    expect(json).not.toContain("owner@purify");
    expect(Object.keys(profile).sort()).toEqual(
      [
        "avatar",
        "badges",
        "bio",
        "clergy",
        "cosmetics",
        "favoriteVerse",
        "handle",
        "joinedAt",
        "laterBadges",
        "links",
        "name",
        "nameDay",
        "nowReading",
        "parish",
        "patronSaint",
        "posts",
        "postsHidden",
        "prayerRequest",
        "private",
        "status",
        "tier",
        "verified",
      ].sort(),
    );
    expect(Object.keys(profile.posts[0]).sort()).toEqual(
      ["createdAt", "excerpt", "id", "kind", "likes", "quoteSource", "replies", "title"].sort(),
    );
  });

  it("shows the Plus cosmetics and badges of a live subscriber", async () => {
    const { profile, subscribed } = await buildProfile(fakeAdmin(), row, { posts: false });
    expect(subscribed).toBe(true);
    expect(profile.cosmetics.decoration).toBe("stars");
    // What the store's apps read is what they can draw; the newer badge comes beside it.
    expect(profile.badges.map((b) => b.id)).toEqual(["verified", "plus", "early_reader", "beta_tester"]);
    expect(profile.laterBadges).toEqual([{ id: "first_year", since: null }]);
    expect(profile.favoriteVerse?.label).toBe("John 3:16");
  });

  it("brings its verse's words with it, the same that the Bible's own address gives", async () => {
    const verse = async (ref: string, more: Partial<ProfileRow> = {}) =>
      (await buildProfile(fakeAdmin(), { ...row, favorite_verse: ref, ...more }, { posts: false })).profile.favoriteVerse;
    const john = await verse("john/3/16");
    const asked = await versesOf(new NextRequest("https://purifyapp.net/api/bible/verse?book=john&chapter=3&verse=16"));
    expect(john).toEqual({ ref: "john/3/16", label: "John 3:16", href: "/bible/john/3#v16", text: ((await asked.json()) as { verses: { text: string }[] }).verses[0].text });
    expect(john?.text).toContain("God so loved the world");
    // What an app that is out there reads is as it was; a verse the Bible here does not have brings no words and no fault.
    expect(await verse("john/3/99")).toEqual({ ref: "john/3/99", label: "John 3:99", href: "/bible/john/3#v99", text: null });
    expect(await verse("john/3/16", { profile_private: true })).toBeNull();
  });

  it("gives Early Reader its date where the date joined is given, and nowhere else", async () => {
    const of = async (more: Partial<ProfileRow>) => (await buildProfile(fakeAdmin(), { ...row, ...more }, { posts: false })).profile;
    const given = await of({});
    expect(given.joinedAt).toBe(row.joined_at);
    expect(given.badges).toContainEqual({ id: "early_reader", since: row.joined_at });
    const kept = await of({ hide_joined: true });
    expect(kept.joinedAt).toBeNull();
    expect(kept.badges).toContainEqual({ id: "early_reader", since: null });
    expect(kept.badges.map((b) => b.id)).toEqual(given.badges.map((b) => b.id));
    expect(JSON.stringify(kept)).not.toContain(String(row.joined_at));
  });

  it("gives First share its day where the posts are given, and nowhere else", async () => {
    const day = "2026-10-20T07:08:09.123Z";
    const of = async (more: Partial<ProfileRow>) => (await buildProfile(fakeAdmin(null, day), { ...row, ...more }, { posts: true })).profile;
    const given = await of({});
    expect(given.badges).toContainEqual({ id: "first_share", since: day });
    const kept = await of({ hide_posts: true });
    expect(kept.posts).toEqual([]);
    expect(kept.badges).toContainEqual({ id: "first_share", since: null });
    expect(kept.badges.map((b) => b.id)).toEqual(given.badges.map((b) => b.id));
    expect(JSON.stringify(kept)).not.toContain(day);
  });

  it("gives the tier where its badge stands", async () => {
    const of = async (more: Partial<ProfileRow>) => (await buildProfile(fakeAdmin(), { ...row, ...more }, { posts: false })).profile;
    expect((await of({})).tier).toBe("plus");
    const kept = await of({ hidden_badges: ["plus"] });
    expect(kept.badges.map((b) => b.id)).not.toContain("plus");
    expect(kept.tier).toBeNull();
  });

  it("answers the reader themselves in full, whatever the page keeps back", async () => {
    const day = "2026-10-20T07:08:09.123Z";
    const back = { profile_private: true, hide_posts: true, hide_joined: true, hidden_badges: ["plus"] };
    const own = await buildMyProfile(fakeAdmin(null, day), { ...row, ...back });
    expect(own.private).toBe(true);
    expect(own.tier).toBe("plus");
    expect(own.cosmetics).toMatchObject({ bannerColor: "#1f3a6b", themeAccent: "#0b1424", decoration: "stars", effect: "snowfall" });
    expect(own.saved).toMatchObject({ bannerColor: "#1f3a6b", effect: "snowfall" });
    expect(own.allBadges).toEqual(expect.arrayContaining([{ id: "plus", since: null }, { id: "first_share", since: day }, { id: "early_reader", since: row.joined_at }]));
  });

  it("shows only name, picture and standing badges when private", async () => {
    const { profile } = await buildProfile(fakeAdmin(), { ...row, profile_private: true, parish: "St. Nicholas" }, { posts: true });
    expect(profile.private).toBe(true);
    expect(profile.bio).toBeNull();
    expect(profile.parish).toBeNull();
    expect(profile.posts).toEqual([]);
    expect(profile.badges.map((b) => b.id)).toEqual(["verified"]);
    expect(profile.tier).toBeNull();
    // What the name and the picture wear in Community, and nothing of the card.
    expect(profile.cosmetics).toEqual({ bannerColor: null, bannerUrl: null, themePrimary: null, themeAccent: null, decoration: "stars", effect: null, nameColor: null, bannerMotion: null });
  });

  it("shows the reader's own upload, not the photo a Google sign-in wrote over it", async () => {
    // Supabase rewrites user_metadata.avatar_url from Google at every Google
    // sign-in; profiles.avatar_url (20261003) is the picture of record.
    const google = "https://lh3.googleusercontent.com/a/ACg8ocX=s96-c";
    const upload = `https://avbqyvjgcrucjwevwixt.supabase.co/storage/v1/object/public/avatars/u/${UID}/1790522385831.png`;
    const own = await buildProfile(fakeAdmin(google), { ...row, avatar_url: upload }, { posts: false });
    expect(own.profile.avatar).toBe(upload);
    // With no upload, the sign-in's picture, through our own domain.
    const none = await buildProfile(fakeAdmin(google), row, { posts: false });
    expect(none.profile.avatar).toContain("/_next/image?url=");
  });

  it("hides the Plus mark, not the cosmetics, when the reader turned the mark off", async () => {
    const { profile } = await buildProfile(fakeAdmin(), { ...row, show_supporter_mark: false }, { posts: false });
    expect(profile.tier).toBeNull();
    expect(profile.badges.map((b) => b.id)).not.toContain("plus");
    expect(profile.cosmetics.effect).toBe("snowfall");
  });
});
