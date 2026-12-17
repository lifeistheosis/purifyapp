import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { CHURCH_SETTING_OPEN, CHURCHES, churchById, PASCHA_FOLLOWED } from "@/lib/calendar/churches";

/**
 * The Churches a reader can choose (lib/calendar/churches.ts; docs/plans/jurisdictions.md, step 2), and the rule that
 * keeps the choice from readers until every one has passed its check (his word, 2026-12-17: "All at once").
 */
describe("the Churches a reader can choose", () => {
  it("are the 24 of the plan, each once, in the order of the alphabet by its own name", () => {
    expect(CHURCHES).toHaveLength(24);
    expect(new Set(CHURCHES.map((c) => c.id)).size).toBe(24);
    const names = CHURCHES.map((c) => c.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "en")));
  });

  it("stand each on its own proof, or on a sister's that keeps the same order and calendar and has its own", () => {
    for (const c of CHURCHES) {
      if (!c.proof || c.proof === "own") continue;
      const kin = churchById(c.proof.kin);
      expect(kin?.proof, `${c.id} on ${c.proof.kin}`).toBe("own");
      expect(kin?.order, c.id).toBe(c.order);
      expect(kin?.calendar, c.id).toBe(c.calendar);
    }
  });

  it("open to readers only once every Church has its proof and the app follows its Pascha", () => {
    const waiting = CHURCHES.filter((c) => !c.proof || !PASCHA_FOLLOWED[c.pascha]).map((c) => c.id);
    if (CHURCH_SETTING_OPEN) expect(waiting).toEqual([]);
    else expect(waiting.length).toBeGreaterThan(0);
  });

  it("have every proof in, and wait only for Finland's Pascha to reach the feasts and fasts", () => {
    expect(CHURCHES.filter((c) => !c.proof).map((c) => c.id)).toEqual([]);
    expect(CHURCHES.filter((c) => !PASCHA_FOLLOWED[c.pascha]).map((c) => c.id)).toEqual(PASCHA_FOLLOWED.western ? [] : ["finland"]);
  });
});

describe("the Churches in every language", () => {
  const dir = path.join(process.cwd(), "lib/i18n/messages");
  const catalogs = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
  const keys = [
    "settings.church",
    "settings.churchHint",
    "settings.churchNone",
    "settings.churchNewCalendar",
    "settings.churchOldCalendar",
    "settings.churchWesternPascha",
    "settings.churchWinterDiffers",
    ...CHURCHES.map((c) => `church.${c.id}`),
  ];

  it("names each Church, and says each line of the picker, in every language the app speaks", () => {
    for (const file of catalogs) {
      const catalog = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")) as Record<string, string>;
      const missing = keys.filter((k) => !catalog[k]?.trim());
      expect(missing, file).toEqual([]);
      // Ukraine's two Churches, and every other pair, told apart in each language.
      const names = CHURCHES.map((c) => catalog[`church.${c.id}`]);
      expect(new Set(names).size, file).toBe(names.length);
    }
  });

  it("keeps the English names as the list writes them", () => {
    const en = JSON.parse(fs.readFileSync(path.join(dir, "en.json"), "utf8")) as Record<string, string>;
    for (const c of CHURCHES) expect(en[`church.${c.id}`]).toBe(c.name);
  });
});
