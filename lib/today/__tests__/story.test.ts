// A saint's story, held to the books it quotes (N33). What a reader would notice if this broke: words in quotation marks that
// the Father never wrote so, a line under them that opens another place, or a card too long to read at a glance.
//
// The words are Saint Additions' (docs/plans/update-notes/saints/story/), which has a check of its own for its papers. This one
// holds what the app shows.

import fs from "node:fs";

import { describe, expect, it } from "vitest";

import type { Cite } from "@/lib/citations/cite";
import { shownCite } from "@/lib/citations/shown";
import { storyOf, type StoryCard } from "@/lib/today/stories";

const json = (file: string) => JSON.parse(fs.readFileSync(file, "utf8"));
const slugs = fs.readdirSync("lib/today/stories").filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""));
const cards = slugs.flatMap((slug) => storyOf(slug)!.cards.map((card, i) => ({ where: `${slug}, card ${i + 1}`, card })));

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
        // It ends where a sentence of the book ends, or says that it does not.
        expect(/[.?!]$|\.\.\.$/.test(plain(quote)), `${where}: its end`).toBe(true);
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
      const story = storyOf(slug)!;
      for (const [i, c] of story.cards.entries()) expect(count(c.text), `${slug}, card ${i + 1}`).toBeLessThanOrEqual(45);
      expect(story.minutes, slug).toBe(Math.max(1, Math.round(story.cards.reduce((n, c) => n + count(c.text), 0) / 180)));
    }
  });

  it("takes the words of Saint Additions as they stand, once they are checked", () => {
    for (const slug of slugs) {
      const { cards: theirs, minutes } = json(`docs/plans/update-notes/saints/story/${slug}.json`) as { cards: StoryCard[]; minutes: number };
      const ours = storyOf(slug)!;
      expect(ours.minutes, slug).toBe(minutes);
      // `shown` is written from `cite`, here alone.
      expect(ours.cards.map((c) => Object.fromEntries(Object.entries(c).filter(([k]) => k !== "shown"))), slug).toEqual(theirs);
    }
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

  it("opens again at the card that was left to read the book, and at the first one after that", () => {
    const screen = fs.readFileSync("components/today/SaintStory.tsx", "utf8");
    expect(screen).toMatch(/closest\("a"\)\) \{\s*left = \{ slug: story\.slug, at \};\s*onClose\(\);/);
    expect(screen).toContain("useState(() => (left?.slug === story.slug ? Math.min(left.at, story.cards.length - 1) : 0))");
    expect(screen).toMatch(/useEffect\(\(\) => \{[\s\S]{0,120}left = null;/);
  });
});
