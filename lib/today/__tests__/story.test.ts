// A saint's story, held to the books it quotes (N33). What a reader would notice if this broke: words in quotation marks that
// the Father never wrote so, a line under them that opens another place, or a card too long to read at a glance.
//
// The words are Saint Additions' (docs/plans/update-notes/saints/story/), which has a check of its own for its papers. This one
// holds what the app shows.

import fs from "node:fs";

import { describe, expect, it, vi } from "vitest";

import { churchDayOf } from "@/lib/calendar/churchDay";
import { paschaReckoningFor } from "@/lib/calendar/pascha";
import type { Cite } from "@/lib/citations/cite";
import { shownCite } from "@/lib/citations/shown";
import { creditLine, saintPictureCredit } from "@/lib/credits/saintPictures";
import { iconWaits } from "@/lib/saints/iconRights";
import { SAINTS } from "@/lib/saints/saints";
import { WAITING_WORKS } from "@/lib/saints/waitingWorks";
import { DAY_ICONS, daysFrom, firstSaint } from "@/lib/today/firstScreen";
import { storyOf, storyOn, storyPart, warmStory } from "@/lib/today/stories";
import { dayOf, fromOf, hookOf, keptOf, lastWordsOf, quotesWaiting, type SaintStory, type StoryCard } from "@/lib/today/stories/words";

const json = (file: string) => JSON.parse(fs.readFileSync(file, "utf8"));
const TOLD = "lib/today/stories/told";
const slugs = fs.readdirSync(TOLD).map((f) => f.replace(/\.json$/, ""));
const told = (slug: string) => json(`${TOLD}/${slug}.json`) as SaintStory;
const cards = slugs.flatMap((slug) => told(slug).cards.map((card, i) => ({ where: `${slug}, card ${i + 1}`, card })));

const plain = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();
const quoted = (card: StoryCard) => [...card.text.matchAll(/“([^”]*)”/g)].map((m) => m[1]);

/** The passage a cite names, whole, as the app carries it. */
function passage(cite: Cite): string {
  if (cite.kind === "scripture") {
    const { verses } = json(`data/bible/${cite.book}/${cite.chapter}.json`) as { verses: { n: number; text: string }[] };
    return plain(verses.filter((v) => v.n >= cite.from && v.n <= (cite.to ?? cite.from)).map((v) => v.text).join(" "));
  }
  if (cite.kind === "work") {
    const { sections } = json(`data/saints/${cite.saint}/${cite.work}.json`) as { sections: { n: number; paragraphs: string[] }[] };
    return plain(sections.find((s) => s.n === cite.section)!.paragraphs.slice(cite.paragraph, (cite.through ?? cite.paragraph) + 1).join(" "));
  }
  throw new Error(`a story quotes Scripture or a work the app carries, never ${cite.kind}`);
}

