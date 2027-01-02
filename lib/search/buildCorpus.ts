import "server-only";

// Cross-surface command-palette corpus. Assembled once on the server from the
// pure-data registries (saints and their works, prayer rules, akathists,
// lessons, plans, councils, heresies, Bible books) plus the filesystem-loaded
// topics, then written out as one file, app/search-corpus.json, which the
// palette fetches the first time it is opened. No fuzzy index is precomputed
// here: the corpus is small enough (under a thousand entries) that the client
// filters it directly.
//
// What is NOT here: a typed Bible reference ("John 3:16"). That cannot be a
// list, so the palette works it out as the reader types (./references.ts).
//
// Hidden v10.0 setup: this is the single index the expanded library
// (catena, apologetics, audio-bible passages) will be appended to.

import { SAINTS } from "@/lib/saints/saints";
import { COUNCILS } from "@/lib/councils/councils";
import { APOLOGETICS_TOPICS } from "@/lib/apologetics/topics";
import { STRUGGLES, type Struggle } from "@/lib/fathers/struggles";
import { STRUGGLE_BLURB, STRUGGLE_TITLE } from "@/lib/fathers/struggleWords";
import { HERESIES } from "@/lib/heresies/heresies";
import { BOOKS, NAMED_PASSAGES, getBook } from "@/lib/bible/books";
import { RULES } from "@/lib/prayers/rules";
import { loadAllTopics } from "@/lib/topics/topics";
import { AGES_WITH_PAGES, ageYears } from "@/lib/history/ages";
import { churchHref, CHURCHES } from "@/lib/history/churches";
import { eraById, publishedEvents } from "@/lib/history/events";
import { eraKey } from "@/lib/history/labels";
import { LINES_OPEN } from "@/lib/history/linesOpen";
import { FEELINGS, collectionHref, collectionIntroKey, collectionNameKey, type CollectionSlug } from "@/lib/reading/feelings";
import { allWorks } from "@/lib/reading/surfaces";
import { AKATHISTS_HREF, listAkathists } from "@/lib/prayers/akathists";
import { LESSONS } from "@/lib/prayers/learning";
import { READING_PLANS } from "@/lib/plans/plans";
import { subjectsFilled } from "@/lib/theology/subjectsFilled";
import { THEOLOGY_TOPICS } from "@/lib/theology/topics";
import { DICTIONARY } from "@/lib/dictionary/terms";
import { WALKTHROUGHS } from "@/lib/walkthroughs";
import { chantIndex } from "@/lib/chants/registry.server";
import { chantTitleKey, kindKey } from "@/lib/chants/names";
import { walkthroughsEnabled } from "@/lib/walkthroughs/flags";
import { shopEnabled } from "@/lib/shop/flags";
import en from "@/lib/i18n/messages/en.json";
import { COME_OPEN } from "@/lib/parishes/comeSwitch";
import { WAYS } from "@/lib/prayers/ways";
import { askedAs } from "@/lib/saints/nameForms";
import { epithetBeside } from "@/lib/saints/page";
import { CALLED } from "./called";
import { bookStanding, kindStanding, saintStandings } from "./standing";
import type { SearchItem } from "./types";

export type { SearchItem, SearchGroup } from "./types";
export { GROUP_ORDER } from "./types";

const MESSAGES = en as Record<string, string>;

/**
 * A line of the app's own wording, with the English it had when this was
 * written as the fallback. The fallback keeps a renamed key from emptying a
 * row in production; the test beside this file is what notices the rename.
 */
function say(key: string, fallback: string): string {
  return MESSAGES[key] || fallback;
}

/**
 * A row's name from the catalog, with the key it came from, so the palette
 * can show the row as the reader's own catalog says it
 * (lib/search/match.ts, inReadersLanguage). All 21 languages carry these.
 */
function said(key: string, fallback: string): { label: string; labelKey: string } {
  return { label: say(key, fallback), labelKey: key };
}

/** The same for the line under a name. */
function under(key: string, fallback: string): { sublabel: string; sublabelKey: string } {
  return { sublabel: say(key, fallback), sublabelKey: key };
}

/**
 * The fixed pages, each by the key its own screen names itself with, so a row and its page say the same in every language
 * (his note 5; lib/nav/__tests__/oneName.test.ts). The admin's Live names a reader's page from them first
 * (lib/admin/pageNames.ts).
 */
