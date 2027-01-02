// The saint of the day as Purify's own in Community (2.0, his word of 2026-12-05: "saint of the day
// messages should look unique and distinct from everyone else's messages"; his yes of the same day to
// the still in docs/plans/v2.0/asks-2026-12-05.md, part G): the icon, the day's name for the thread,
// the saint or the feast, and the way to the life, each once. Staff, shown both calendars' threads,
// are told which calendar each keeps.
//
// From 2.1 (note 44) it is one row in a group over the readers' posts (PurifyRows.tsx), and the head
// of its own page (PostPage.tsx, FeastHead).

import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { FeastRow } from "@/components/community/feed/PurifyRows";
import saints from "@/data/calendar/profiled-saints.json";
import { CALENDAR_STYLE_KEY } from "@/lib/calendar/styleDefault";

import type { CommunityPost } from "../types";

import { aPost, attr, drawn, en, esc, tags, talk, uuid, words, type Who } from "./drawn";
import { community, freshServer, mine, server } from "./screen";
import { closePage, here, shows, tap, type El } from "./standIn";

const SABBAS = aPost({
  id: uuid(1),
  category: "feast",
  title: "Today we remember St Sabbas the Sanctified",
  body: "Share a thought, a prayer, or a line from their life that has stayed with you.",
  feast_slug: "sabbas-the-sanctified",
  feast_calendar: "new",
  pinned_at: "2026-10-02T04:00:00Z",
});
const row = (over: Partial<CommunityPost> = {}, who?: Who) => drawn(createElement(FeastRow, { post: { ...SABBAS, ...over } }), who);
/** How often the words are read. */
const times = (said: string, what: string) => said.split(what).length - 1;

beforeEach(freshServer);
afterEach(closePage);
const head = () => here.page.querySelector("[data-feast-plate]")!;
const lives = (of: El) => of.querySelectorAll("a").filter((a) => a.href.startsWith("/saints/"));

describe("the saint of the day's row", () => {
  it("names a saint once, as Today's Saint, with the house's plate standing for the icon until it comes", () => {
    const html = row();
    expect(words(html)).toBe(esc(`St Sabbas the Sanctified ${en["today.saintEyebrow"]}`));
    expect(html).toContain('role="img"');
    expect(html).not.toContain("<img");
    // One way in, the whole row: its page has the life, and everything else it had.
    expect(tags(html, "<a ")).toHaveLength(1);
    expect(attr(tags(html, "<a ")[0], "class")).toContain("ui-row");
  });

  it("names a feast as itself, and a day that is over as a feast day", () => {
    const entry = { title: "The Entry of the Theotokos into the Temple", feast_slug: null };
    expect(words(row(entry))).toBe(`The Entry of the Theotokos into the Temple ${en["community.feastToday"]}`);
    expect(words(row({ ...entry, pinned_at: null }))).toBe(`The Entry of the Theotokos into the Temple ${en["community.feastDay"]}`);
  });

  it("has the icon whole, in the icons' own shape, and never in a ring as a reader's face is", () => {
    const [plate] = tags(row(), 'role="img"');
    const [, wide, tall] = /width:(\d+)px;height:(\d+)px/.exec(attr(plate, "style")!)!.map(Number);
    expect(wide / tall).toBe(3 / 4);
    expect(row()).not.toContain("rounded-full");
  });
});

describe("its own page", () => {
  const open = async (over: Partial<CommunityPost> = {}) => {
    server.posts = [{ ...SABBAS, ...over }];
    await community();
    await tap(here.page.querySelector(`[data-purify-own] [data-post="${uuid(1)}"]`));
  };

  it("names the saint once, with the life a tap away, once", async () => {
    await open();
    const page = here.page.querySelector("[data-post-page]")!;
    expect(times(shows(page), "St Sabbas the Sanctified")).toBe(1);
    expect(shows(page)).not.toContain("Today we remember");
    expect(head().querySelector("h1")!.textContent).toBe("St Sabbas the Sanctified");
    expect(lives(page).map((a) => [a.href, a.textContent])).toEqual([["/saints/sabbas-the-sanctified", en["shop.readTheLife"]]]);
  });

  it("links nothing when there is no life", async () => {
    await open({ title: "The Entry of the Theotokos into the Temple", feast_slug: null });
    expect(shows(head())).toContain("The Entry of the Theotokos into the Temple");
    expect(head().querySelectorAll("a")).toEqual([]);
  });

  it("opens with the icon the row had, as the library's list names it and never made from the saint's address", async () => {
    // 86 of the saints' files carry a version in their name.
    const { slug, iconUrl } = (saints as { slug: string; iconUrl: string }[]).find((s) => /\.v\d+\./.test(s.iconUrl))!;
    expect(iconUrl).not.toBe(`/saints/icons/${slug}.jpg`);
    await open({ feast_slug: slug });
    const was = here.page.querySelector("[data-purify-own] [data-carry]")!;
    expect(was.dataset.carry).toBe(iconUrl);
    expect(was.querySelector("img")!.getAttribute("src")).toContain(encodeURIComponent(iconUrl));
    // It travels from the one to the other, so the page knows it in its first drawing.
    expect(head().querySelector("[data-carry-into]")!.dataset.carryInto).toBe(iconUrl);
  });
});