describe("a saint's story, held to its books", () => {
  it("quotes word for word, in the book's order, and three dots stand where words are left out", () => {
    for (const { where, card } of cards)
      for (const quote of quoted(card)) {
        expect(card.cite, `${where}: a quotation says where it stands`).toBeDefined();
        const book = passage(card.cite!);
        let from = 0;
        for (const part of plain(quote).split(/\s*\.\.\.\s*/).filter(Boolean)) {
          const at = book.indexOf(part, from);
          expect(at, `${where}: "${part}"`).toBeGreaterThanOrEqual(0);
          from = at + part.length;
        }
        // It ends where a sentence of the book ends, or says that it does not. Or the book itself closes its speaker's words
        // there, before it names him: "‘Not far,’ said Athanasius".
        const closed = plain(quote).endsWith(",") && [`${plain(quote)}'`, `${plain(quote)}"`].some((end) => book.includes(end));
        expect(closed || /[.?!]$|\.\.\.$/.test(plain(quote)), `${where}: its end`).toBe(true);
      }
  });

  it("has under each quotation the line the server would write, and no line where nothing is quoted", () => {
    for (const { where, card } of cards) {
      expect(Boolean(card.cite), where).toBe(quoted(card).length > 0);
      expect(card.shown, where).toEqual(card.cite ? shownCite(card.cite) : undefined);
    }
    const screen = fs.readFileSync("components/today/SaintStory.tsx", "utf8");
    expect(screen).toMatch(/\{card\.shown \? \(\s*<p className="story-cite">\s*<SourceLine cite=\{card\.shown\} \/>/);
  });

  it("is read in the minutes it says, 180 words to one, and no card is longer than a glance", () => {
    const count = (s: string) => s.split(/\s+/).filter((w) => w && w !== "...").length;
    for (const slug of slugs) {
      const story = told(slug);
      for (const [i, c] of story.cards.entries()) expect(count(c.text), `${slug}, card ${i + 1}`).toBeLessThanOrEqual(45);
      expect(story.minutes, slug).toBe(Math.max(1, Math.round(story.cards.reduce((n, c) => n + count(c.text), 0) / 180)));
    }
  });

  it("takes the words of Saint Additions as they stand, once they are checked (`node scripts/stories.mjs` puts them in)", () => {
    for (const slug of slugs) {
      const theirs = json(`docs/plans/update-notes/saints/story/${slug}.json`) as SaintStory;
      const ours = told(slug);
      expect({ slug: ours.slug, minutes: ours.minutes, waits: ours.waits, doors: ours.doors }, slug).toEqual({ slug, minutes: theirs.minutes, waits: theirs.waits, doors: theirs.doors });
      // `shown` is written from `cite`, and whose the last words are from the card: here alone.
      const bare = (c: StoryCard) => Object.fromEntries(Object.entries(c).filter(([k]) => k !== "shown" && k !== "by"));
      expect(ours.cards.map(bare), slug).toEqual(theirs.cards.map(bare));
      const last = ours.cards[ours.cards.length - 1];
      expect(last.by, slug).toBe(theirs.cards[theirs.cards.length - 1].by ?? last.by);
      if (last.cite) expect(last.by, `${slug}: whose the last words are`).toBeTruthy();
    }
  });

  it("says of each, before it is opened, what the story itself says: the minutes, the first sentence and the words it leaves", () => {
    const heads = json("lib/today/stories/heads.json");
    expect(Object.keys(heads)).toEqual([...slugs].sort());
    for (const slug of slugs) expect(heads[slug], slug).toEqual({ day: dayOf(told(slug)), minutes: told(slug).minutes, hook: hookOf(told(slug)), kept: keptOf(told(slug)), ...(fromOf(told(slug)) ? { from: fromOf(told(slug)) } : {}), ...(told(slug).waits ? { waits: true } : {}) });
  });

  it("waits where a book it quotes, or the icon it opens out of, waits for a priest's word: a reader's Today has no door to it, and his own test build has", async () => {
    for (const slug of slugs) {
      const waits = quotesWaiting(told(slug)) || iconWaits(slug);
      expect(Boolean(told(slug).waits), slug).toBe(waits);
      expect(storyOf(slug) === null, slug).toBe(waits);
      // A tap opens it out of his icon, so without one the tap would do nothing.
      if (!waits) expect(SAINTS.find((s) => s.slug === slug)?.iconUrl ?? Object.values(DAY_ICONS).find((day) => day.story === slug)?.src, slug).toBeTruthy();
    }
    const [key] = WAITING_WORKS;
    if (key) {
      const [saint, work] = key.split("/");
      const { doors } = told("anthony-the-great");
      const quoting: StoryCard = { text: "“Amen.”", cite: { kind: "work", saint, work, section: 1, paragraph: 0 } };
      expect(quotesWaiting({ cards: [quoting], doors })).toBe(true);
      expect(quotesWaiting({ cards: [{ text: "Amen." }], doors: { ...doors, new: { label: "Read", href: `/saints/${key}#p-1-0` } } })).toBe(true);
      expect(quotesWaiting({ cards: [{ text: "Amen." }], doors })).toBe(false);
    }
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_TEST_BUILD", "1");
    const his = await import("@/lib/today/stories");
    for (const slug of slugs) expect(his.storyOf(slug), slug).not.toBeNull();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("opens on Today on the day its first card names, by the reader's own calendar, and on no other day he is kept", () => {
    expect(dayOf({ cards: [{ text: "He asked.", day: "May 2" }] })).toBe("05-02");
    expect(dayOf({ cards: [{ text: "He asked." }] })).toBeNull();
    let others = 0;
    for (const style of ["new", "old"] as const) {
      const offered: Record<string, string[]> = {};
      for (const ymd of daysFrom("2027-01-01", 365)) {
        const saint = firstSaint(churchDayOf(new Date(`${ymd}T12:00:00Z`), style, "slavic"), style, paschaReckoningFor("slavic", style));
        const slug = saint?.story;
        if (!slug || !slugs.includes(slug)) continue;
        if (storyOn(slug, saint.on)) (offered[slug] ??= []).push(`${ymd} ${saint.on}`);
        else if (storyOf(slug)) others += 1;
      }
      // January 17 on the new calendar, and January 30 by the clock on the wall for who keeps the old one.
      expect(offered["anthony-the-great"]).toEqual([style === "new" ? "2027-01-17 01-17" : "2027-01-30 01-17"]);
      for (const slug of slugs) expect((offered[slug] ?? []).map((d) => d.slice(11)), `${slug}, ${style}`).toEqual(storyOf(slug) ? [dayOf(told(slug))] : []);
    }
    // The Forerunner has five more days, and St. Seraphim one: there his title stands under his name, and a tap opens his page.
    expect(others).toBeGreaterThan(0);
    // His own page has no such rule.
    expect(fs.readFileSync("components/saints/SaintStoryRow.tsx", "utf8")).toContain("const story = storyOf(slug);");
  });

  it("can be told on a day whose saints have no page of their own, by a name of its own", () => {
    for (const style of ["new", "old"] as const) {
      const synaxis = daysFrom("2027-01-20", 40).map((ymd) => firstSaint(churchDayOf(new Date(`${ymd}T12:00:00Z`), style, "slavic"), style, paschaReckoningFor("slavic", style))).find((row) => row?.name === "Synaxis of the Three Holy Hierarchs");
      expect(synaxis).toMatchObject({ saint: null, on: "01-30", story: "three-holy-hierarchs", icon: "/icons/prayer/three-hierarchs.v2.jpg" });
    }
    // A name no saint has: his page would open it on a day that is not his.
    for (const { story } of Object.values(DAY_ICONS)) if (story) expect(SAINTS.some((s) => s.slug === story), story).toBe(false);
    // Today and the streak's sheet ask the row, never the saint.
    for (const file of ["components/today/FirstScreen.tsx", "components/streak/StreakSheet.tsx"]) expect(fs.readFileSync(file, "utf8"), file).toMatch(/storyOn\((?:saint|his\?)\.story, (?:saint|his\?)\.on\)/);
  });

  it("leaves its last words under the name where a glance takes them in, else its first sentence still", () => {
    const of = (...texts: string[]) => ({ cards: texts.map((text) => ({ text })) });
    expect(keptOf(of("He asked. Then?", "He said “Be still” and then “Go in peace.”"))).toBe("“Go in peace.”");
    const long = `“${"word ".repeat(20).trim()}.”`;
    expect(lastWordsOf(of("He asked. Then?", long))).toBe(long);
    expect(keptOf(of("He asked. Then?", long))).toBe("He asked.");
    // One card, of a saint of whom little is known.
    expect(lastWordsOf(of("She gave all she had. The Church keeps her day."))).toBeNull();
    expect(keptOf(of("She gave all she had. The Church keeps her day."))).toBe("She gave all she had.");
    // A verse under his name alone would be heard as his own words, so its place stands after it; his own need none.
    const said = (by: string | undefined, words = "He said “Go in peace.”") => ({ cards: [{ title: "St. Anthony the Great", text: "He asked." }, { text: words, ...(by ? { by } : {}) }] });
    expect(fromOf(said("Luke 7:50"))).toBe("Luke 7:50");
    expect(fromOf(said("St. Anthony the Great"))).toBeNull();
    expect(fromOf(said(undefined))).toBeNull();
    // The first sentence stands there still: it is nobody's quotation.
    expect(fromOf(said("Luke 7:50", long))).toBeNull();
    // The one card is the end as well: its door and the next step stand on it.
    expect(fs.readFileSync("components/today/SaintStory.tsx", "utf8")).toContain('const kind = at === last ? "end" : at === 0 ? "cover" : alone ? "alone" : "told";');
  });

  it("is fetched when it is wanted and then is there: no page carries the stories", async () => {
    const index = fs.readFileSync("lib/today/stories/index.ts", "utf8");
    expect(index).not.toMatch(/from "\.\/told/);
    expect(index).toContain("import(`./told/${slug}.json`)");
    const part = storyPart("anthony-the-great");
    expect(part.here).toBeNull();
    warmStory("anthony-the-great");
    await vi.waitFor(() => expect(part.here).not.toBeNull());
    expect(part.here!.cards).toHaveLength(told("anthony-the-great").cards.length);
    expect(storyPart("anthony-the-great")).toBe(part);
    // The story is asked for by the tap as well, and a story that does not come closes again (lib/errors/useTapPart.ts).
    expect(fs.readFileSync("components/today/SaintStory.tsx", "utf8")).toContain("useTapPart(storyPart(slug), true, opened.onClose)");
  });

  it("is found on his own page too, on any day, and a saint with no story has no row for one", () => {
    const page = fs.readFileSync("app/(app)/saints/[slug]/page.tsx", "utf8");
    expect(page).toMatch(/<SaintStoryRow slug=\{saint\.slug\} iconUrl=\{saint\.iconUrl\} \/>\s*<SaintDoors/);
    const row = fs.readFileSync("components/saints/SaintStoryRow.tsx", "utf8");
    expect(row).toContain("if (!story || !picture) return null;");
    // Fetched with the tap: no saint's page is the heavier for it, and one that does not come leaves the page as it is.
    expect(row).toContain('const SaintStory = openedByTap(() => import("@/components/today/SaintStory").then((m) => exported(m, "SaintStory")));');
    expect(storyOf("anthony-the-great")).not.toBeNull();
    expect(storyOf("polycarp")).toBeNull();
  });

  it("goes on at a tap on the very words that say to tap, and never twice at the buttons a keyboard has", () => {
    const screen = fs.readFileSync("components/today/SaintStory.tsx", "utf8");
    const foot = screen.slice(screen.indexOf('className="story-foot"') - 40);
    expect(foot).toMatch(/^[^>]*<div role="presentation" className="story-foot" onClick=\{kind === "end" \? undefined : tap\}>\s*\{kind === "cover" \? <p className="story-quiet">\{t\("todayNew\.tap"\)\}<\/p> : null\}/);
    expect(screen).toMatch(/const tap = \(e: MouseEvent<HTMLElement>\) => \{\s*const on = e\.target as Element;\s*if \(on\.closest\("button"\)\) return;/);
  });

  it("names who made the picture on the card where it stands large, where its licence asks that, and opens the page that names them all", () => {
    const screen = fs.readFileSync("components/today/SaintStory.tsx", "utf8");
    // Of the file that is drawn, not of the one that was asked for: with no connection another may stand there.
    expect(screen).toContain("const credit = at === 0 ? saintPictureCredit(file?.src) : null;");
    expect(screen).toMatch(/\{credit \? \(\s*<p className="story-made">\s*<Link href="\/credits"[^>]*>\s*<span>\{creditLine\(credit, t\)\}<\/span>/);
    // A whole fingertip of its own, under the words that say to tap and never over them.
    expect(fs.readFileSync("components/today/story.css", "utf8")).toMatch(/\.story-made > a \{[^}]*min-height: 44px;/);
    // January 24 has such a picture.
    const hers = saintPictureCredit(SAINTS.find((s) => s.slug === "xenia-of-rome")?.iconUrl)!;
    expect(creditLine(hers, (key, words) => `${key} ${words?.name}`)).toBe("credits.by \u2068BLAGO Fund\u2069, CC BY 4.0");
    expect(storyOf("xenia-of-rome")?.day).toBe("01-24");
  });

  it("opens every card at its head, however far the one before was rolled, and its edge says where more of a card waits", () => {
    const screen = fs.readFileSync("components/today/SaintStory.tsx", "utf8");
    const rolled = screen.slice(screen.indexOf("const el = stage.current;"), screen.indexOf("const el = icon.current;"));
    // Before the icon is measured, so it grows from where it is seen; and again for each card.
    expect(rolled).toMatch(/el\.scrollTop = 0;[\s\S]*\}, \[at\]\);/);
    expect(rolled).toContain('el.toggleAttribute("data-above", el.scrollTop > ROLLS)');
    expect(rolled).toContain('el.toggleAttribute("data-below", el.scrollHeight - el.clientHeight - el.scrollTop > ROLLS)');
    expect(screen).toContain('<div ref={stage} role="presentation" className="story-stage"');
    // Only a card that rolls wears the fade, and an older phone's browser knows it by its first name.
    const css = fs.readFileSync("components/today/story.css", "utf8");
    expect(css).toMatch(/\.story-stage:is\(\[data-above\], \[data-below\]\) \{[^}]*-webkit-mask-image: var\(--more\);\s*mask-image: var\(--more\);/);
    expect(css.match(/mask-image/g)).toHaveLength(2);
    // On its side the words stand in the middle, and a long card still begins at its head: centred by the stage, its first line could not be reached.
    expect(css).not.toContain("align-self: center");
  });

  it("opens again at the card that was left to read the book, and at the first one after that", () => {
    const screen = fs.readFileSync("components/today/SaintStory.tsx", "utf8");
    expect(screen).toMatch(/closest\("a"\)\) \{\s*left = \{ slug: story\.slug, at \};\s*onClose\(\);/);
    expect(screen).toContain("useState(() => (left?.slug === story.slug ? Math.min(left.at, story.cards.length - 1) : 0))");
    expect(screen).toMatch(/useEffect\(\(\) => \{[\s\S]{0,120}left = null;/);
  });
});
