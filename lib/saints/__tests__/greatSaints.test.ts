// Ten great saints the library lacked, at his yes of 2026-12-18 (docs/plans/saints/README.md): a reader who looks for
// St. Demetrius or St. Panteleimon finds the feast on the Church's day, the calendar's line that opens the page, and an
// icon whose rights are recorded (one that still waits is named in everySaintAPicture.test.ts).

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import calendar from "@/data/calendar/daily-saints.json";
import { saintCardOf } from "@/lib/email/saintCard";
import { frontFace } from "@/lib/marketing/frontDays";
import { iconRightsFor } from "@/lib/saints/iconRights";
import { SAINTS } from "@/lib/saints/saints";

const TEN: Record<string, { feasts: string[]; opens: [day: string, line: string][] }> = {
  "demetrius-of-thessalonica": { feasts: ["October 26"], opens: [["10-26", "Great-martyr Demetrius the Myrrh-Streaming"]] },
  "panteleimon-the-healer": { feasts: ["July 27"], opens: [["07-27", "Great-martyr and Healer Panteleimon"]] },
  "john-climacus": { feasts: ["March 30", "Fourth Sunday of Great Lent"], opens: [["03-30", "St. John of the Ladder (Climacus)"]] },
  "macrina-the-younger": { feasts: ["July 19"], opens: [["07-19", "St. Macrina the Younger"]] },
  "joachim-and-anna": {
    feasts: ["September 9", "July 25"],
    opens: [
      ["09-09", "Synaxis of the Righteous Ancestors of God, Joachim and Anna"],
      ["07-25", "Dormition of Righteous Anna, Mother of the Theotokos"],
    ],
  },
  "olga-of-kiev": { feasts: ["July 11"], opens: [["07-11", "Equal-to-Apostles Olga, Princess of Kiev"]] },
  "vladimir-of-kiev": { feasts: ["July 15"], opens: [["07-15", "Equal-to-Apostles Vladimir, Great Prince of Kiev"]] },
  "andrew-of-crete": { feasts: ["July 4"], opens: [["07-04", "St. Andrew, Archbishop of Crete"]] },
  "charalampus-of-magnesia": { feasts: ["February 10"], opens: [["02-10", "Hieromartyr Charalampus"]] },
  "blaise-of-sebaste": { feasts: ["February 11"], opens: [["02-11", "Hieromartyr Blaise of Sebaste"]] },
};

const saint = (slug: string) => SAINTS.find((s) => s.slug === slug)!;
const lines = calendar as Record<string, { name: string; slug?: string }[]>;

describe.each(Object.entries(TEN))("%s", (slug, { feasts, opens }) => {
  it("is kept on the Church's day, and the day's line in the calendar opens the page", () => {
    expect(saint(slug)?.feastDays).toEqual(feasts);
    for (const [day, line] of opens) expect(lines[day].find((l) => l.name === line)?.slug, `${day} ${line}`).toBe(slug);
  });

  it("names where the entry is read, and shows no icon but one whose rights are recorded", () => {
    expect(saint(slug).entrySource).toBeTruthy();
    const icon = saint(slug).iconUrl;
    if (!icon) return;
    expect(iconRightsFor(icon)?.status).toBe("verified");
    expect(fs.existsSync(path.join(process.cwd(), "public", icon))).toBe(true);
  });

  // The front page and the Sunday letter take the day's saint by themselves, and a work held in Greece or Italy never goes
  // into either (lib/marketing/heritagePictures.ts). Three of the nine icons are on Mount Athos.
  it("shows his icon on the front page and in the Sunday letter, unless it is held in Greece or Italy", () => {
    const icon = saint(slug).iconUrl;
    if (!icon) return;
    const { work } = iconRightsFor(icon)!;
    const held = /Mount Athos|Greece|Athens|Italy|Venice|Rome/.test(work);
    expect(frontFace(saint(slug)) === null, `the front page: ${work}`).toBe(held);
    expect(saintCardOf(slug).picture === null, `the Sunday letter: ${work}`).toBe(held);
  });
});
