import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";

import el from "@/lib/i18n/messages/el.json";
import en from "@/lib/i18n/messages/en.json";
import fil from "@/lib/i18n/messages/fil.json";
import ro from "@/lib/i18n/messages/ro.json";
import { epithetBeside } from "@/lib/saints/page";
import { buildSearchCorpus } from "@/lib/search/buildCorpus";
import { inReadersLanguage, matches } from "@/lib/search/match";
import { GROUP_ORDER, type SearchItem } from "@/lib/search/types";

const MESSAGES = en as Record<string, string>;

/**
 * Whether the app has a screen at a path, read off the app/ tree the way the
 * router reads it: a (group) folder is see-through, and a [name] folder takes
 * any one segment.
 */
function hasScreen(dir: string, segments: string[]): boolean {
  const folders = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((e) => e.isDirectory())
    .map((e) => e.name);
  const groups = folders.filter((n) => n.startsWith("(") && n.endsWith(")"));
  if (groups.some((g) => hasScreen(path.join(dir, g), segments))) return true;
  if (segments.length === 0) return fs.existsSync(path.join(dir, "page.tsx"));
  const [head, ...rest] = segments;
  return folders.some(
    (n) =>
      (n === head || (n.startsWith("[") && !n.startsWith("[..."))) &&
      hasScreen(path.join(dir, n), rest),
  );
}

function screenFor(href: string): boolean {
  const address = href.split("#")[0].split("?")[0];
  return hasScreen("app", address.split("/").filter(Boolean));
}

/** The address of every page of the app that stands at one, as the router reads them off the app/(app) tree. */
function addresses(dir = "app/(app)", at = ""): string[] {
  const here = fs.existsSync(path.join(dir, "page.tsx")) ? [at || "/"] : [];
  const folders = fs.readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory() && !/^[[_@]/.test(e.name));
  return [...here, ...folders.flatMap(({ name }) => addresses(path.join(dir, name), name.startsWith("(") ? at : `${at}/${name}`))];
}

/** The pages the search leaves out, each with the reason. Any other has to have its row: until January 2027 "prayer rope" found a chant and the Shop, and "grief" a page with the word somewhere in it. */
const NOT_ITS_OWN_ROW: readonly [RegExp, string][] = [
  [/^\/account(\/|$)/, "what is changed there has its row under Settings, and the rest stands beside it"],
  [/^\/settings\/reading-mode$/, "Reading mode, the row, opens it where Settings holds it"],
  [/^\/email\//, "opened from an email"],
  [/^\/community\/moderate$/, "the moderators'"],
  [/^\/campaigns(\/|$)/, "Community's, behind a switch of its own"],
  [/^\/(premium|plan|gift|give)(\/|$)/, "Purify Plus has its row, and these are its steps"],
  [/^\/shop\/./, "the Shop has its row, and a reader goes on from it"],
  [/^\/support\/contact$/, "the website's alone, and the apps have this same list"],
  [/^\/reading\/./, "the Library's own lists, one tap from its row"],
  [/^\/(florilegium\/gathering|journal\/write|catechism\/collections|whats-new\/earlier|credits\/gpl|bible\/multi)$/, "a second page of one that has its row"],
  [/^\/wrapped$/, "a year's, shown in its season"],
  [/^\/come$/, "opened from a friend's link, and says nothing without it"],
  [/^\/parishes\/invite$/, "it has its row in a build that has the page: lib/parishes/comeSwitch.ts"],
  [/^\/prayers\/akathists$/, "the list comes back with a second akathist; the one there is has its own row (lib/prayers/akathists.ts)"],
];

const ENV_KEYS = ["NEXT_PUBLIC_SHOP_ENABLED", "NEXT_PUBLIC_TRAPEZA_ENABLED"] as const;
const before = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));

afterEach(() => {
  for (const k of ENV_KEYS) {
    if (before[k] === undefined) delete process.env[k];
    else process.env[k] = before[k];
  }
});