export const STATIC_PAGES: SearchItem[] = [
  { id: "page-today", ...said("nav.today", "Today"), href: "/", group: "Other", keywords: "home front page daily readings saint of the day" },
  { id: "page-bible", ...said("nav.bible", "Bible"), href: "/bible", group: "Bible", keywords: "scripture scriptures old new testament gospels read verses listen audio" },
  { id: "page-prayers", ...said("nav.prayers", "Prayers"), href: "/prayers", group: "Prayers", keywords: "pray prayer book" },
  { id: "page-calendar", ...said("nav.calendar", "Calendar"), href: "/calendar", group: "Other", keywords: "church calendar feasts" },
  { id: "page-discover", ...said("nav.discover", "Discover"), href: "/discover", group: "Other" },
  // The Library (N87), still found by the name it had until then.
  { id: "page-reading", ...said("nav.reading", "Library"), href: "/reading", group: "Other", keywords: "reading reading room books fathers library" },
  // Chants (1.7), where the Kitchen was; each chant is a row of its own below.
  { id: "page-chants", ...said("chants.title", "Chants"), href: "/chants", group: "Prayers", keywords: "chant hymn hymns music sung listen audio byzantine znamenny troparion kontakion psalm tone" },
  { id: "page-support", ...said("nav.supportPurify", "Support Purify"), href: "/support", group: "Other", keywords: "support plus shop" },
  { id: "page-pricing", ...said("plus.sheet.title", "Purify Plus"), href: "/pricing", group: "Other", keywords: "pricing price app pass subscription subscribe premium membership member free" },
  { id: "page-whats-new", ...said("nav.whatsNew", "What's new"), href: "/whats-new", group: "Other", keywords: "release notes changelog updates" },
  { id: "page-about", ...said("nav.about", "About"), href: "/about", group: "Other", keywords: "purify" },
  { id: "page-parishes", ...said("parishes.title", "Find a parish"), href: "/parishes", group: "Other", keywords: "church near me parish finder directory locator jurisdiction" },
  { id: "page-start", ...said("nav.discoverMenu.start", "Start here"), href: "/start", group: "Other", keywords: "new to orthodoxy beginner inquirer catechumen convert first steps where to begin" },
  // Your first Liturgy (1.7): the guide for an inquirer going to a first Divine Liturgy.
  { id: "page-first-liturgy", ...said("start.liturgy.title", "Your first Liturgy"), href: "/start/first-liturgy", group: "Other", keywords: "first liturgy visit visiting church service sunday what to expect what to wear etiquette divine liturgy inquirer visitor" },
  // The invitation to one (N28), in a build that has its page.
  ...(COME_OPEN ? [{ id: "page-invite", ...said("invite.title", "Come with me on Sunday"), href: "/parishes/invite", group: "Other", keywords: "invite invitation invitations friend bring someone to church parish sunday liturgy" } satisfies SearchItem] : []),
  // One search (1.6): the screens a reader could reach only by knowing where
  // they were. The owner's test for this list was "prayers, saints, verses
  // and settings"; before it the palette could not find the journal, a
  // reading plan, the walkthrough, the Hours or a single setting. Each is
  // named as its own screen names itself, so the row and the page agree.
  { id: "page-prayers-today", ...said("notFound.todaysPrayer", "Today's prayer"), href: "/prayers/today", group: "Prayers", keywords: "daily rule now pray" },
  { id: "page-hours", ...said("ui.theHours", "The Hours"), href: "/prayers/hours", group: "Prayers", keywords: "first third sixth ninth hour compline horologion" },
  // The akathists' list, only while there is one to list: one akathist is found as itself (below, and
  // lib/prayers/akathists.ts, AKATHISTS_HREF; his word of 2026-12-11, no page for one thing).
  ...(AKATHISTS_HREF === "/prayers/akathists" ? [{ id: "page-akathists", ...said("prayers.akathists", "Akathists"), href: "/prayers/akathists", group: "Prayers" as const, keywords: "akathist hymn theotokos" }] : []),
  { id: "page-rope", ...said("prayers.rope.title", "Prayer rope"), href: "/prayers/prayer-rope", group: "Prayers", keywords: "jesus prayer rope knots komboskini chotki komboloi lestovka beads count" },
  { id: "page-bows", ...said("prayers.metany.title", "Bows and prostrations"), href: "/prayers/bows", group: "Prayers", keywords: "bow prostrate prostration metania metanoia kneel" },
  { id: "page-learning", ...said("ui.learnToPray", "Learn to pray"), href: "/prayers/learning", group: "Prayers", keywords: "beginner lessons how to pray new start here" },
  { id: "page-personal", ...said("prayers.mine.title", "Your rule"), href: "/prayers/personal", group: "Prayers", keywords: "my rule own rule builder order prayers morning evening personal" },
  { id: "page-names", ...said("prayers.mine.namesHeading", "Those you pray for"), href: "/prayers/names", group: "Prayers", keywords: "names living departed reposed intentions pray for diptychs commemorate list" },
  { id: "page-saints", ...said("nav.saints", "Saints"), href: "/saints", group: "Saints", keywords: "lives all the saints index" },
  { id: "page-catechism", ...said("catechism.eyebrow", "Today's Catechism"), href: "/catechism", group: "Other", keywords: "questions answers learn faith quiz" },
  { id: "page-plans", ...said("plans.title", "Reading plans"), href: "/plans", group: "Reading", keywords: "plan schedule daily reading" },
  { id: "page-journal", ...said("journal.title", "Your journal"), href: "/journal", group: "Other", keywords: "notes diary write reflection" },
  { id: "page-vault", ...said("vaultNew.title", "Your Vault"), href: "/vault", group: "Other", keywords: "badges badge medals streak days earned finished read looks keepsakes achievements stats collection inventory" },
  { id: "page-saved", ...said("study.saved.eyebrow", "Your saved"), href: "/saved", group: "Other", keywords: "bookmarks highlights favourites favorites saved verses" },
  { id: "page-florilegium", ...said("study.florilegium.title", "The Florilegium"), href: "/florilegium", group: "Reading", keywords: "gather collect quotes passages collection" },
  { id: "page-fasting", ...said("today.fastEyebrow", "The Fast"), href: "/fasting", group: "Other", keywords: "fasting lent wine oil fish rule" },
  { id: "page-theology", ...said("nav.discoverMenu.theology", "Theology"), href: "/theology", group: "Topics", keywords: "doctrine teaching" },
  { id: "page-creed", ...said("creed.title", "The Creed, line by line"), href: "/theology/creed", group: "Topics", keywords: "nicene creed symbol of faith i believe" },
  // Its four ways in, each a page (components/theology/TheologyLibrary.tsx).
  { id: "page-doctrine", ...said("study.doctrine", "Doctrine"), href: "/theology/doctrine", ...under("discover.tile.theology", "Theology"), group: "Topics", keywords: "dogma teaching beliefs", within: true },
  { id: "page-foundations", ...said("discover.tile.topics", "Foundations"), href: "/topics", ...under("discover.tile.theology", "Theology"), group: "Topics", keywords: "basics beginner", within: true },
  { id: "page-heresies", ...said("discover.tile.heresies", "Heresies"), href: "/heresies", ...under("discover.tile.theology", "Theology"), group: "Councils & Heresies", keywords: "heresy heretics errors condemned", within: true },
  { id: "page-apologetics", ...said("discover.tile.apologetics", "Apologetics"), href: "/apologetics", ...under("discover.tile.theology", "Theology"), group: "Topics", keywords: "questions answers defense defence objections", within: true },
  { id: "page-councils", ...said("councils.eyebrow", "The Ecumenical Councils"), href: "/councils", names: ["Councils"], group: "Councils & Heresies", keywords: "council canons nicaea" },
  { id: "page-history", ...said("nav.discoverMenu.history", "Orthodox History"), href: "/history", group: "History", keywords: "timeline church history" },
  // Who passed the faith down, and from whom: a page beside the events. Where the twelve Churches' lines stand
  // (lib/history/linesOpen.ts) it is the page over them, and it is still found by its old name.
  LINES_OPEN
    ? { id: "page-succession", ...said("study.history.succession.fromChrist", "From Christ to today"), href: "/history/apostolic-succession", ...under("study.history.succession.churchesDoor", "The Churches of the Apostles, and their bishops today"), group: "History", keywords: "apostolic succession apostles bishops line unbroken patriarch ordination churches" }
    : { id: "page-succession", ...said("study.history.succession.bar", "Apostolic succession"), href: "/history/apostolic-succession", ...under("study.history.succession.title", "From Bartholomew back to Christ"), group: "History", keywords: "apostles bishops line unbroken patriarch bartholomew constantinople ordination" },
  { id: "page-community", ...said("nav.community", "Community"), href: "/community", group: "Other", keywords: "chat posts prayer wall people" },
  { id: "page-faq", ...said("faq.eyebrow", "FAQ"), href: "/faq", group: "Other", keywords: "help questions answers contact write to us" },
  { id: "page-privacy", ...said("privacy.eyebrow", "Privacy"), href: "/privacy", group: "Other", keywords: "data policy" },
  { id: "page-terms", ...said("terms.eyebrow", "Terms of Service"), href: "/terms", group: "Other", keywords: "terms conditions rules agreement" },
  { id: "page-credits", ...said("credits.title", "Photo credits"), href: "/credits", group: "Other", keywords: "pictures photographs paintings icons sources licenses licences attribution" },
];

