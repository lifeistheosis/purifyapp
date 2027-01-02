// Community as the owner picked it on 2026-10-30, r3-02 "B with A's top"
// (Homebase/boards/purify-master/variants/r3-02-community.html), drawn to
// markup: the head with its one switch, A's head in Pray together (the
// Pentecost icon behind the name, the running campaign's card under it, gone
// when none runs), and what is shown of Talk together, which since 2.1 (his
// note 44) is one row of chips in place of three words and a menu. The prayer
// wall stood under the card until 1.9, when it went at his word ("I'd say
// remove the prayer wall and just keep the prayer campaigns", and then "wall
// B", 2026-11-10).
//
// vitest runs in node with no DOM (vitest.config.ts); react-dom/server needs
// none, and most of what is checked here is in the markup. What the server's
// answer and a tap do is tried on the real page (./screen.ts).

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CampaignBoard } from "@/components/campaigns/CampaignBoard";
import { COMMUNITY_PICTURE, CommunityHead } from "@/components/community/CommunityHead";
import { FeedChips } from "@/components/community/feed/FeedChips";
import { PrayTogether } from "@/components/community/PrayTogether";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { publicCampaign } from "@/lib/campaigns/model";
import { __forgetCampaignsOpen } from "@/lib/campaigns/useCampaignsOpen";
import { getMessages } from "@/lib/i18n";
import { type CommunityHalf, type PrayDoor } from "@/lib/community/halves";
import { runningCampaign, type RunningCampaign } from "@/lib/community/runningCampaign";

import { aPost, attr, en, talk, tags, uuid } from "./drawn";
import { community, freshServer, hold, say, server } from "./screen";
import { closePage, control, here, openPage, put, settle, shows, tap } from "./standIn";

type ProviderProps = Parameters<typeof MessagesProvider>[0];

function draw(el: ReactElement, locale = "en"): string {
  return renderToStaticMarkup(createElement(MessagesProvider, { locale, messages: getMessages(locale) } as ProviderProps, el));
}

const root = join(__dirname, "..", "..", "..");
const read = (p: string) => readFileSync(join(root, p), "utf8").replace(/\r\n/g, "\n");

function head(half: CommunityHalf, door: PrayDoor = "open", arrives = false): string {
  return draw(createElement(CommunityHead, { half, onChoose: () => {}, door, arrives, bell: null, idBase: "community-half" }));
}

/** Each tab of a tablist as drawn: its id, whether it is selected, and its words. */
function tabs(html: string) {
  return [...html.matchAll(/<button[^>]*role="tab"[^>]*>([\s\S]*?)<\/button>/g)].map(([whole, inner]) => ({
    id: /id="([^"]+)"/.exec(whole)?.[1] ?? null,
    selected: /aria-selected="true"/.test(whole),
    tabindex: /tabindex="(-?\d)"/.exec(whole)?.[1] ?? null,
    text: inner.replace(/<[^>]+>/g, "").trim(),
  }));
}