/**
 * The list as the fullest build ships it: the shop switched on. The Kitchen's
 * switch is on too, as the website still has it set for the 1.6 apps' calls
 * to /api/trapeza: since 1.7 it must bring no row back.
 */
async function fullCorpus(): Promise<SearchItem[]> {
  process.env.NEXT_PUBLIC_SHOP_ENABLED = "1";
  process.env.NEXT_PUBLIC_TRAPEZA_ENABLED = "1";
  return buildSearchCorpus();
}

describe("the one search's list", () => {
  it("gives every row a name, a group and an id of its own", async () => {
    const items = await fullCorpus();
    expect(items.length).toBeGreaterThan(450);
    const ids = new Set<string>();
    for (const item of items) {
      expect(item.label.trim(), item.id).not.toBe("");
      // A catalog key that was never filled in reads "plans.x.name".
      expect(item.label, item.id).not.toMatch(/^[a-z][\w-]*(\.[\w-]+)+$/);
      expect(GROUP_ORDER, item.id).toContain(item.group);
      expect(item.href.startsWith("/"), item.id).toBe(true);
      expect(ids.has(item.id), `two rows share the id ${item.id}`).toBe(false);
      ids.add(item.id);
    }
  });

  it("opens a screen the app has, for every row", async () => {
    const lost = (await fullCorpus()).filter((item) => !screenFor(item.href));
    expect(lost.map((item) => `${item.label} -> ${item.href}`)).toEqual([]);
  });

  it("has a row for every page of the app, or a reason not to", async () => {
    const found = new Set((await fullCorpus()).map((item) => item.href.split("#")[0].split("?")[0]));
    const pages = addresses();
    expect(pages.length).toBeGreaterThan(80);
    expect(pages.filter((page) => !found.has(page) && !NOT_ITS_OWN_ROW.some(([re]) => re.test(page)))).toEqual([]);
    // No reason outlives its page.
    expect(NOT_ITS_OWN_ROW.filter(([re]) => !pages.some((page) => re.test(page))).map(([re]) => String(re))).toEqual([]);
  });

  it("answers how a reader feels with the page on that very thing, and a part's name with its front page", async () => {
    const items = await fullCorpus();
    const first = (typed: string) => matches(items, typed)[0]?.href;
    for (const [typed, href] of [
      ["anxiety", "/fathers-on/anxiety"],
      ["forgive", "/fathers-on/forgiveness"],
      ["despair", "/fathers-on/despondency"],
      ["jealous", "/reading/collections/envy"],
      ["love", "/reading/collections/love"],
      ["prayer rope", "/prayers/prayer-rope"],
      ["prostration", "/prayers/bows"],
      ["pray", "/prayers"],
      ["council", "/councils"],
      ["heresies", "/heresies"],
      ["creed", "/theology/creed"],
      ["apostolic succession", "/history/apostolic-succession"],
      ["today", "/"],
      ["library", "/reading"],
      ["dark", "/settings#reading"],
      ["terms", "/terms"],
      ["orders", "/shop"],
      ["delete account", "/settings/account"],
    ]) expect(`${typed} ${first(typed)}`).toBe(`${typed} ${href}`);
  });

  it("lists one screen once, except in Settings where several rows open one screen", async () => {
    const seen = new Map<string, string>();
    const twice: string[] = [];
    for (const item of await fullCorpus()) {
      if (item.group === "Settings") continue;
      const first = seen.get(item.href);
      if (first) twice.push(`${item.href}: ${first} and ${item.id}`);
      else seen.set(item.href, item.id);
    }
    expect(twice).toEqual([]);
  });

  it("finds prayers, saints, the Fathers' works, plans, screens and settings by what a reader types", async () => {
    const items = await fullCorpus();
    const finds = (query: string) => matches(items, query).map((i) => i.id);

    // The owner's test for one search: prayers, saints, verses and settings.
    expect(finds("morning")).toContain("rule-morning");
    expect(finds("basil")).toContain("saint-basil-the-great");
    expect(finds("incarnation")).toContain("work-athanasius-the-great-on-the-incarnation");
    expect(finds("akathist")).toContain("akathist-theotokos");
    expect(finds("sign of the cross")).toContain("lesson-sign-of-the-cross");
    expect(finds("psalter")).toContain("plan-psalter");
    expect(finds("walking with job")).toContain("walkthrough-job");
    expect(finds("filioque")).toContain("theology-filioque");
    // Theology's four ways, each from its own folder (2.0): a study, a question, an error, an answer.
    expect(finds("holy tradition")).toContain("theology-holy-tradition");
    expect(finds("free will")).toContain("topic-free-will");
    expect(finds("donatism")).toContain("heresy-donatism");
    expect(finds("infant baptism")).toContain("apologetics-infant-baptism");

    // Passages a reader knows by name and the Septuagint files inside Daniel.
    // Since December's saints (1.9), the prophet's whole book, which holds her
    // history, follows the passage.
    expect(finds("susanna")).toEqual(["passage-susanna", "work-prophet-daniel-the-book-of-daniel"]);
    expect(finds("bel and the dragon")).toContain("passage-bel");
    expect(finds("benedicite")).toContain("passage-song-of-the-three");

    // Screens that only a menu led to.
    expect(finds("journal")).toContain("page-journal");
    expect(finds("hours")).toContain("page-hours");
    expect(finds("fasting")).toContain("page-fasting");
    expect(finds("bookmarks")).toContain("page-saved");
    expect(finds("parish")).toContain("page-parishes");
    // Chants (1.7), where the Kitchen was, and each chant by name.
    expect(finds("chants")).toContain("page-chants");
    expect(finds("byzantine")).toContain("page-chants");
    expect(finds("prayer rope anthem")).toContain("chant-prayer-rope-anthem");
    expect(finds("recipes")).not.toContain("page-kitchen");
    expect(finds("shop")).toContain("page-shop");

    // Settings, by the words a reader has for them and by the app's own.
    expect(finds("dark mode")).toEqual(["setting-reading-mode"]);
    expect(finds("true black")).toEqual(["setting-reading-mode"]);
    expect(finds("font size")).toContain("setting-reader-size");
    expect(finds("old calendar")).toContain("setting-calendar");
    expect(finds("julian")).toContain("setting-calendar");
    expect(finds("language")[0]).toBe("setting-language");
    expect(finds("notifications")).toContain("setting-notifications");
    expect(finds("password")).toContain("setting-security");
    expect(finds("settings")[0]).toBe("setting-all");
  });

  it("says beside a saint's name only what the name does not say", async () => {
    const saints = (await fullCorpus()).filter((i) => i.id.startsWith("saint-"));
    expect(saints.find((i) => i.id === "saint-nicholas-the-wonderworker")).toMatchObject({ label: "St. Nicholas the Wonderworker", sublabel: "Archbishop of Myra in Lycia" });
    for (const saint of saints) expect(epithetBeside(saint.label, saint.sublabel ?? ""), saint.label).toBe(saint.sublabel ?? "");
    // One whose title is his whole epithet stands by his name alone; they are few.
    expect(saints.filter((i) => !i.sublabel).map((i) => i.label)).toEqual(["The Holy Archangel Jeremiel"]);
  });

  it("leaves out the shop where the build has it switched off", async () => {
    process.env.NEXT_PUBLIC_SHOP_ENABLED = "";
    const off = (await buildSearchCorpus()).map((i) => i.href);
    expect(off).not.toContain("/shop");

    const on = (await fullCorpus()).map((i) => i.href);
    expect(on).toContain("/shop");
  });

  it("has no Kitchen in any build, and Chants and every live chant in all of them", async () => {
    // The owner, 2026-10-16: the Kitchen comes off every reader surface, its
    // search row with it, whatever the website's switch says.
    for (const flag of ["", "1"]) {
      process.env.NEXT_PUBLIC_TRAPEZA_ENABLED = flag;
      const items = await buildSearchCorpus();
      const hrefs = items.map((i) => i.href);
      expect(hrefs.filter((h) => h.startsWith("/kitchen") || h.startsWith("/trapeza"))).toEqual([]);
      expect(hrefs).toContain("/chants");
      expect(hrefs).toContain("/chants/prayer-rope-anthem");
      // The Anthem is found at its chant, not at the old page.
      expect(hrefs).not.toContain("/prayers/anthem");
    }
  });

  it("names settings and screens in the words the app itself uses for them", () => {
    // Each say("key", "English") in the builder is a promise that the row
    // reads as the screen does. If the catalog's wording moves, this is where
    // it is noticed, not in a search result that no longer matches its page.
    const source = fs.readFileSync("lib/search/buildCorpus.ts", "utf8");
    const said = [...source.matchAll(/\bsa(?:y|id)\("([^"]+)", "([^"]+)"\)/g)];
    expect(said.length).toBeGreaterThanOrEqual(14);
    for (const [, key, english] of said) {
      expect(MESSAGES[key], key).toBe(english);
    }
  });

  it("says which catalog line a row's name is, and that line is the name", async () => {
    // A row that carries a key is shown in the reader's language by that key.
    // If the key and the English name ever part, a Greek reader would be shown
    // a different thing from the one an English reader is.
    const keyed = (await fullCorpus()).filter((i) => i.labelKey || i.sublabelKey);
    // The 78 books, the four passages, the plans, the settings, some screens.
    expect(keyed.length).toBeGreaterThan(100);
    for (const item of keyed) {
      if (item.labelKey) expect(MESSAGES[item.labelKey], `${item.id} label`).toBe(item.label);
      if (item.sublabelKey && item.sublabelCount === undefined) {
        expect(MESSAGES[item.sublabelKey], `${item.id} sublabel`).toBe(item.sublabel);
      }
      if (item.sublabelKey && item.sublabelCount !== undefined) {
        const form = MESSAGES[`${item.sublabelKey}.${item.sublabelCount === 1 ? "one" : "other"}`];
        expect(form?.replace("{count}", String(item.sublabelCount)), `${item.id} sublabel`).toBe(item.sublabel);
      }
    }
  });

  it("opens Settings at a section that is there", async () => {
    // A row for a setting points at /settings#<section> on Settings itself, or at the page of one of Settings'
    // parts (2.1, round 12, 7; three from 2.3, his note 11). An id that has gone would still open Settings, at its top, and nothing
    // would say so; a part that has gone would open nothing.
    const screen = ["SettingsClient", "LanguageRow"].map((f) => fs.readFileSync(`components/settings/${f}.tsx`, "utf8")).join("\n");
    const corpus = await fullCorpus();
    const anchored = corpus.filter((i) => i.href.startsWith("/settings#"));
    expect(anchored.length).toBeGreaterThanOrEqual(4);
    for (const item of anchored) {
      const id = item.href.split("#")[1];
      expect(screen, `${item.id} opens #${id}`).toContain(`id="${id}"`);
    }
    const { SETTINGS_PARTS } = await import("@/lib/settings/parts");
    const parted = corpus.filter((i) => i.href.startsWith("/settings/") && !i.href.startsWith("/settings/reading-mode"));
    expect(parted.length).toBeGreaterThanOrEqual(3);
    for (const item of parted) expect(SETTINGS_PARTS as readonly string[], item.id).toContain(item.href.slice("/settings/".length));
  });

  it("is shown, and found, in the reader's own language where the catalog has the words", async () => {
    const items = await fullCorpus();
    // The catalogs' own plural forms, picked the simple way: one, or other.
    const read = (messages: Record<string, string>) =>
      inReadersLanguage(
        items,
        (key) => messages[key] ?? key,
        (base, count) => (messages[`${base}.${count === 1 ? "one" : "other"}`] ?? base).replace("{count}", String(count)),
      );
    const greek = read(el as Record<string, string>);
    const romanian = read(ro as Record<string, string>);
    const filipino = read(fil as Record<string, string>);
    const finds = (list: SearchItem[], query: string) => matches(list, query).map((i) => i.id);
    const row = (list: SearchItem[], id: string) => list.find((i) => i.id === id);

    // The books, as the reader's Bible names them.
    expect(row(greek, "book-psalms")?.label).toBe("Ψαλμοί");
    // And how many chapters, said the reader's way.
    expect(row(greek, "book-psalms")?.sublabel).toBe("151 κεφάλαια");
    expect(row(romanian, "book-jude")?.sublabel).toMatch(/^1 /);
    expect(row(romanian, "book-jude")?.sublabel).not.toBe("1 chapter");
    expect(finds(greek, "Ψαλμοί")).toContain("book-psalms");
    expect(finds(greek, "ψαλμοι")).toContain("book-psalms");
    expect(finds(romanian, "Facerea")).toContain("book-genesis");
    expect(finds(filipino, "Juan")).toContain("book-john");

    // The settings, under the names the reader's Settings screen shows.
    expect(row(greek, "setting-all")?.label).toBe("Ρυθμίσεις");
    expect(finds(greek, "Ρυθμίσεις")[0]).toBe("setting-all");
    expect(row(romanian, "setting-reading-mode")).toMatchObject({ label: "Mod de citire", sublabel: "Setări" });
    expect(finds(romanian, "Limbă")).toContain("setting-language");
    expect(finds(filipino, "Wika")).toContain("setting-language");

    // The English name still finds it: plenty of readers know a book by it.
    expect(finds(greek, "Psalms")).toContain("book-psalms");
    expect(finds(romanian, "dark mode")).toContain("setting-reading-mode");
    expect(finds(filipino, "Settings")).toContain("setting-all");

    // What the app has not translated anywhere stays as it is.
    expect(row(greek, "saint-basil-the-great")).toBe(row(items, "saint-basil-the-great"));
  });

  it("is handed to an English reader untouched", async () => {
    const items = await fullCorpus();
    const english = inReadersLanguage(items, (key) => MESSAGES[key] ?? key);
    expect(english).toHaveLength(items.length);
    expect(english.every((item, i) => item === items[i])).toBe(true);
    // And a catalog with nothing in it changes nothing either.
    expect(inReadersLanguage(items, (key) => key).every((item, i) => item === items[i])).toBe(true);
  });

  it("carries the pictures the search draws, all of them files the apps ship", async () => {
    // The saints by their faces (1.8, r3-12), a study by the icon of its subject, and the app's own pages by a window
    // of the drawing each wears (N18). What has none wears its part's (lib/search/engine.ts, pictureOf).
    const items = await fullCorpus();
    const pictured = items.filter((i) => i.picture);
    expect(pictured.filter((i) => i.group === "Saints").length).toBeGreaterThan(100);
    for (const item of pictured) {
      expect(item.picture!.startsWith("/"), item.id).toBe(true);
      expect(fs.existsSync(path.join("public", item.picture!)), `${item.id}: ${item.picture}`).toBe(true);
    }
    expect(items.find((i) => i.href === "/calendar")?.picture).toBe("/art/window/calendar.v1.webp");
    expect(items.find((i) => i.href === "/topics/theosis")?.picture).toBe("/icons/prayer/anastasis.jpg");
    expect(items.find((i) => i.href === "/theology")?.picture).toBeUndefined();
  });

  it("names the prayer book's rules as the prayer book does, in every language", async () => {
    const rules = (await fullCorpus()).filter((i) => i.id.startsWith("rule-"));
    expect(rules.length).toBeGreaterThan(10);
    expect(rules.filter((i) => i.labelKey).length).toBeGreaterThan(10);
    const greek = inReadersLanguage(rules, (key) => (el as Record<string, string>)[key] ?? key);
    const morning = greek.find((i) => i.id === "rule-morning");
    expect(morning?.label).toBe((el as Record<string, string>)["prayers.rule.morning.title"]);
  });
});
