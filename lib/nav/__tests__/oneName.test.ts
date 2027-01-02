// One name for each page (his note 5, 2026-12-23: "I want everything to be fully consistent as an ecosystem. So pages
// redirect correctly, pages are worded correctly, pages are consistent."). The footer said "Morning Rule" and opened
// "Morning prayers", "This month" and opened "Calendar", and Support stood under four names. Here every link of the
// footer and of every menu is read, in every language, against the name the page it opens gives itself.
//
// The same on the built website, every link opened: scripts/page-names-walk.mjs.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { SECTION_FAQ, SECTIONS } from "@/lib/faq/sectionFaq";
import { named } from "@/scripts/lib/one-name.mjs";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const MESSAGES = "lib/i18n/messages";
const WORDS: Record<string, Record<string, string>> = Object.fromEntries(
  readdirSync(join(process.cwd(), MESSAGES))
    .filter((f) => f.endsWith(".json"))
    .map((f) => [f.slice(0, -5), JSON.parse(read(`${MESSAGES}/${f}`)) as Record<string, string>]),
);

/**
 * What each page calls itself: its own heading, or, where its heading is a sentence, the name it wears over the heading
 * and on the bar. The file is where the page says it, so a page that takes a new name takes its links with it.
 */
const PAGES: Record<string, { name: string; in: string }> = {
  "/": { name: "nav.today", in: "components/today/TodayMobileV3.tsx" },
  "/about": { name: "nav.about", in: "app/(app)/about/page.tsx" },
  "/account": { name: "nav.yourAccount", in: "components/account/AccountFrame.tsx" },
  "/bible": { name: "nav.bible", in: "app/(app)/bible/page.tsx" },
  "/calendar": { name: "nav.calendar", in: "app/(app)/calendar/page.tsx" },
  "/catechism": { name: "catechism.eyebrow", in: "components/catechism/CatechismClient.tsx" },
  "/campaigns": { name: "community.prayTogether", in: "app/(app)/campaigns/page.tsx" },
  "/chants": { name: "chants.title", in: "components/chants/ChantsHome.tsx" },
  "/community": { name: "community.title", in: "components/community/CommunityHead.tsx" },
  "/councils": { name: "councils.eyebrow", in: "app/(app)/councils/page.tsx" },
  "/discover": { name: "nav.discover", in: "components/mobile/DiscoverMobile.tsx" },
  "/faq": { name: "faq.eyebrow", in: "app/(app)/faq/page.tsx" },
  "/fasting": { name: "today.fastEyebrow", in: "components/fasting/FastingTrackerClient.tsx" },
  "/florilegium": { name: "study.florilegium.title", in: "app/(app)/florilegium/page.tsx" },
  "/heresies": { name: "discover.tile.heresies", in: "app/(app)/heresies/page.tsx" },
  "/history": { name: "nav.discoverMenu.history", in: "app/(app)/history/page.tsx" },
  "/journal": { name: "journal.title", in: "app/(app)/journal/page.tsx" },
  "/parishes": { name: "parishes.title", in: "components/parishes/ParishFinderList.tsx" },
  "/parishes/invite": { name: "invite.title", in: "lib/parishes/come.ts" },
  "/plans": { name: "plans.title", in: "app/(app)/plans/page.tsx" },
  "/pricing": { name: "plus.badge", in: "components/support/SupportBody.tsx" },
  "/prayers": { name: "nav.prayers", in: "app/(app)/prayers/page.tsx" },
  "/prayers/akathists": { name: "prayers.akathists", in: "app/(app)/prayers/akathists/page.tsx" },
  "/prayers/evening": { name: "prayers.rule.evening.title", in: "app/(app)/prayers/evening/page.tsx" },
  "/prayers/hours": { name: "ui.theHours", in: "app/(app)/prayers/hours/page.tsx" },
  "/prayers/learning": { name: "ui.learnToPray", in: "app/(app)/prayers/learning/page.tsx" },
  "/prayers/morning": { name: "prayers.rule.morning.title", in: "app/(app)/prayers/morning/page.tsx" },
  "/prayers/personal": { name: "prayers.mine.title", in: "app/(app)/prayers/personal/page.tsx" },
  "/prayers/today": { name: "prayers.tabs.today", in: "app/(app)/prayers/today/page.tsx" },
  "/privacy": { name: "privacy.eyebrow", in: "app/(app)/privacy/page.tsx" },
  "/reading": { name: "nav.reading", in: "components/reading/ReadingRoom.tsx" },
  "/reading/books": { name: "reading.books.title", in: "app/(app)/reading/books/page.tsx" },
  "/saints": { name: "saints.h1", in: "app/(app)/saints/page.tsx" },
  "/saved": { name: "study.saved.eyebrow", in: "app/(app)/saved/page.tsx" },
  "/settings": { name: "settings.title", in: "app/(app)/settings/page.tsx" },
  "/start": { name: "nav.discoverMenu.start", in: "app/(app)/start/page.tsx" },
  "/start/first-liturgy": { name: "start.liturgy.title", in: "app/(app)/start/first-liturgy/page.tsx" },
  "/support": { name: "nav.supportPurify", in: "app/(app)/support/page.tsx" },
  "/support/contact": { name: "nav.getHelp", in: "app/(app)/support/contact/page.tsx" },
  "/terms": { name: "terms.eyebrow", in: "app/(app)/terms/page.tsx" },
  "/theology": { name: "nav.discoverMenu.theology", in: "app/(app)/theology/page.tsx" },
  "/topics": { name: "discover.tile.topics", in: "app/(app)/topics/page.tsx" },
  "/vault": { name: "vaultNew.title", in: "components/usersVault/VaultPage.tsx" },
  "/walkthroughs": { name: "walk.hubTitle", in: "app/(app)/walkthroughs/page.tsx" },
  "/whats-new": { name: "nav.whatsNew", in: "app/(app)/whats-new/page.tsx" },
};