/**
 * Settings, under the names the Settings screen gives them (the same catalog
 * keys), so the row found here is the row the reader then sees: what a search
 * buys is that "dark mode" or "old calendar" finds it at all. Reading's open
 * Settings AT its section (the # is the section's id in
 * components/settings/SettingsClient.tsx); the rest open the page of the part
 * they stand in (2.1, round 12, 7; lib/settings/parts.ts). A test holds both.
 *
 * Left out on purpose: Animations, the widget and Discord status. Each is
 * shown by some shells and not others, and this list is one file for all of
 * them. A result that opens a screen without the thing it named is worse
 * than no result.
 */
const IN_SETTINGS = say("nav.settings", "Settings");
const IN_ACCOUNT = say("settings.account", "Your account");
const SETTINGS: SearchItem[] = [
  { id: "setting-all", label: IN_SETTINGS, labelKey: "nav.settings", href: "/settings", group: "Settings", keywords: "preferences options" },
  { id: "setting-reading-mode", ...said("ui.readingMode", "Reading mode"), sublabel: IN_SETTINGS, sublabelKey: "nav.settings", href: "/settings#reading", group: "Settings", keywords: "theme themes looks dark mode light mode true black night candlelight monastery parchment appearance colours colors" },
  { id: "setting-reader-font", ...said("ui.readerFont", "Font"), sublabel: IN_SETTINGS, sublabelKey: "nav.settings", href: "/settings#text", group: "Settings", keywords: "reader font typeface serif sans letters" },
  { id: "setting-reader-size", ...said("ui.readerSize", "Text size"), sublabel: IN_SETTINGS, sublabelKey: "nav.settings", href: "/settings#text", group: "Settings", keywords: "reader size font size bigger smaller larger large" },
  { id: "setting-interlinear", ...said("ui.interlinearByDefault", "Interlinear by default"), sublabel: IN_SETTINGS, sublabelKey: "nav.settings", href: "/settings#text", group: "Settings", keywords: "greek hebrew original language word study" },
  { id: "setting-calendar", ...said("ui.calendarReckoning", "Calendar you follow"), sublabel: IN_SETTINGS, sublabelKey: "nav.settings", href: "/settings#calendar", group: "Settings", keywords: "calendar reckoning old calendar new calendar julian revised gregorian" },
  { id: "setting-fasting", ...said("settings.fasting", "Fasting on Today"), sublabel: IN_SETTINGS, sublabelKey: "nav.settings", href: "/settings/space", group: "Settings", keywords: "fast rule hide strict" },
  { id: "setting-space", ...said("settings.space", "Your space"), sublabel: IN_SETTINGS, sublabelKey: "nav.settings", href: "/settings/space", group: "Settings", keywords: "familiarity main interest first focus beginner new to the faith" },
  { id: "setting-language", ...said("settings.language", "Language"), sublabel: IN_SETTINGS, sublabelKey: "nav.settings", href: "/settings#language", group: "Settings", keywords: "translate translation greek romanian filipino russian spanish idioma langue sprache" },
  // The account is the first group of the one Settings from 1.6, and its
  // screens are that group's rows: each result opens the screen its row does.
  { id: "page-account", label: IN_ACCOUNT, labelKey: "settings.account", sublabel: IN_SETTINGS, sublabelKey: "nav.settings", href: "/settings/account", group: "Settings", keywords: "sign in sign out delete account you me plus subscription" },
  { id: "setting-profile", ...said("account.tabs.profile", "Profile"), sublabel: IN_ACCOUNT, sublabelKey: "settings.account", href: "/account/profile", group: "Settings", keywords: "name picture avatar patron saint community handle" },
  { id: "setting-security", ...said("account.tabs.security", "Security"), sublabel: IN_ACCOUNT, sublabelKey: "settings.account", href: "/account/security", group: "Settings", keywords: "password email sign in google apple sessions devices blocked muted" },
  { id: "setting-notifications", ...said("settings.notifications", "Notifications"), sublabel: IN_SETTINGS, sublabelKey: "nav.settings", href: "/account/notifications", group: "Settings", keywords: "push reminders prayer reminder alerts email" },
  { id: "setting-export", ...said("settings.export", "Export your library"), sublabel: IN_SETTINGS, sublabelKey: "nav.settings", href: "/account/export", group: "Settings", keywords: "download backup my data" },
  // The journal and the Florilegium are in Settings to be chosen (build 93 note 9), so a search finds them there too.
];

