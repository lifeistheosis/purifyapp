// The bell's small list of releases is entries.json's own versions, days and names, in its order (2.1).
import { describe, expect, it } from "vitest";

import { ENTRIES } from "@/lib/whatsNew/entries";
import { RELEASE_INDEX } from "@/lib/whatsNew/releaseIndex";

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const iso = (s: string) => {
  const m = /^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/.exec(s.trim());
  return m ? `${m[3]}-${String(MONTHS.indexOf(m[1].toLowerCase()) + 1).padStart(2, "0")}-${m[2].padStart(2, "0")}` : null;
};

describe("the release index", () => {
  it("is entries.json's versions, days and names, in step", () => {
    const want = ENTRIES.filter((e) => iso(e.date)).map((e) => ({ version: e.version, date: iso(e.date), title: e.kind }));
    expect(RELEASE_INDEX).toEqual(want);
  });
});
