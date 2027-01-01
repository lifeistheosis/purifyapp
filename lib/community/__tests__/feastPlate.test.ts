// The saint of the day on Purify's own card (2.0, his yes of 2026-12-05 to the still in
// docs/plans/v2.0/asks-2026-12-05.md, part G): the icon, the day's name for the thread, the saint
// or the feast, and the way to the life, each once. Staff, shown both calendars' threads, are told
// which calendar each keeps.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { feedRows } from "../feedRows";
import type { CommunityPost } from "../types";

const { MessagesProvider } = await import("@/components/i18n/MessagesProvider");
const { FeastPlate } = await import("@/components/community/FeastPlate");
const { getMessages } = await import("@/lib/i18n");

const en = getMessages("en") as Record<string, string>;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/'/g, "&#x27;");

function draw(props: Parameters<typeof FeastPlate>[0]): string {
  return renderToStaticMarkup(
    createElement(
      MessagesProvider,
      { locale: "en", messages: getMessages("en") } as Parameters<typeof MessagesProvider>[0],
      createElement(FeastPlate, props),
    ),
  );
}

const count = (html: string, s: string) => html.split(s).length - 1;

describe("the saint of the day's card", () => {
  it("names a saint once, under Today's Saint, with the life a tap away and the plate standing for the icon", () => {
    const html = draw({ title: "Today we remember St Sabbas the Sanctified", slug: "sabbas-the-sanctified", calendar: "new", staff: false });
    expect(html).toContain(esc(en["today.saintEyebrow"]));
    expect(count(html, "St Sabbas the Sanctified")).toBeGreaterThanOrEqual(1);
    expect(html).not.toContain("Today we remember");
    expect(count(html, 'href="/saints/sabbas-the-sanctified"')).toBe(1);
    expect(html).toContain('role="img"');
    // A reader is not told about calendars.
    expect(html).not.toContain("data-feast-calendar");
  });

  it("names a feast as itself, under Today in the Church, and links nothing when there is no life", () => {
    const html = draw({ title: "The Entry of the Theotokos into the Temple", slug: null, calendar: "new", staff: false });
    expect(html).toContain(esc(en["community.feastToday"]));
    expect(html).not.toContain(esc(en["today.saintEyebrow"]));
    expect(html).not.toContain("<a ");
  });

  it("tells staff which calendar the thread keeps", () => {
    const old = draw({ title: "Today we remember the Apostle Philemon", slug: null, calendar: "old", staff: true });
    expect(old).toContain('data-feast-calendar="old"');
    expect(old).toContain(esc(en["calendar.reckoning.old"]));
    const fresh = draw({ title: "Today we remember St Sabbas", slug: null, calendar: "new", staff: true });
    expect(fresh).toContain(esc(en["calendar.reckoning.new"]));
  });
});

describe("the feed draws Purify's own card", () => {
  const src = readFileSync(join(process.cwd(), "components/community/CommunityClient.tsx"), "utf8");

  it("puts the saint of the day on its plate, and says the name and the life nowhere else on the card", () => {
    expect(src).toContain("<FeastPlate");
    // The card's title and its old link at the foot are not drawn for a feast thread.
    expect(src).toMatch(/view\.title && !editing && !removed && !feast \?/);
    expect(src).not.toMatch(/feast && post\.feast_slug && !removed \?/);
  });

  it("stands the saint of the day and an announcement on a card with an edge all round, and draws no rule beside it", () => {
    expect(src).toMatch(/\(feast \|\| announcement\) && !removed && "my-3 bg-paper\/\[0\.045\] px-4 ring-1 ring-inset ring-paper\/10"/);
    expect(src).toContain('{rule ? <hr className="border-paper/[0.08]" /> : null}');
    const post = (id: string, over: Partial<CommunityPost> = {}) => ({ id, kind: "discussion", ...over }) as CommunityPost;
    const rules = (...posts: CommunityPost[]) => feedRows(posts, null).filter((r) => r.rule).map((r) => r.post.id);
    expect(rules(post("saint", { category: "feast" }), post("news", { pinned_at: "2026-12-05T00:00:00Z" }), post("a"), post("b"))).toEqual(["b"]);
    // Taken down by its writer, an announcement is a line among the others.
    expect(rules(post("news", { pinned_at: "2026-12-05T00:00:00Z", removed_by_author: true }), post("a"))).toEqual(["a"]);
  });

  it("shows each reader the saint of their own calendar, staff both", () => {
    expect(src).toMatch(/\.filter\(\(p\) => feastShownTo\(p, calendarStyle, moderator\)\)/);
  });
});