/** Words that are not their page's name, each with its reason: the English of the link, after the page it opens. */
const NOT_A_NAME: Record<string, string> = {
  "/bible All books": "the list of the books, said the same as the way back to it from a chapter (his yes of 2026-12-14)",
  "/discover See all": "the last line of the footer's column headed Discover, which names the page (N87: the column was headed The Library, and Reading took that name)",
  "/prayers/today Today's prayer": "its name in the search, which its bar wears in the apps; on the website it is the top bar's Today",
};

/** Where the links stand, of the footer, the menus and the search's own list of pages, and how each is written there. */
type Link = { from: string; href: string; key: string };
const LINKS: Link[] = (() => {
  const out: Link[] = [];
  const add = (from: string, re: RegExp, href: number, key: number, prefix = "") => {
    for (const m of read(from).matchAll(re)) out.push({ from, href: m[href], key: prefix + m[key] });
  };
  add("components/layout/Footer.tsx", /\{ label: t\("([^"]+)"\), href: (?:websiteHref\()?"([^"]+)"/g, 2, 1);
  add("components/nav/siteNav.ts", /label: t\("([^"]+)"\), href: "([^"]+)"/g, 2, 1);
  add("components/nav/AccountMenu.tsx", /href: "([^"]+)", label: t\("([^"]+)"\)/g, 1, 2);
  add("components/nav/DiscoverDropdown.tsx", /\{ key: "([^"]+)", href: "([^"]+)" \}/g, 2, 1, "nav.discoverMenu.");
  // And a row that says its page's own name.
  add("components/nav/DiscoverDropdown.tsx", /\{ key: "[^"]+", href: "([^"]+)", label: "([^"]+)" \}/g, 1, 2);
  add("components/nav/MobileTabBar.tsx", /label: t\("([^"]+)"\),\s*href: "([^"]+)"/g, 2, 1);
  add("components/profile/AccountSettingsLinks.tsx", /label: t\("([^"]+)"\),\s*href: "([^"]+)"/g, 2, 1);
  add("components/mobile/YouMobile.tsx", /label: t\("([^"]+)"\),\s*(?:hint: [^\n]+\n\s*)?href: "([^"]+)"/g, 2, 1);
  add("components/mobile/DiscoverMobile.tsx", /label: <T k="([^"]+)" \/>,\s*href: "([^"]+)"/g, 2, 1);
  add("components/theology/TheologyLibrary.tsx", /<Link href="(\/councils)"[^>]*>\s*<h3[^>]*>\s*<T k="([^"]+)" \/>/g, 1, 2);
  add("lib/search/buildCorpus.ts", /id: "page-[^"]+", \.\.\.said\("([^"]+)", "[^"]+"\), href: "([^"#]+)"/g, 2, 1);
  add("components/settings/SettingsClient.tsx", /<LinkRow href="([^"]+)"[^\n]*? label=\{t\("([^"]+)"\)\}/g, 1, 2);
  return out;
})();

describe("each page has one name (his note 5)", () => {
  it("finds the links of the footer and of every menu", () => {
    const by = (from: string) => LINKS.filter((l) => l.from.endsWith(from)).length;
    expect(by("Footer.tsx")).toBeGreaterThan(20);
    expect(by("siteNav.ts")).toBeGreaterThan(8);
    expect(by("AccountMenu.tsx")).toBeGreaterThan(2);
    expect(by("DiscoverDropdown.tsx")).toBeGreaterThan(6);
    expect(by("MobileTabBar.tsx")).toBeGreaterThan(3);
    expect(by("DiscoverMobile.tsx")).toBeGreaterThan(7);
    expect(by("AccountSettingsLinks.tsx")).toBeGreaterThan(4);
    expect(by("SettingsClient.tsx")).toBeGreaterThan(5);
    // Every page of the search's list is there by a key, never by an English word that no other language has.
    expect(by("buildCorpus.ts")).toBe(read("lib/search/buildCorpus.ts").match(/id: "page-[^"]+", (?!label: IN_)/g)?.length);
  });

  it("is what the page calls itself, where the page says it", () => {
    for (const [path, page] of Object.entries(PAGES)) {
      expect(read(page.in), `${path} no longer says ${page.name}`).toContain(`"${page.name}"`);
    }
    // The apps' own Today is the first tab, so there the day's prayer wears the name on its door.
    expect(read("app/(app)/prayers/today/page.tsx")).toContain('titleKey={IS_STATIC_EXPORT ? "notFound.todaysPrayer" : "prayers.tabs.today"}');
  });

  it("is what every link to it says, in every language", () => {
    const wrong: string[] = [];
    for (const { from, href, key } of LINKS) {
      const page = PAGES[href];
      if (!page) continue;
      if (NOT_A_NAME[`${href} ${WORDS.en[key]}`]) continue;
      for (const [locale, words] of Object.entries(WORDS)) {
        // A name that waits for its languages is the English one there, on the link and on the page (lib/i18n/waiting/).
        const say = (k: string) => words[k] ?? WORDS.en[k];
        if (!named(say(key), say(page.name), locale)) wrong.push(`${locale}: ${from.split("/").pop()} says "${say(key)}" and ${href} says "${say(page.name)}"`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it("knows every page the footer and the website's menu lead to", () => {
    const led = LINKS.filter((l) => /Footer|siteNav|AccountMenu|DiscoverDropdown/.test(l.from)).map((l) => l.href);
    // The shop's name is EIKON's own, and a lesson and the plan are named by the reader's place in them.
    const own = ["/shop", "/prayers/learning/jesus-prayer", "/plan"];
    expect(led.filter((h) => !PAGES[h] && !own.includes(h))).toEqual([]);
  });

  it("calls Support Purify by its whole name, since Support alone reads as help", () => {
    expect([...new Set(LINKS.filter((l) => l.href === "/support").map((l) => l.key))]).toEqual(["nav.supportPurify"]);
  });

  it("keeps Support for supporting Purify: nothing sends a reader there to write to us", () => {
    const answers = SECTIONS.flatMap((s) => SECTION_FAQ[s]);
    for (const { q, a, write } of answers) {
      const english = a.map((k) => WORDS.en[k]).join(" ");
      expect(english, q).not.toMatch(/Support page/);
      // Where an answer asks the reader to write, the way there stands under it. The shop has its own.
      if (/\bWrite to us\b/.test(english) && !q.startsWith("sectionFaq.shop.")) expect(write, q).toBe(true);
      // No language still names the page.
      for (const [locale, words] of Object.entries(WORDS)) {
        if (write) for (const k of a) expect(words[k], `${locale} ${k}`).not.toContain(words["nav.support"]);
      }
    }
    expect(read("components/faq/WriteToUs.tsx")).toContain('websiteHref("/support/contact")');
    for (const drawn of ["components/faq/SectionInfo.tsx", "components/faq/fromSections.tsx"]) expect(read(drawn)).toContain("item.write ?");
    // An ambassador's page had "Write to us" on a button to the same wrong page.
    const ambassador = read("components/shop/ambassador/AmbassadorDashboard.tsx");
    expect(ambassador).toContain('websiteHref("/support/contact")');
    expect(ambassador).not.toContain('"/support"');
  });

  it("says on About what the Support page says of who keeps Purify", () => {
    for (const about of ["app/(app)/about/page.tsx", "components/about/AboutDe.tsx"]) {
      expect(read(about), about).toContain('k="support.lead"');
      expect(read(about), about).toContain('k="nav.supportPurify"');
    }
    expect(read("components/support/SupportBody.tsx")).toContain('k="support.lead"');
  });
});
