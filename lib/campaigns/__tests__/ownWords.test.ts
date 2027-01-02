import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

/**
 * A reader's own words on a request for prayers run as they were written
 * (build 90 note 4; the arbiter's yes of 2026-11-10 to folding the campaigns'
 * screens in).
 *
 * The name it is for, its words, an update and a comment are typed by a
 * reader, in whatever language they pray in. In an English app, Arabic set
 * left to right has its full stop at the wrong end and reads from the wrong
 * side. So each place that draws those words says dir="auto", and the
 * browser takes the direction from the words themselves, as Community's
 * posts do. The fields they are typed into are held by
 * lib/i18n/__tests__/typedWords.test.ts.
 *
 * What would go wrong if this broke: a campaign written in Arabic or Urdu,
 * shown to a reader whose app is in English, with its punctuation on the
 * wrong side and its lines starting at the wrong edge.
 */
const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("a reader's own words on a campaign take their own direction", () => {
  it("who it is for and its words on its page, and the name in the prayer", () => {
    expect(read("components/community/pray/PrayerFace.tsx")).toMatch(/<h1 id="pray-name" dir="auto" [^>]*>\s*\{name\}\s*<\/h1>/);
    const page = read("components/community/pray/PrayerPage.tsx");
    expect(page).toMatch(/<p dir="auto" [^>]*>\s*\{campaign\.details\}\s*<\/p>/);
    expect(page.match(/\{campaign\.details\}/g)).toHaveLength(1);
    expect(page).toMatch(/<p dir="auto" [^>]*>\s*\{name\}\s*<\/p>/);
  });

  it("an update and a comment", () => {
    const notes = read("components/campaigns/CampaignNotes.tsx");
    expect(notes.match(/<p dir="auto" [^>]*>\{note\.body\}<\/p>/g)).toHaveLength(2);
    // And not one drawn without it.
    expect(notes.match(/\{note\.body\}/g)).toHaveLength(2);
  });

  it("who it is for wherever it stands as a row: on the board, a profile and a post, which all draw the one row (the card went with 2.1)", () => {
    const row = read("components/community/pray/PersonRow.tsx");
    expect(row).toMatch(/<span dir="auto" [^>]*>\s*\{calledFor\(person\.name, person\.title, t\)\}\s*<\/span>/);
    expect(row.match(/calledFor\(/g)).toHaveLength(1);
    for (const file of ["components/campaigns/ProfileCampaigns.tsx", "components/community/PostCampaignCard.tsx", "components/community/PostCampaignPick.tsx"]) {
      expect(read(file), file).toMatch(/<Person(?:Row|Inside)\b/);
      expect(read(file), file).not.toMatch(/\.(?:title|subject_name)\}/);
    }
  });

  it("and in the moderators' queue, where it is read first", () => {
    const queue = read("components/campaigns/CampaignModeration.tsx");
    expect(queue.match(/<p dir="auto" className="break-words font-semibold">\{c\.title\}<\/p>/g)).toHaveLength(2);
    expect(queue).toContain('<p dir="auto" className="break-words font-semibold">{p.campaign.title}</p>');
    expect(queue).not.toMatch(/<p className="[^"]*">\{c\.(?:title|details)\}<\/p>/);
  });
});