/** The books' other names, as readers type them: the Septuagint's, the West's, and a Gospel said in full. */
const BOOK_NAMES: Readonly<Record<string, readonly string[]>> = {
  "1-samuel": ["1 Kingdoms"],
  "2-samuel": ["2 Kingdoms"],
  "1-kings": ["3 Kingdoms"],
  "2-kings": ["4 Kingdoms"],
  "1-chronicles": ["1 Paralipomenon"],
  "2-chronicles": ["2 Paralipomenon"],
  psalms: ["Psalter"],
  "song-of-solomon": ["Song of Songs", "Canticle of Canticles"],
  sirach: ["Ecclesiasticus", "Wisdom of Sirach"],
  matthew: ["Gospel of Matthew"],
  mark: ["Gospel of Mark"],
  luke: ["Gospel of Luke"],
  john: ["Gospel of John"],
  acts: ["Acts of the Apostles"],
  revelation: ["Apocalypse"],
};
const ORDINAL = ["", "First", "Second", "Third"];

/** And one with a number as it is said aloud: "First Corinthians". */
function bookNames(slug: string, name: string): readonly string[] {
  const n = /^(\d) (.+)$/.exec(name);
  return [...(BOOK_NAMES[slug] ?? []), ...(n && ORDINAL[Number(n[1])] ? [`${ORDINAL[Number(n[1])]} ${n[2]}`] : [])];
}

