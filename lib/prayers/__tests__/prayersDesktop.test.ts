// Prayers on a computer (2.0). His word, 2026-11-29: "update this page on desktop to match
// mobiles design but also have a optimized wed/windows design", and his pick "Each thing
// once" (his rule of 2026-11-22: a thing that stands twice keeps its fuller place and
// leaves the other). components/prayers/PrayersDesktop.tsx draws the phone's own parts.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { prayerBook } from "@/lib/prayers/book";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const code = (p: string) =>
  read(p)
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");

const desktop = code("components/prayers/PrayersDesktop.tsx");
const page = code("app/(app)/prayers/page.tsx");

describe("the computer's Prayers", () => {
  it("is the phone's parts: the Pantocrator's head, the rule, Pray now, the heart, the tiles and the book", () => {
    expect(page).toContain("<PrayersDesktop chantCovers={chantCovers} />");
    for (const part of ["<PrayersHero />", "<RuleToday hourPart={hourPart} />", '<PrayNow variant="mobile"', "<ChantsDoor", "<PictureTile", "<PrayerBookContents"]) {
      expect(desktop, part).toContain(part);
    }
    // The pills, the day card and the graphite practices of the page it replaced are gone.
    for (const gone of ["QUICK", "PrayersDayCard", "PrayerBookIndex", "ICON_TILE", "Eyebrow"]) {
      expect(page + desktop, gone).not.toContain(gone);
    }
  });

  it("says each thing once: no All prayers row, and Your rule's tile leaves for the rule itself", () => {
    expect(desktop).not.toContain("PrayerPieces");
    expect(desktop.match(/<PictureTile/g)).toHaveLength(3);
    for (const href of ["/prayers/hours", "/prayers/learning"]) {
      expect(desktop, href).toContain(`href="${href}"`);
    }
    // The akathists' tile opens the one akathist itself while there is one (2.1, lib/prayers/akathists.ts).
    expect(desktop).toContain("href={AKATHISTS_HREF}");
    // The names a reader carries stand under the rule, the one door to it.
    expect(desktop.match(/href="\/prayers\/personal"/g)).toHaveLength(1);
    expect(desktop).toContain('<NamesYouCarry none={<T k="prayers.mine.youHint" />} />');
  });

  it("leaves to the heart the Jesus Prayer, and to the tiles the Hours and the Akathists", () => {
    expect(desktop).toContain('<PrayNow variant="mobile" leaveOut={["jesus-prayer"]} />');
    expect(desktop).toContain('const ABOVE_THE_BOOK = ["hours", "akathists", "jesus-prayer"] as const;');
    expect(desktop).toContain("<PrayerBookContents hourNow={hourNow} leaveOut={ABOVE_THE_BOOK} />");
    // The names it leaves out are the book's own: each takes a line out of it.
    const keys = prayerBook().flatMap((c) => c.lines.map((l) => (l.kind === "prayer" ? l.rule.id : l.kind)));
    for (const key of ["hours", "akathists", "jesus-prayer"]) expect(keys, key).toContain(key);
  });

  it("is held to it by the book and Pray now themselves, and the phone leaves out the same", () => {
    const book = code("components/prayers/PrayerBookContents.tsx");
    expect(book).toContain('!leaveOut.includes(line.kind === "prayer" ? line.rule.id : line.kind)');
    expect(book).toContain("prayerBook().map((chapter) => ({ ...chapter, lines: chapter.lines.filter(keep) }))");
    const now = code("components/prayers/PrayNow.tsx");
    expect(now).toContain("exclude: new Set([...cards.map((c) => c.id), ...leaveOut]),");
    expect(now).toContain("const last = hourOnly ? undefined : recents.find((r) => !leaveOut.includes(r.id));");
    // The phone's page makes the same cut, at his yes to its drawing (2026-12-05, docs/plans/v2.0/prayers-phone/).
    const phone = code("components/mobile/PrayersMobile.tsx");
    expect(phone).toContain('const ABOVE_THE_BOOK = ["hours", "akathists", "jesus-prayer"] as const;');
    expect(phone).toContain("<PrayerBookContents hourNow={hourNow} leaveOut={ABOVE_THE_BOOK} />");
    // The hour's one prayer on a phone from 2.1 (round 12, 5).
    expect(phone).toContain('<PrayNow variant="mobile" hourOnly leaveOut={["jesus-prayer"]} />');
  });

  it("keeps its search field beside the book, as a computer's bar has no magnifier", () => {
    expect(desktop).toContain('<SearchDoor place="prayers" placeholderKey="search.open" />');
    expect(desktop).toContain("lg:sticky lg:top-24");
  });
});
