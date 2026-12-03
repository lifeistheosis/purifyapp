// After the day chosen in Your first Liturgy (2.0, onboarding section 5.3: mock-up 15, the owner's
// yes of 2026-12-03, "Yes, build it").
//
// What a reader would notice if this broke: the guide's biggest step ends in silence again (the card
// gone on the Monday, nothing asking how it went); or Today asks on the Sunday itself, before they
// could go; or asks again after it was answered; or a reader who could not go is left with nothing.

import fs from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AFTER_DAYS, EMPTY_PLAN, LITURGY_PLAN_KEY, afterFor, parsePlan, type LiturgyPlan } from "../liturgyPlan";

const SUNDAY = "2026-11-29";
const plan = (over: Partial<LiturgyPlan> = {}): LiturgyPlan => ({ ...EMPTY_PLAN, going: true, kind: "greek", date: SUNDAY, ...over });
const read = (p: string) => fs.readFileSync(p, "utf8");

describe("the question after the day", () => {
  it("is asked from the day after the day chosen until six days after, never on the day itself", () => {
    expect(afterFor(plan(), SUNDAY)).toBeNull();
    expect(afterFor(plan(), "2026-11-30")).toEqual({ kind: "ask", date: SUNDAY });
    expect(afterFor(plan(), "2026-12-05")).toEqual({ kind: "ask", date: SUNDAY });
    expect(afterFor(plan(), "2026-12-06")).toBeNull();
    expect(afterFor(plan(), "2026-11-28")).toBeNull();
    expect(AFTER_DAYS).toBe(6);
  });

  it("is asked once: after Not yet the guide's own question stands, and after I went nothing asks again", () => {
    expect(afterFor(plan({ askedFor: SUNDAY }), "2026-12-01")).toEqual({ kind: "when", date: SUNDAY });
    expect(afterFor(plan({ went: SUNDAY, wentSaid: "2026-11-30", askedFor: SUNDAY }), "2026-12-01")).toBeNull();
    // A new day chosen after Not yet ("This Sunday") is the reminder's again, and is asked about once after it.
    expect(afterFor(plan({ date: "2026-12-06", askedFor: SUNDAY }), "2026-12-03")).toBeNull();
    expect(afterFor(plan({ date: "2026-12-06", askedFor: SUNDAY }), "2026-12-07")).toEqual({ kind: "ask", date: "2026-12-06" });
  });

  it("makes I went a finish for the rest of the day it was said, then the card is gone", () => {
    const said = plan({ went: SUNDAY, wentSaid: "2026-11-30", askedFor: SUNDAY });
    expect(afterFor(said, "2026-11-30")).toEqual({ kind: "went", date: SUNDAY });
    expect(afterFor(said, "2026-12-01")).toBeNull();
    // Folded away with the ×, it stays away.
    expect(afterFor({ ...said, hiddenFor: SUNDAY }, "2026-11-30")).toBeNull();
  });

  it("asks nothing of a reader who is not going, chose no day, or put the card away", () => {
    expect(afterFor(plan({ going: false }), "2026-11-30")).toBeNull();
    expect(afterFor(plan({ date: null }), "2026-11-30")).toBeNull();
    expect(afterFor(plan({ hiddenFor: SUNDAY }), "2026-11-30")).toBeNull();
  });

  it("reads the new fields leniently, so an older or hand-edited plan never breaks Today", () => {
    expect(parsePlan(JSON.stringify({ date: SUNDAY })).went).toBeNull();
    const p = parsePlan(JSON.stringify({ date: SUNDAY, went: SUNDAY, wentSaid: "2026-11-30", askedFor: SUNDAY }));
    expect([p.went, p.wentSaid, p.askedFor]).toEqual([SUNDAY, "2026-11-30", SUNDAY]);
    const bad = parsePlan(JSON.stringify({ went: "soon", wentSaid: 3, askedFor: ["x"] }));
    expect([bad.went, bad.wentSaid, bad.askedFor]).toEqual([null, null, null]);
  });
});