describe("the two calendars", () => {
  const [OLD, NEW] = [en["settings.churchOldCalendar"], en["settings.churchNewCalendar"]];

  it("are told to staff, each thread's own, and to no reader", () => {
    expect(words(row({ feast_calendar: "old" }, { staff: true }))).toContain(OLD);
    expect(words(row({ feast_calendar: "new" }, { staff: true }))).toContain(NEW);
    // A thread from before there were two is the New Calendar's.
    expect(words(row({ feast_calendar: undefined }, { staff: true }))).toContain(NEW);
    for (const feast_calendar of ["old", "new"] as const) expect(words(row({ feast_calendar }))).not.toMatch(new RegExp(`${OLD}|${NEW}`));
  });

  it("and so on the thread's own page", async () => {
    server.posts = [{ ...SABBAS, feast_calendar: "old" }];
    server.mine = mine({ moderator: true });
    await community(`/community/?post=${uuid(1)}`);
    expect(shows(head())).toContain(OLD);
    expect(head().querySelector("[data-feast-calendar]")!.dataset.feastCalendar).toBe("old");
    await closePage();
    server.mine = mine();
    await community(`/community/?post=${uuid(1)}`);
    expect(shows(head())).not.toMatch(new RegExp(`${OLD}|${NEW}`));
    expect(head().querySelector("[data-feast-calendar]")).toBeNull();
  });

  it("each reader sees the saint of their own, and staff both", async () => {
    const SPYRIDON = { ...SABBAS, id: uuid(2), title: "Today we remember St Spyridon", feast_slug: null, feast_calendar: "old" as const };
    const seen = async (kept: Record<string, string>, moderator = false) => {
      freshServer();
      server.posts = [SABBAS, SPYRIDON];
      server.kept = kept;
      server.mine = mine({ moderator });
      const page = await community();
      const own = page.querySelectorAll("[data-purify-own] [data-post]").map((r) => r.dataset.post);
      await closePage();
      return own;
    };
    expect(await seen({})).toEqual([uuid(1)]);
    expect(await seen({ [CALENDAR_STYLE_KEY]: "old" })).toEqual([uuid(2)]);
    expect(await seen({}, true)).toEqual([uuid(1), uuid(2)]);
  });
});

describe("where it stands in the feed", () => {
  const NEWS = aPost({ id: uuid(3), title: "News from Purify", pinned_at: "2026-10-02T09:00:00Z" });
  const READERS = [aPost({ id: uuid(4), title: "A first question" }), aPost({ id: uuid(5), title: "A second" })];
  /** The group over the posts, and the posts. */
  const parts = (posts: CommunityPost[]) => {
    const html = talk({ posts });
    const at = html.indexOf("data-posts=");
    const ids = (part: string) => tags(part, "data-post=").map((t) => attr(t, "data-post"));
    return { own: ids(html.slice(0, at)), posts: ids(html.slice(at)) };
  };

  it("first in Purify's own group, with the announcements after it, over every reader's post and never among them", () => {
    expect(parts([NEWS, SABBAS, ...READERS])).toEqual({ own: [uuid(1), uuid(3)], posts: [uuid(4), uuid(5)] });
    expect(parts(READERS)).toEqual({ own: [], posts: [uuid(4), uuid(5)] });
  });

  it("its group is none of the cards readers write in: no writer, no actions, no words of a post", () => {
    const html = talk({ posts: [SABBAS, ...READERS] });
    const own = html.slice(html.indexOf("data-purify-own"), html.indexOf("data-posts="));
    expect(own).not.toMatch(/post-card|post-actions|post-words|A reader/);
  });

  it("an announcement its writer took down is a line among the others", () => {
    expect(parts([{ ...NEWS, removed_by_author: true }, ...READERS])).toEqual({ own: [], posts: [uuid(3), uuid(4), uuid(5)] });
  });

  it("and the saint of another day stands among the posts as the row it was, not as a reader's card", () => {
    const html = talk({ posts: [{ ...SABBAS, pinned_at: null }, ...READERS] });
    expect(html).not.toContain("data-purify-own");
    const [first] = tags(html.slice(html.indexOf("data-posts=")), "data-post=");
    expect(first).toMatch(/^<a /);
    expect(words(html)).toContain(`St Sabbas the Sanctified ${en["community.feastDay"]}`);
  });
});
