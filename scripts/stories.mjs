// Puts the saints' stories into the app, as Saint Additions wrote them (docs/plans/update-notes/saints/story/):
//
//   node scripts/stories.mjs [<slug> ...]      one saint, or every story in that folder
//
// It writes lib/today/stories/told/<slug>.json, the story with the line under each quotation, and lib/today/stories/heads.json,
// what Today says of each before it is opened. Nothing else is touched by hand: a new story is one file in that folder and this
// command. Run its own check first (check.mjs there). lib/today/__tests__/story.test.ts fails where the two are not in step.

import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
process.chdir(ROOT);
await import("./lib/register-alias.mjs");
const { shownCite } = await import("@/lib/citations/shown");
const { getBook } = await import("@/lib/bible/books");
const { dayOf, fromOf, hookOf, keptOf, quotesWaiting } = await import("@/lib/today/stories/words");
const { iconWaits } = await import("@/lib/saints/iconRights");

const FROM = "docs/plans/update-notes/saints/story";
const TOLD = "lib/today/stories/told";
const HEADS = "lib/today/stories/heads.json";
const json = (path) => JSON.parse(readFileSync(path, "utf8"));
const line = (value) => JSON.stringify(value).replace(/^\{/, "{ ").replace(/\}$/, " }").replace(/":/g, '": ').replace(/,"/g, ', "').replace(/\{"/g, '{ "').replace(/([^\s{])\}/g, "$1 }");

/** Whose words the last card leaves: what the card says (a hymn), a verse's place, or the saint's own name. */
const whose = (card, name) => card.by ?? (card.shown?.kind === "scripture" ? `${getBook(card.shown.book).name} ${card.shown.reference}` : name);

const asked = process.argv.slice(2);
const slugs = asked.length ? asked : readdirSync(FROM).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5));
for (const slug of slugs) {
  const story = json(`${FROM}/${slug}.json`);
  if (story.slug !== slug) throw new Error(`${slug}: the file says "${story.slug}"`);
  // A book that waits for a priest's word is neither quoted nor opened to a reader before it, and a story opens out of its
  // saint's icon: where that waits for somebody who knows icons, the story waits with it.
  const waiting = quotesWaiting(story) || iconWaits(slug);
  if (waiting !== Boolean(story.waits)) throw new Error(`${slug}: ${waiting ? 'its icon, or a book it leans on, waits for a priest: "waits": true belongs in its file' : 'nothing it leans on waits any more: take "waits" out of its file'}`);
  for (const reader of ["orthodox", "learning", "new"]) if (!story.doors?.[reader]?.label || !story.doors[reader].href) throw new Error(`${slug}: no door for "${reader}" after the last card`);
  // Today tells it on that day alone: he may be kept on others too.
  if (!dayOf(story)) throw new Error(`${slug}: the first card names no day ("day": "January 17")`);
  // It stands alone under his name on Today, in two lines on a small phone.
  if (hookOf(story).length > 70) throw new Error(`${slug}: the first sentence has ${hookOf(story).length} letters, and at most 70 stand under the name: "${hookOf(story)}"`);
  const last = story.cards.length - 1;
  const cards = story.cards.map((card, i) => {
    const shown = card.cite ? shownCite(card.cite) : null;
    if (card.cite && !shown) throw new Error(`${slug}, card ${i + 1}: its place is not in the app`);
    const told = { ...card, ...(shown ? { shown } : {}) };
    return i === last ? { ...told, by: whose(told, story.cards[0].title) } : told;
  });
  const fields = (card) => Object.entries(card).map(([k, v]) => `      "${k}": ${typeof v === "string" ? JSON.stringify(v) : line(v)}`).join(",\n");
  const doors = Object.entries(story.doors).map(([k, v]) => `    "${k}": ${line(v)}`).join(",\n");
  const text = `{\n  "slug": "${slug}",\n  "minutes": ${story.minutes},\n${story.waits ? '  "waits": true,\n' : ""}  "cards": [\n${cards.map((c) => `    {\n${fields(c)}\n    }`).join(",\n")}\n  ],\n  "doors": {\n${doors}\n  }\n}\n`;
  if (JSON.stringify(JSON.parse(text)) !== JSON.stringify({ slug, minutes: story.minutes, ...(story.waits ? { waits: true } : {}), cards, doors: story.doors })) throw new Error(`${slug}: not written as it is`);
  writeFileSync(`${TOLD}/${slug}.json`, text);
  console.log(`${slug}: ${cards.length} cards, ${story.minutes} min`);
}

const told = existsSync(TOLD) ? readdirSync(TOLD).filter((f) => f.endsWith(".json")).sort() : [];
const heads = told.map((f) => [f.slice(0, -5), json(`${TOLD}/${f}`)]).map(([slug, story]) => `  "${slug}": ${line({ day: dayOf(story), minutes: story.minutes, hook: hookOf(story), kept: keptOf(story), ...(fromOf(story) ? { from: fromOf(story) } : {}), ...(story.waits ? { waits: true } : {}) })}`);
writeFileSync(HEADS, `{\n${heads.join(",\n")}\n}\n`);
console.log(`${told.length} in lib/today/stories/heads.json`);