describe("the answers, kept on the device", () => {
  let store: Map<string, string>;
  beforeEach(() => {
    store = new Map();
    vi.stubGlobal("window", {
      localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) },
      dispatchEvent: () => true,
      addEventListener: () => {},
      removeEventListener: () => {},
    });
  });
  afterEach(() => vi.unstubAllGlobals());
  const stored = () => JSON.parse(store.get(LITURGY_PLAN_KEY)!);

  it("I went keeps the day gone and the day it was said", async () => {
    const { sayWent } = await import("../liturgyPlan");
    store.set(LITURGY_PLAN_KEY, JSON.stringify(plan()));
    sayWent("2026-11-30");
    expect(stored()).toMatchObject({ went: SUNDAY, wentSaid: "2026-11-30", askedFor: SUNDAY, date: SUNDAY });
  });

  it("Not yet answers the question for that day only", async () => {
    const { sayNotYet } = await import("../liturgyPlan");
    store.set(LITURGY_PLAN_KEY, JSON.stringify(plan()));
    sayNotYet();
    expect(stored()).toMatchObject({ askedFor: SUNDAY, went: null, date: SUNDAY });
  });

  it("This Sunday chooses the day as the guide does, and Not sure yet closes it", async () => {
    const { chooseDay } = await import("../liturgyPlan");
    store.set(LITURGY_PLAN_KEY, JSON.stringify(plan({ askedFor: SUNDAY, hiddenFor: SUNDAY })));
    chooseDay("2026-12-06");
    expect(stored()).toMatchObject({ date: "2026-12-06", going: true, hiddenFor: null, askedFor: SUNDAY });
    chooseDay(null);
    expect(stored()).toMatchObject({ date: null, going: true });
    // The guide's own When card sets the day the same way, through the same door.
    expect(read("components/start/liturgy/GuideSteps.tsx")).toContain("const setDate = chooseDay;");
  });
});

describe("the card on Today", () => {
  const card = read("components/today/FirstLiturgyReminder.tsx").replace(/\s+/g, " ");

  it("asks after the day in the reminder's own place, behind the day's frame's switch", () => {
    expect(card).toContain("const after = dayFrameEnabled() ? afterFor(plan, today) : null;");
    expect(card).toContain("if (after) return <AfterLook");
  });

  it("says the four new lines and the guide's own words, and nothing else new", () => {
    for (const key of ["start.liturgy.today.ask", "start.liturgy.today.went", "start.liturgy.today.notYet", "start.liturgy.today.wentDone"])
      expect(card).toContain(`t("${key}")`);
    for (const key of ["start.liturgy.after.again.body", "start.liturgy.when.title", "start.liturgy.when.thisSunday", "start.liturgy.when.notSure"])
      expect(card).toContain(`t("${key}")`);
  });

  it("finishes I went in the week's close's own motion, once, and stands still on the way back", () => {
    expect(card).toContain('className="week-close-pool"');
    expect(card).toMatch(/week-close-a relative/);
    expect(card).toMatch(/week-close-b relative/);
    expect(card).toContain('{ "data-week-close": moving ? "moving" : "" }');
    expect(card).toContain("const [moving] = useState(() => !(went && wentShown));");
  });

  it("moves each answer, and the ×, in the house's motion, never a cut", () => {
    expect(card).toContain('const box = e.currentTarget.closest("[data-liturgy-after]"); movePage(change, { grows: [box], glides: partsAfter(box) });');
    expect(card).toContain("onClick={(e) => move(e, act)}");
    expect(card).toContain("onClick={(e) => move(e, () => void updatePlan((p) => ({ ...p, hiddenFor: card.date })))}");
  });

  it("is never sent and never counted", () => {
    expect(card).not.toMatch(/\bfetch\(|apiFetch|countWeekStep|moreCount|track\(/);
  });
});

describe("the words in every language", () => {
  const dir = "lib/i18n/messages";
  const KEYS = ["start.liturgy.today.ask", "start.liturgy.today.went", "start.liturgy.today.notYet", "start.liturgy.today.wentDone"];
  const en = JSON.parse(read(`${dir}/en.json`));

  it("are in all 21, in each language's own words, with no em dash", () => {
    const langs = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
    expect(langs).toHaveLength(21);
    for (const f of langs) {
      const m = JSON.parse(read(`${dir}/${f}`));
      for (const k of KEYS) {
        expect(typeof m[k], `${f} ${k}`).toBe("string");
        expect(m[k].trim().length, `${f} ${k}`).toBeGreaterThan(0);
        expect(m[k], `${f} ${k}`).not.toContain("—");
        if (f !== "en.json") expect(m[k], `${f} ${k} is still English`).not.toBe(en[k]);
      }
    }
    expect(KEYS.map((k) => en[k])).toEqual(["Did you go?", "I went", "Not yet", "You went."]);
  });
});