describe("the head: the name and one switch", () => {
  it("is Pray together and Talk together, Talk together open by default", () => {
    const html = head("talk");
    expect(html).toContain(">Community</h1>");
    expect(tabs(html)).toEqual([
      { id: "community-half-tab-pray", selected: false, tabindex: "-1", text: "Pray together" },
      { id: "community-half-tab-talk", selected: true, tabindex: "0", text: "Talk together" },
    ]);
    // The raised half stands under the open one: across for Talk together,
    // and across the other way in a right-to-left language.
    expect(html).toMatch(/community-half-thumb[^"]*translate-x-full[^"]*rtl:-translate-x-full/);
  });

  it("draws no picture in Talk together, B's plain head", () => {
    const html = head("talk");
    expect(html).not.toContain(COMMUNITY_PICTURE);
    expect(html).not.toContain("community-on-picture");
  });

  it("opens Pray together on A's head: the Pentecost icon behind the name", () => {
    const html = head("pray");
    expect(COMMUNITY_PICTURE).toBe("/discover/tiles/chat.webp");
    expect(html).toContain(`src="${COMMUNITY_PICTURE}"`);
    expect(html).toContain("community-on-picture");
    // Behind the words, not read out: the page's name says where the reader is.
    expect(html).toMatch(/<div aria-hidden="true" data-community-picture=""/);
    // Its blurred preview holds the place while the picture comes.
    expect(html).toMatch(/background-image:url\(data:image\/webp;base64,/);
    expect(tabs(html).find((t) => t.selected)?.id).toBe("community-half-tab-pray");
    expect(html).not.toMatch(/community-half-thumb[^"]*translate-x-full/);
  });

  it("has no switch in a group's thread, a conversation of its own", () => {
    const html = head("talk", "none");
    expect(html).not.toContain('role="tablist"');
    expect(html).not.toContain("data-door-place");
    expect(html).toContain(">Community</h1>");
  });

  it("names the halves in every language, never as a key", () => {
    for (const locale of ["el", "ru", "ar", "ka"]) {
      const words = tabs(draw(createElement(CommunityHead, { half: "talk", onChoose: () => {}, door: "open", bell: null, idBase: "h" }), locale)).map((t) => t.text);
      expect(words, locale).toHaveLength(2);
      for (const w of words) {
        expect(w, locale).not.toMatch(/community\./);
        expect(w, locale).not.toMatch(/^(Pray|Talk) together$/);
      }
    }
  });
});

describe("Pray together", () => {
  it("runs no campaign in 1.8, so its head is the icon and the title", () => {
    // Campaigns are withdrawn for their rework, and no campaign yet carries
    // the Church's prayer with its source (lib/community/runningCampaign.ts).
    expect(runningCampaign()).toBeNull();
  });

  it("draws no card and no sample when none runs", () => {
    const html = draw(createElement(PrayTogether, { signedIn: true, campaign: null }));
    expect(html).not.toContain("data-campaign-card");
    expect(html).not.toMatch(/SAMPLE/i);
  });

  it("has no prayer wall: nothing of it is drawn, to a reader signed in or not, and nothing stands in its place", () => {
    for (const signedIn of [true, false]) {
      const html = draw(createElement(PrayTogether, { signedIn, campaign: null }));
      expect(html).not.toContain("data-prayer-wall");
      expect(html).not.toContain("The prayer wall");
      expect(html).not.toContain("Ask for prayers");
      expect(html).not.toContain("I prayed");
      // With campaigns not open for this reader either, the half is empty: no heading, no button, no line of words.
      expect(html.replace(/<[^>]+>/g, "").trim()).toBe("");
    }
  });

  it("draws a campaign that runs under the head as one tap: its picture, its kind and its name, opening its page", () => {
    // A test's campaign, never the app's: the app draws only one that runs.
    const campaign: RunningCampaign = {
      id: "c1",
      title: "Memory eternal: forty days for Nicholas",
      eyebrow: "The departed",
      picture: { src: "/icons/prayer/anastasis.jpg", alt: "The Resurrection" },
      href: "/campaigns/detail?id=c1",
    };
    const html = draw(createElement(PrayTogether, { signedIn: true, campaign }));
    const card = /<article data-campaign-card=""[\s\S]*?<\/article>/.exec(html)?.[0] ?? "";
    expect(card).not.toBe("");
    expect(card).toContain('src="/icons/prayer/anastasis.jpg"');
    expect(card).toContain('alt="The Resurrection"');
    expect(card).toContain("The departed");
    // Its kind and days balanced over two lines, so a date never leaves its day alone ("December / 28", seen 2026-11-28).
    expect(card).toMatch(/<p class="text-balance [^"]*">The departed<\/p>/);
    // His words, 2026-11-28: "make the whole entire card a button you click": one link, the title its name, stretched over the card.
    expect(card.match(/<a\b/g)).toHaveLength(1);
    const link = /<a [^>]*>Memory eternal: forty days for Nicholas<\/a>/.exec(card)?.[0] ?? "";
    expect(link).toContain('href="/campaigns/detail?id=c1"');
    expect(link).toContain("after:absolute after:inset-0");
    expect(card).not.toMatch(/<button\b/);
    // Brief: no prayer, no printing, no Pray, no Add to my prayers, no Share on the overview.
    for (const gone of ["O God of spirits", "Hapgood", "community-campaign-prayer", "Add to my prayers", "In my prayers", 'aria-label="Share"']) expect(card).not.toContain(gone);
    // Nobody is counted on the card.
    expect(card.replace(/<[^>]+>/g, " ")).not.toMatch(/\d/);
  });

  it("keeps Pray, In my prayers and Share on the campaign's own page, once", () => {
    // "add the pray and in my prayers somewhere": where the card leads.
    const page = readFileSync(join(process.cwd(), "components/campaigns/CampaignPage.tsx"), "utf8");
    expect(page).toContain('{t("streak.pray")}');
    expect(page).toContain('t("community.wallInMyPrayers")');
    expect(page).toContain('t("community.wallAdd")');
    expect(page).toMatch(/<ShareButton\b/);
  });
});

describe("the prayer wall is gone, with everything that drew it", () => {
  it("no line a reader sees names it: the names carried from it are said by how long they stay", () => {
    // Build 93, note 14: at the end of a rule the app said "Those from the
    // prayer wall leave your prayers now." to a reader who still carried a
    // name from it, and headed those names "From the prayer wall", a page
    // nobody has. The names stay to their promised end (a week, or until
    // prayed for); the two lines say so without naming where they came from.
    const en = getMessages("en") as Record<string, string>;
    const naming = Object.entries(en).filter(([, line]) => typeof line === "string" && /prayer wall/i.test(line));
    expect(naming.map(([key]) => key)).toEqual([]);
    expect(en["prayers.diptychs.wallHeading"]).toBe("For a week");
    expect(en["prayers.wall.left"]).toBe("The names you added for a week leave your prayers now.");
    // And the promise those two lines keep is still the one made when a name was added.
    expect(en["community.wallAddNote"]).toMatch(/for a week, or until you have prayed for them/);
  });

  it("nor does any other language: each by its own word for the wall", () => {
    // What each catalog called it while it stood (the two lines above said it in every language).
    const walls: Record<string, RegExp> = {
      ar: /لوحة الصلا/,
      bg: /молитвена\S* стена/i,
      de: /Gebetswand/i,
      el: /τοίχο\S* προσευχής/i,
      es: /muro de oraci/i,
      fil: /pader ng panalangin/i,
      fr: /mur de pri/i,
      hu: /imafal/i,
      id: /dinding doa/i,
      it: /bacheca di preghier/i,
      ka: /ლოცვის კედ/,
      ne: /प्रार्थना भित्ता/,
      pl: /ścian\S* modlitw/i,
      pt: /mural de ora/i,
      ro: /peretel\S* de rugăciun/i,
      ru: /молитвенн\S+ стен/i,
      sr: /молитвен\S+ зид/i,
      tr: /dua duvar/i,
      uk: /молитовн\S+ стін/i,
      ur: /دعا کی دیوار/,
    };
    expect(Object.keys(walls)).toHaveLength(20);
    for (const [locale, wall] of Object.entries(walls)) {
      const lines = getMessages(locale) as Record<string, string>;
      const naming = Object.entries(lines).filter(([, line]) => typeof line === "string" && wall.test(line));
      expect(naming.map(([key]) => key), locale).toEqual([]);
      // Its own words for the two, not the English left standing in their place.
      expect(lines["prayers.diptychs.wallHeading"], locale).not.toBe("For a week");
      expect(lines["prayers.wall.left"], locale).not.toBe("The names you added for a week leave your prayers now.");
    }
  });

  it("its two screens are not in the app, and nothing imports them", () => {
    expect(existsSync(join(root, "components/community/PrayerWall.tsx"))).toBe(false);
    expect(existsSync(join(root, "components/community/AskPrayersSheet.tsx"))).toBe(false);
    const naming: string[] = [];
    const walk = (dir: string) => {
      for (const name of readdirSync(join(root, dir))) {
        const rel = `${dir}/${name}`;
        if (name === "node_modules" || name === "__tests__" || name.startsWith(".")) continue;
        if (statSync(join(root, rel)).isDirectory()) walk(rel);
        else if (/\.(ts|tsx)$/.test(name) && /PrayerWall\b|AskPrayersSheet|fetchPrayerWall|sayPrayed\b/.test(read(rel))) naming.push(rel);
      }
    };
    for (const dir of ["app", "components", "lib"]) walk(dir);
    expect(naming).toEqual([]);
  });

  it("the head without its switch is the head a group's thread has: the title and the bell", () => {
    const html = head("talk", "none");
    expect(html).toContain(">Community</h1>");
    expect(html).not.toContain('role="tablist"');
    expect(html).not.toContain("Pray together");
  });

  it("while the app waits to hear, the switch's place is kept empty, so the page does not move when it comes", () => {
    // Not known yet: no switch and no word of Pray together, and in its
    // place a box of the switch's own height that says nothing to anyone.
    for (const half of ["talk", "pray"] as const) {
      const waiting = head(half, "waiting");
      expect(waiting).not.toContain('role="tablist"');
      expect(waiting).not.toContain("Pray together");
      expect(waiting).toMatch(/<div aria-hidden="true" data-door-place="waiting" class="community-door-place [^"]*"><\/div>/);
    }
    // The switch that comes into that place fades in; one that was there from the first is simply there.
    expect(head("talk", "open", true)).toContain("community-door-arrives");
    expect(head("talk", "open")).not.toContain("community-door-arrives");
    // The answer was no: the same box, closing, and still no switch.
    const shut = head("talk", "shut");
    expect(shut).toContain('data-door-place="shut"');
    expect(shut).not.toContain('role="tablist"');

    // The place is the switch's own height and the space above it, by the
    // very utilities the switch and its wrapper wear (a rem is 17px on a
    // phone, so a size written in px in the stylesheet stood a pixel off),
    // and it closes to nothing. With motion off, neither moves.
    const place = attr(tags(head("talk", "waiting"), "data-door-place")[0], "class")!.split(" ");
    const html = head("talk", "open", true);
    const over = place.find((c) => /^mt-/.test(c))!;
    const tall = place.find((c) => /^h-/.test(c))!;
    expect(attr(tags(html, "community-door-arrives")[0], "class")!.split(" ")).toContain(over);
    expect(attr(tags(html, 'role="tablist"')[0], "class")!.split(" ")).toContain(`min-${tall}`);
    const css = read("app/globals.css");
    const rule = (selector: string) => {
      const at = css.indexOf(`\n${selector} {`);
      expect(at, selector).toBeGreaterThan(-1);
      return css.slice(at, css.indexOf("}", at));
    };
    expect(rule(".community-door-place")).toMatch(/transition:\s*height var\(--duration-base\) var\(--ease-house\),\s*margin-top var\(--duration-base\) var\(--ease-house\);/);
    expect(rule(".community-door-place")).not.toMatch(/(?:^|\s)(?:height|margin-top): \d/);
    expect(rule('.community-door-place[data-door-place="shut"]')).toMatch(/height: 0;\s*margin-top: 0;/);
    expect(rule(':where([data-motion="reduce"]) .community-door-place')).toContain("transition: none;");
    expect(rule(':where([data-motion="reduce"]) .community-door-arrives')).toContain("animation: none;");
  });

  it("waiting on an address for Pray together, the head is Pray together's, and it is the plain head once the answer is no", () => {
    expect(head("pray", "waiting")).toContain("community-on-picture");
    expect(head("pray", "open")).toContain("community-on-picture");
    for (const door of ["shut", "none"] as const) expect(head("talk", door)).not.toContain("community-on-picture");
  });

  it("a profile draws no request, no I prayed and no count of who prayed, and its editor has no switch for one", () => {
    const viewer = read("components/community/profile/ProfileViewer.tsx");
    const editor = read("components/community/profile/ProfileEditor.tsx");
    for (const source of [viewer, editor]) {
      expect(source).not.toMatch(/prayerRequest|prayedCount|profile\.pray\b|profile\.prayed\b|prayerToggle/);
    }
  });
});

describe("the door, as the server answers", () => {
  beforeEach(() => {
    freshServer();
    __forgetCampaignsOpen();
  });
  afterEach(closePage);

  const OPEN = "GET /api/campaigns/open";
  const list = () => here.page.querySelector('[role="tablist"]');
  const place = () => here.page.querySelector("[data-door-place]");
  const panel = () => here.page.querySelector('[role="tabpanel"]');

  it("is drawn only where there is something behind it: the switch comes into its kept place, and names the half under it", async () => {
    // It holds prayer campaigns and nothing else now. Where none is open for
    // this reader, and the app runs none of its own, Community shows no
    // switch. The rule itself is lib/community/halves.ts (prayDoor,
    // halfShown; halves.test.ts).
    const told = hold(OPEN);
    server.says[OPEN] = say({ parts: {} });
    server.posts = [aPost()];
    await community();
    expect([list(), place()?.dataset.doorPlace, panel()]).toEqual([null, "waiting", null]);
    told();
    await settle();
    expect([place(), list()?.closest(".community-door-arrives") !== null]).toEqual([null, true]);
    expect(here.doc.getElementById(panel()!.getAttribute("aria-labelledby")!)!.textContent).toBe(en["community.talkTogether"]);
  });

  it("closes the place when the answer is no, and the conversations are no panel of a switch nobody sees", async () => {
    server.posts = [aPost()];
    await community();
    expect([list(), place()?.dataset.doorPlace, panel()]).toEqual([null, "shut", null]);
  });

  it("an address that asks for Pray together shows the conversations where nothing is behind it: never an empty half", async () => {
    const told = hold(OPEN);
    server.posts = [aPost()];
    await community("/community/#pray");
    // Not known yet: they came for Pray together, and are not shown the conversations first.
    expect(shows()).not.toContain("A few words.");
    told();
    await settle();
    expect(shows()).toContain("A few words.");
    expect(list()).toBeNull();
  });

  it("a group's thread has no door, and keeps no place for one", async () => {
    hold(OPEN);
    server.posts = [aPost()];
    await community(`/community/#group-${uuid(7)}`);
    expect([list(), place(), panel()]).toEqual([null, null, null]);
    expect(shows()).toContain("A few words.");
  });
});

describe("what is shown of Talk together", () => {
  beforeEach(freshServer);
  afterEach(closePage);

  const ALL = ["all", "questions", "discussion", "following", "scripture", "father"] as const;
  const row = (filter: (typeof ALL)[number]) => draw(createElement(FeedChips, { filters: ALL, filter, onFilter: () => {} }));
  const pressed = (html: string) => tags(html, "aria-pressed").map((b) => attr(b, "aria-pressed"));
  /** The chips as they stand over a feed. */
  const over = (...given: Parameters<typeof talk>) =>
    [...talk(...given).matchAll(/aria-pressed="(?:true|false)"[^>]*>([^<]*)<\/button>/g)].map((m) => m[1]);

  it("is one row, every choice in sight, the one that is on pressed", () => {
    expect(over({ posts: [aPost()] })).toEqual(["All", "Ask a Priest", "Discussion", "Following", "Scripture", "From the Fathers"]);
    expect(pressed(row("all"))).toEqual(["true", "false", "false", "false", "false", "false"]);
    expect(pressed(row("scripture"))).toEqual(["false", "false", "false", "false", "true", "false"]);
    // Nothing of it is behind a button any more, and it says what it is for.
    expect(row("all")).not.toContain("aria-haspopup");
    expect(tags(row("all"), 'role="group"').map((g) => attr(g, "aria-label"))).toEqual([en["community.filterLabel"]]);
  });

  it("has nothing to choose that holds nothing: Following for a reader with an account, Ask a Priest while there is one and never in a group", () => {
    expect(over({ posts: [aPost()] }, { signedIn: false })).not.toContain("Following");
    expect(over({ posts: [aPost()], stands: false })).not.toContain("Ask a Priest");
    expect(over({ posts: [aPost()], groupId: uuid(7) })).toEqual(["All", "Discussion", "Scripture", "From the Fathers"]);
  });

  it("is no cloud of pills: one line that goes on sideways, never a second one under it", () => {
    const [line] = tags(row("all"), 'role="group"');
    expect(attr(line, "class")).toContain("overflow-x-auto");
    expect(attr(line, "class")).not.toContain("flex-wrap");
  });

  it("has one on at a time, and a tap on the one that is on goes back to All", async () => {
    server.posts = [aPost(), aPost({ id: uuid(2), kind: "scripture", body: null, quote_text: "In the beginning was the Word.", quote_source: "John 1:1" })];
    await community();
    const on = () => here.page.querySelectorAll('[aria-pressed="true"].ui-chip').map((b) => b.textContent);
    const choose = (what: string) => tap(here.page.querySelectorAll(".ui-chip").find((b) => b.textContent === what));
    expect(on()).toEqual(["All"]);
    await choose("Scripture");
    expect(on()).toEqual(["Scripture"]);
    expect(shows()).not.toContain("A few words.");
    await choose("Discussion");
    expect(on()).toEqual(["Discussion"]);
    expect(shows()).not.toContain("In the beginning");
    await choose("Discussion");
    expect(on()).toEqual(["All"]);
    expect(shows()).toMatch(/A few words\..*In the beginning/);
  });
});

describe("what is shown of Pray together's board", () => {
  afterEach(closePage);

  // Two kinds or more stand behind the sliders at the end of the list's heading, out of sight: so the sliders say which is
  // on, by its name beside them and by the page's full ink, where they rest quiet.
  it("is told by the sliders themselves: the kind that is on, and nothing while every campaign is shown", async () => {
    openPage("/campaigns/all/");
    const campaigns = (["healing", "travel"] as const).map((intention, i) => publicCampaign({ id: uuid(i + 1), title: `Campaign ${i + 1}`, intention, for_whom: "living", status: "active", days: 7, starts_on: "2026-10-01", ends_on: "2026-10-07", created_at: "2026-10-01T09:00:00.000Z" }));
    vi.stubGlobal("fetch", async (path: string) => say(path === "/api/campaigns" ? { campaigns } : {})());
    await put(createElement(MessagesProvider, { locale: "en", messages: getMessages("en") } as ProviderProps, createElement(CampaignBoard)));
    const sliders = () => here.page.querySelector('button[aria-haspopup="menu"]')!;
    const tells = () => [shows(sliders()), ["text-ink", "text-quiet"].filter((c) => sliders().matches(`.${c}`))];
    const choose = async (kind: string) => {
      await tap(sliders());
      await tap(control(kind, here.doc.querySelector('[role="menu"]')!));
    };
    expect([sliders().getAttribute("aria-label"), ...tells()]).toEqual([en["campaigns.new.whatFor"], "", ["text-quiet"]]);
    await choose(en["campaigns.kind.travel"]);
    expect(tells()).toEqual([en["campaigns.kind.travel"], ["text-ink"]]);
    expect(shows()).not.toContain("Campaign 1");
    await choose(en["campaigns.kind.travel"]);
    expect(tells()).toEqual(["", ["text-quiet"]]);
    expect(shows()).toMatch(/Campaign 1.*Campaign 2/);
  });
});