export async function buildSearchCorpus(): Promise<SearchItem[]> {
  const items: SearchItem[] = [];

  for (const [at, b] of BOOKS.entries()) {
    const names = bookNames(b.slug, b.name);
    items.push({
      id: `book-${b.slug}`,
      label: b.name,
      ...(names.length ? { names } : {}),
      standing: bookStanding(b.name, at),
      labelKey: `bible.books.${b.slug}`,
      sublabelKey: "bible.chapterCount",
      sublabelCount: b.chapters,
      sublabel: `${b.chapters} ${b.chapters === 1 ? "chapter" : "chapters"}`,
      href: `/bible/${b.slug}/1`,
      group: "Bible",
    });
  }

  // The passages the Church knows by their own name. They live inside
  // Daniel here, as the Septuagint files them, so a reader looking for
  // Susanna found nothing and took her for missing (lib/bible/books.ts).
  for (const p of NAMED_PASSAGES) {
    const book = getBook(p.book);
    const name = MESSAGES[`bible.passages.${p.id}`];
    if (!book || !name) continue;
    items.push({
      id: `passage-${p.id}`,
      label: name,
      labelKey: `bible.passages.${p.id}`,
      sublabel: p.verse ? `${book.name} ${p.chapter}:${p.verse}` : `${book.name} ${p.chapter}`,
      href: p.verse ? `/bible/${p.book}/${p.chapter}#v${p.verse}` : `/bible/${p.book}/${p.chapter}`,
      group: "Bible",
      keywords: p.names.join(" "),
    });
  }

  const standings = saintStandings();
  for (const s of SAINTS) {
    items.push({
      id: `saint-${s.slug}`,
      label: s.name,
      sublabel: epithetBeside(s.name, s.epithet) || undefined,
      href: `/saints/${s.slug}`,
      group: "Saints",
      keywords: s.byname || undefined,
      // His other names too: "Gregory Nazianzen", "Moses the Black", "Mother of God".
      ...(askedAs(s.slug).length ? { names: askedAs(s.slug) } : {}),
      // The icon the saint's own page shows, so the search can draw the
      // saint by the face in it (1.8, r3-12: "the saints by their faces").
      ...(s.iconUrl ? { picture: s.iconUrl } : {}),
      standing: standings.get(s.slug),
    });
  }

  for (const r of RULES) {
    if (r.planned) continue;
    // The prayer book's own name for the rule, by its catalog line, so the
    // row reads in the reader's language as the prayer book does (the
    // Prayers tab's search showed them so before it opened this one, 1.8).
    const titleKey = `prayers.rule.${r.id}.title`;
    const descriptionKey = `prayers.rule.${r.id}.description`;
    // The registry's English stays findable in every language, and so does what the West calls an Hour.
    const asked = [MESSAGES[titleKey] && MESSAGES[titleKey] !== r.title ? r.title : null, r.byname].filter(Boolean).join(" ");
    items.push({
      id: `rule-${r.id}`,
      label: MESSAGES[titleKey] || r.title,
      ...(MESSAGES[titleKey] ? { labelKey: titleKey } : {}),
      sublabel: (r.description && MESSAGES[descriptionKey]) || r.description,
      ...(r.description && MESSAGES[descriptionKey] ? { sublabelKey: descriptionKey } : {}),
      href: r.href,
      group: "Prayers",
      ...(asked ? { keywords: asked } : {}),
    });
  }

  for (const c of COUNCILS) {
    items.push({
      id: `council-${c.slug}`,
      label: c.name,
      sublabel: `Council · ${c.year}`,
      href: `/councils/${c.slug}`,
      group: "Councils & Heresies",
      keywords: c.byname,
    });
  }

  for (const h of HERESIES) {
    items.push({
      id: `heresy-${h.slug}`,
      label: h.name,
      sublabel: `Heresy · ${h.era}`,
      href: `/heresies/${h.slug}`,
      group: "Councils & Heresies",
      keywords: [h.alsoCalled?.join(" "), h.heresiarch].filter(Boolean).join(" "),
    });
  }

  // The ages of Orthodox History (2.2), each a page of its events: found by their names and their years.
  for (const age of AGES_WITH_PAGES) {
    const { from, to } = ageYears(age);
    items.push({
      id: `history-age-${age}`,
      ...said(eraKey(age, "label"), eraById(age).label),
      ...under("nav.discoverMenu.history", "Orthodox History"),
      href: `/history/ages/${age}`,
      group: "History",
      keywords: [eraById(age).shortLabel, from, to].filter(Boolean).join(" "),
      within: true,
    });
  }

  // Each Church's line of bishops, where it stands: found by the Church, by the saint it began with and by its bishop today.
  if (LINES_OPEN) {
    for (const c of CHURCHES) {
      items.push({
        id: `history-line-${c.id}`,
        label: c.name,
        ...under("study.history.succession.fromChrist", "From Christ to today"),
        href: churchHref(c.id),
        group: "History",
        keywords: [c.saint, c.today ?? c.last?.name, "church bishops patriarchs line succession"].filter(Boolean).join(" "),
        within: true,
      });
    }
  }

  // An event, found by its names, its place, its year and the saints in it: "Constantine" finds the Edict of Milan.
  const saintNames = new Map(SAINTS.map((s) => [s.slug, s.name]));
  for (const e of publishedEvents()) {
    items.push({
      id: `history-${e.slug}`,
      label: e.title,
      sublabel: `History · ${e.displayDate}`,
      href: `/history/${e.slug}`,
      group: "History",
      keywords: [...(e.aliases ?? []), e.region, e.yearStart, ...(e.rel?.saints ?? []).map((slug) => saintNames.get(slug))].filter(Boolean).join(" "),
    });
  }

  // A study wears the icon of the subject it belongs to, which is the light behind its own page
  // (lib/theology/subjectsFilled.ts). A heresy does not: an icon never stands for one.
  const subjects = subjectsFilled();
  const iconOf = (kind: "topics" | "studies", slug: string): { picture?: string } => {
    const subject = subjects.find((s) => s[kind].includes(slug));
    return subject ? { picture: subject.picture.src } : {};
  };
  const topics = await loadAllTopics();
  for (const t of topics) {
    items.push({
      id: `topic-${t.slug}`,
      label: t.title,
      ...under("discover.tile.topics", "Foundations"),
      href: `/topics/${t.slug}`,
      group: "Topics",
      ...iconOf("topics", t.slug),
    });
  }

  // The works of the Fathers. Until 1.6 the palette knew the saints and
  // none of what they wrote.
  for (const w of allWorks()) {
    items.push({
      id: `work-${w.saintSlug}-${w.workSlug}`,
      label: w.title,
      sublabel: w.saintName,
      href: w.href,
      group: "Reading",
      keywords: [w.subtitle, w.topics.join(" ")].filter(Boolean).join(" "),
    });
  }

  for (const a of listAkathists()) {
    items.push({
      id: `akathist-${a.slug}`,
      label: a.title,
      sublabel: a.subtitle ?? "Akathist",
      href: `/prayers/akathists/${a.slug}`,
      group: "Prayers",
      keywords: "akathist hymn",
    });
  }

  for (const l of LESSONS) {
    items.push({
      id: `lesson-${l.id}`,
      label: l.title,
      ...under("ui.learnToPray", "Learn to pray"),
      href: `/prayers/learning/${l.id}`,
      group: "Prayers",
      keywords: l.summary,
    });
  }

  // Every chant in the library (1.7), found by its name in its own script,
  // its kind, its tone and its psalm number too. Its row reads in the
  // reader's language by its catalog line.
  for (const c of chantIndex()) {
    const kind = say(kindKey(c.kind), c.kind);
    items.push({
      id: `chant-${c.slug}`,
      ...said(chantTitleKey(c.key), c.title),
      sublabel: kind,
      sublabelKey: kindKey(c.kind),
      href: `/chants/${c.slug}`,
      group: "Prayers",
      keywords: [
        c.originalTitle ?? "",
        "chant",
        c.tone ? `tone ${c.tone}` : "",
        c.psalm ? `psalm ${c.psalm}` : "",
        ...c.variants.map((v) => v.label),
      ]
        .filter(Boolean)
        .join(" "),
    });
  }

  for (const p of READING_PLANS) {
    const name = MESSAGES[`plans.${p.id}.name`];
    // A plan with no name on file is not listed: an id is not a title.
    if (!name) continue;
    items.push({
      id: `plan-${p.id}`,
      label: name,
      labelKey: `plans.${p.id}.name`,
      sublabel: "Reading plan",
      href: `/plans/${p.id}`,
      group: "Reading",
      keywords: MESSAGES[`plans.${p.id}.body`],
    });
  }

  // The Orthodox dictionary (1.7): the page, and each word at its anchor,
  // found by the word, its other names and its Greek. Only the name goes
  // into the corpus; the definition stays on the page.
  items.push({ id: "page-dictionary", ...said("dictionary.title", "Orthodox dictionary"), href: "/dictionary", group: "Topics", keywords: "glossary words terms meaning definitions what does mean" });
  // Who said it (1.8): find a quotation in the texts the app carries word for word.
  items.push({ id: "page-who-said-it", ...said("whoSaidIt.title", "Who said it?"), href: "/who-said-it", group: "Topics", keywords: "quote quotation fake real check source father saint said attributed find" });
  // The Fathers on everyday struggles (1.8): their own words on anxiety, anger, grief and the rest.
  items.push({ id: "page-struggles", ...said("struggles.title", "The Fathers on everyday struggles"), href: "/fathers-on", group: "Topics", keywords: "struggle struggling help feeling feelings emotions mental health" });
  // Each of them by its own name too, and the Library's gatherings for how a reader feels: whoever types "anxiety" or
  // "grief" is answered by what the Fathers say of it, and not by a page with that word somewhere in it (N18).
  for (const topic of STRUGGLES) {
    items.push({ id: `struggle-${topic}`, ...said(STRUGGLE_TITLE[topic], topic), ...under(STRUGGLE_BLURB[topic], ""), href: `/fathers-on/${topic}`, group: "Topics", keywords: STRUGGLE_WORDS[topic], within: true });
  }
  for (const { slug, label } of FEELINGS) {
    items.push({ id: `feeling-${slug}`, ...said(collectionNameKey(slug), label), ...under(collectionIntroKey(slug), ""), href: collectionHref(slug), group: "Reading", keywords: FEELING_WORDS[slug], within: true });
  }
  for (const d of DICTIONARY) {
    items.push({
      id: `dictionary-${d.id}`,
      label: d.term,
      ...under("dictionary.title", "Orthodox dictionary"),
      href: `/dictionary#${d.id}`,
      group: "Topics",
      // Its other names are names ("Easter" is Pascha, "Communion" the Eucharist): found by them as by its own (N18).
      ...(d.also?.length ? { names: d.also } : {}),
      ...(d.greek ? { keywords: d.greek } : {}),
    });
  }

  for (const t of THEOLOGY_TOPICS) {
    // A topic marked as coming has no page yet (topicParams leaves it out).
    if (t.planned) continue;
    items.push({
      id: `theology-${t.slug}`,
      label: t.title,
      ...under("discover.tile.theology", "Theology"),
      href: `/theology/${t.slug}`,
      group: "Topics",
      keywords: t.subtitle,
      ...iconOf("studies", t.slug),
    });
  }

  // Apologetics, the answers to an enquirer's questions (2.0): each file of
  // data/apologetics, as lib/apologetics/topics.ts lists them.
  for (const a of APOLOGETICS_TOPICS) {
    if (a.planned) continue;
    items.push({
      id: `apologetics-${a.slug}`,
      label: a.title,
      ...under("discover.tile.apologetics", "Apologetics"),
      href: `/apologetics/${a.slug}`,
      group: "Topics",
      keywords: a.subtitle,
    });
  }

  // Behind their switches: a row for a screen this build does not have
  // would open the front door instead.
  if (walkthroughsEnabled()) {
    items.push({ id: "page-walkthroughs", ...said("walk.hubTitle", "Walkthroughs"), href: "/walkthroughs", group: "Reading", keywords: "guided reading study book" });
    for (const w of Object.values(WALKTHROUGHS)) {
      items.push({
        id: `walkthrough-${w.book}`,
        label: w.title,
        sublabel: `Walkthrough · ${w.bookName}`,
        href: `/walkthroughs/${w.book}`,
        group: "Reading",
        keywords: w.bookName,
      });
    }
  }
  if (shopEnabled()) {
    items.push({ id: "page-shop", ...said("nav.shop", "Shop"), href: "/shop", group: "Other", keywords: "eikon icons prayer ropes buy store cart basket order orders" });
  }

  items.push(...SETTINGS, ...STATIC_PAGES);

  // One row for one screen. A registry and the list of pages can both name
  // the same address (the Hours are prayer rules AND pages); the first to
  // name it keeps it, except Settings, where several rows open one screen
  // on purpose.
  const seen = new Set<string>();
  return items
    .filter((item) => {
      if (item.group === "Settings") return true;
      if (seen.has(item.href)) return false;
      seen.add(item.href);
      return true;
    })
    .map((item) => {
      const picture = item.picture ?? PAGE_PICTURES[item.href];
      const standing = item.standing ?? kindStanding(item.id, item.href);
      // And what people call it who do not know its name here (./called.ts).
      const called = CALLED[item.id];
      return {
        ...item,
        ...(called?.names ? { names: [...(item.names ?? []), ...called.names] } : {}),
        ...(called?.words ? { keywords: [item.keywords, called.words].filter(Boolean).join(" ") } : {}),
        ...(picture ? { picture } : {}),
        ...(standing ? { standing } : {}),
      };
    });
}

