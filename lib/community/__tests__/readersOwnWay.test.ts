// What a reader wrote runs its own way, whatever the app's language.
//
// In Arabic the sheet "Discussed in Community" at a chapter's end wrote an English question from the right: its mark stood
// before its first word ("?Does anyone keep the sixth hour", the Overseer, 2027-01-02). The title over it was right, so an
// eye passed it. `dir="auto"` lets the browser read the words and choose, as the feed has it. This asks it of every place
// that prints a reader's title, words or quotation, so a new one cannot forget.
//
// Not the moderators' own pages nor the admin's, which are English.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = process.cwd();

function sources(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      if (!/\/(admin|moderation|__tests__)$/.test(rel)) sources(rel, out);
    } else if (entry.name.endsWith(".tsx")) out.push(rel);
  }
  return out;
}

/** A tag that prints a reader's words as its own text: `<p dir="auto" …>{p.body}</p>`. */
const PRINTS = /<([a-z][a-z0-9]*)\b((?:[^<>{}]|\{[^{}]*\}|=>)*)>\s*\{\s*(?:\w+)\.(?:title|body|quote_text)\b[^{}]*\}/g;

/** The files that hold a reader's post or note: the feed's own shapes name them. */
const HOLDS = /\bCommunityPost\b|\bfetchCommunityPosts\b|\bauthor_name\b/;

const places = ["components", "app"].flatMap((dir) => sources(dir)).flatMap((file) => {
  const src = fs.readFileSync(path.join(ROOT, file), "utf8");
  return HOLDS.test(src) ? [...src.matchAll(PRINTS)].map((m) => ({ file, tag: m[1], attributes: m[2], whole: m[0].replace(/\s+/g, " ") })) : [];
});

describe("what a reader wrote", () => {
  it("is found where the app prints it", () => {
    const files = new Set(places.map((p) => p.file));
    for (const file of ["components/bible/ChapterDiscussions.tsx", "components/campaigns/CampaignNotes.tsx", "components/reading/DayThread.tsx"]) expect(files).toContain(file);
  });

  it("chooses its own side in each of them", () => {
    const fixed = places.filter((p) => p.tag !== "bdi" && !/\bdir="auto"/.test(p.attributes));
    expect(fixed.map((p) => `${p.file}: ${p.whole}`)).toEqual([]);
  });

  it("has its writer's name apart from the words beside it, at a chapter's end", () => {
    const src = fs.readFileSync(path.join(ROOT, "components/bible/ChapterDiscussions.tsx"), "utf8");
    expect(src).toContain("<bdi {...READERS_WORDS}>{p.author_name}</bdi> · {relativeTime(p.created_at, locale)}");
    expect(src).not.toMatch(/\btimeAgo\b/);
  });
});