/** Other words for a struggle and for a feeling, as a reader would type them. */
const STRUGGLE_WORDS: Readonly<Record<Struggle, string>> = {
  anxiety: "anxious worried stress stressed panic fear afraid restless",
  anger: "angry rage temper wrath",
  grief: "grieving mourning mourn death died dying bereavement sorrow",
  temptation: "tempted lust desire passions addiction habit",
  loneliness: "lonely alone isolated",
  despondency: "despair depressed depression hopeless sad sadness acedia",
  pride: "proud humble vainglory ego",
  forgiveness: "forgive forgiveness resentment grudge enemies",
};
const FEELING_WORDS: Readonly<Record<CollectionSlug, string>> = {
  love: "charity loving neighbor neighbour",
  anger: "angry rage temper wrath",
  hatred: "hate hating enemies",
  fear: "afraid scared anxious anxiety worried",
  grief: "grieving mourning mourn loss death died sorrow",
  despondency: "despair depressed depression hopeless sad sadness acedia",
  envy: "jealous jealousy envious",
  loneliness: "lonely alone isolated",
};

/**
 * A page of the app that has a drawing wears a window of it beside its name
 * (scripts/art/build.mjs, WINDOWS). Every other row wears its part's
 * (./places.ts, DOORS).
 */
const PAGE_PICTURES: Readonly<Record<string, string>> = {
  "/reading": "/art/window/reading.v1.webp",
  "/chants": "/art/window/chants.v1.webp",
  "/calendar": "/art/window/calendar.v1.webp",
  "/walkthroughs": "/art/window/walkthroughs.v1.webp",
  "/community": "/art/window/chat.v1.webp",
  "/start": "/art/window/start.v1.webp",
  "/start/first-liturgy": "/art/window/start.v1.webp",
  "/parishes": "/art/window/parish.v1.webp",
  "/parishes/invite": "/art/window/parish.v1.webp",
  // The ways to pray wear the drawings they wear on Prayers.
  ...Object.fromEntries(WAYS.filter((way) => way.href !== "/chants").map((way) => [way.href, way.picture])),
};
