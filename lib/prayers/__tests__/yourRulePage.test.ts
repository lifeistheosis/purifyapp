import fs from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { LOCALES } from "@/lib/i18n/locales";
import { NAMES_HREF } from "@/lib/prayers/book";
import { headIcon } from "@/lib/prayers/headIcon";
import { MY_RULE_IDS } from "@/lib/prayers/myRule";
import { serviceArt } from "@/lib/prayers/serviceArt";
import { deleteIntention, readIntentions, reposeDateText, restoreIntention, writeIntentions, type Intention } from "@/lib/prayers/storage";

/**
 * Your rule (/prayers/personal) and Those you pray for (/prayers/names), drawn anew in 2.1 (N25; his word for the whole
 * Prayers section: "i want a full redesign"). Until then the two stood on one page, under an icon that filled the top of
 * the screen with the page's name across Christ's mouth.
 *
 * What the page had learned before stays true, and is held here too: no web address in a list's line, a repose date in
 * words, no box of the browser's own, a rule's length counted where its words are (sheet r3-27, his note 73), the switch
 * that moves nothing under a finger (build 93 note 16) and the half the device names, never Morning crossing to Evening
 * (build 89 note 9). scripts/export-walk.mjs, section 39, uses both pages as a reader does.
 */

const ROOT = process.cwd();
const catalog = (code: string): Record<string, string> =>
  JSON.parse(fs.readFileSync(path.join(ROOT, "lib", "i18n", "messages", `${code}.json`), "utf8"));
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
/** The code without its comments, so a note about the old page is not read as the page. */
const code = (rel: string) =>
  read(rel)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) walk(rel, out);
    else if (/\.tsx?$/.test(e.name)) out.push(rel);
  }
  return out;
}

/** This device's storage, in memory. */
function deviceStorage() {
  const kept = new Map<string, string>();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (k: string) => kept.get(k) ?? null,
      setItem: (k: string, v: string) => void kept.set(k, v),
      removeItem: (k: string) => void kept.delete(k),
    },
    dispatchEvent: () => true,
  });
  vi.stubGlobal("CustomEvent", class extends Event {});
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("the lists' lines", () => {
  it("name Today in words, in every language, and print no address", () => {
    for (const { code } of LOCALES) {
      const m = catalog(code);
      for (const key of ["prayers.diptychs.livingIntro", "prayers.diptychs.reposedIntro"]) {
        expect(m[key], `${code} ${key}`).not.toContain("/");
        // The page's name as the catalog writes it on the tab and the page.
        expect(m[key], `${code} ${key}`).toContain(m["nav.today"]);
      }
    }
  });
});

describe("a repose date", () => {
  it("is written as the reader's language writes a date", () => {
    expect(reposeDateText("2019-03-04", "en")).toBe("Mar 4, 2019");
    expect(reposeDateText("2019-03-04", "de")).toBe("4. März 2019");
    expect(reposeDateText("2019-03-04", "fr")).toBe("4 mars 2019");
    for (const { code } of LOCALES) expect(reposeDateText("2019-03-04", code), code).not.toContain("2019-03");
  });

  it("is the calendar's day wherever the reader is, and kept as typed when it is no day", () => {
    // Written in UTC: a day, not a moment, so no zone moves it to March 3.
    expect(reposeDateText("2019-03-04", "en")).toBe("Mar 4, 2019");
    expect(reposeDateText("2020-02-29", "en")).toBe("Feb 29, 2020");
    expect(reposeDateText("0099-01-01", "en")).toContain("99");
    expect(reposeDateText("0099-01-01", "en")).not.toContain("1999");
    for (const bad of ["2019-02-29", "2019-13-01", "2019-3-4", "", "yesterday"]) expect(reposeDateText(bad, "en")).toBe(bad);
  });

  it("is what the row prints, never the stored text", () => {
    const src = read("components/prayers/Diptychs.tsx");
    expect(src).toContain("reposeDateText(entry.repose, locale)");
    expect(src).not.toMatch(/reposedLabel"\)\} \$\{entry\.repose\}/);
  });
});

describe("removing a name", () => {
  const name = (id: string): Intention => ({ id, name: id, addedAt: "2026-10-31T00:00:00.000Z" });

  it("asks nothing in the browser's own boxes, anywhere in the prayer pages", () => {
    const files = [...walk("components/prayers"), ...walk("app/(app)/prayers")];
    expect(files.length).toBeGreaterThan(20);
    const asking = files.filter((f) => /(^|[^\w.])(window\.)?(confirm|alert|prompt)\(/m.test(code(f)));
    expect(asking).toEqual([]);
  });

  it("takes it out at once, with the app's own Undo", () => {
    const src = code("components/prayers/Diptychs.tsx");
    // From the name's own sheet, a tap on its row away.
    expect(src).toContain("onClick={() => onRemove(kind, entry, items.findIndex((i) => i.id === entry.id))}");
    expect(src).toMatch(/deleteIntention\(kind, name\.id\);\s*setSheetOpen\(false\);\s*offer\(\{ label: t\("saved\.removed"\), restore: \(\) => restoreIntention\(kind, name, index\) \}\);/);
    expect(src).toContain("<UndoBar entry={entry} onUndo={undo} />");
  });

  it("and Undo puts it back where it stood, once", () => {
    deviceStorage();
    writeIntentions("living", [name("anna"), name("basil"), name("clare")]);
    deleteIntention("living", "basil");
    expect(readIntentions("living").map((n) => n.id)).toEqual(["anna", "clare"]);
    restoreIntention("living", name("basil"), 1);
    expect(readIntentions("living").map((n) => n.id)).toEqual(["anna", "basil", "clare"]);
    // A second Undo, or one after the name came back by sync, adds nothing.
    restoreIntention("living", name("basil"), 0);
    expect(readIntentions("living").map((n) => n.id)).toEqual(["anna", "basil", "clare"]);
    // A place past the end, after others were removed meanwhile, is the end.
    deleteIntention("living", "clare");
    deleteIntention("living", "anna");
    restoreIntention("living", name("clare"), 2);
    expect(readIntentions("living").map((n) => n.id)).toEqual(["basil", "clare"]);
  });
});

describe("a part's length on the page", () => {
  it("is counted where the words are, the same figure in the head and under the list, and kept for Today", () => {
    const src = code("components/prayers/mine/MyRuleBuilder.tsx");
    // Counted afresh, never a figure kept by an older count.
    expect(src).toMatch(/partMinutes\(rule\.morning, lookup\)/);
    expect(src).not.toMatch(/rule\.minutes\[part\] \|\|/);
    // Kept again when the count changed, for Today, which has no prayer book.
    expect(src).toMatch(/writeMyRule\(withMinutes\(rule, minutes\)\)/);
  });
});

describe("the note at the page's foot", () => {
  // Each catalog's word for "below" or "above" in the note as it stood; the
  // note stands under the names, so it names them and not where they are.
  const PLACE: Record<string, RegExp> = {
    ar: /أدناه|أعلاه/,
    bg: /по-долу|по-горе/,
    de: /darunter|darüber|unten|oben/,
    el: /παρακάτω|παραπάνω/,
    en: /\bbelow\b|\babove\b/i,
    es: /de abajo|de arriba/,
    fil: /sa ibaba|sa itaas/,
    fr: /ci-dessous|ci-dessus/,
    hu: /alábbi|fenti/,
    id: /di bawah|di atas/,
    it: /qui sotto|qui sopra/,
    ka: /ქვემოთ|ზემოთ/,
    ne: /तलका|माथिका/,
    pl: /poniżej|powyżej/,
    pt: /abaixo|acima/,
    ro: /de mai jos|de mai sus/,
    ru: /ниже|выше/,
    sr: /испод|изнад/,
    tr: /Aşağıdaki|Yukarıdaki/i,
    uk: /нижче|вище/,
    ur: /نیچے|اوپر/,
  };

  it("is one on each page: the rule is kept on this device, the names come along once a reader signs in", () => {
    expect(Object.keys(PLACE).sort()).toEqual(LOCALES.map((l) => l.code).sort());
    for (const { code } of LOCALES) {
      for (const key of ["prayers.mine.deviceNote", "prayers.mine.namesNote"]) {
        const note = catalog(code)[key];
        expect(note, `${code} ${key}`).toBeTruthy();
        expect(note, `${code} ${key}`).not.toMatch(PLACE[code]);
      }
    }
    expect(catalog("en")["prayers.mine.deviceNote"]).toBe("Your rule is kept on this device for now.");
    expect(catalog("en")["prayers.mine.namesNote"]).toContain("The names you carry sync across your devices");
    expect(code("components/prayers/mine/MyRuleBuilder.tsx")).toContain('t("prayers.mine.deviceNote")');
    expect(code("components/prayers/mine/MyRuleBuilder.tsx")).not.toContain("prayers.mine.namesNote");
    expect(code("components/prayers/Diptychs.tsx")).toContain('t("prayers.mine.namesNote")');
  });
});

describe("Your rule", () => {
  const builder = code("components/prayers/mine/MyRuleBuilder.tsx");
  const head = code("components/prayers/mine/RuleHead.tsx");
  const track = code("components/prayers/mine/PartSwitch.tsx");
  const rows = code("components/prayers/mine/ReorderList.tsx");
  const css = read("components/prayers/mine/my-rule.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const shared = read("components/prayers/prayer-pages.css").replace(/\/\*[\s\S]*?\*\//g, "");

  it("stands each half's icon whole on the page, as the prayer book pairs them, with no word and no button on it", () => {
    expect(headIcon(MY_RULE_IDS.morning).src).toBe(headIcon("morning").src);
    expect(headIcon(MY_RULE_IDS.evening).src).toBe(headIcon("evening").src);
    expect(serviceArt(MY_RULE_IDS.morning).slug).toBe("anastasis");
    expect(serviceArt(MY_RULE_IDS.evening).slug).toBe("christ-pantocrator");
    // On the clergy list, as every pairing is.
    expect(read("docs/editorial-standards.md")).toMatch(/26\. \*\*Your rule's two icons/);
    // The stage holds the icons and nothing else, and the bar over the page is solid: it lies on no icon.
    const stage = head.slice(head.indexOf('className="prayer-stage"'), head.indexOf('className="prayer-two-words"'));
    expect(stage.match(/<\w+/g)).toEqual(["<StageIcon", "<div"]);
    expect(read("app/(app)/prayers/personal/page.tsx")).toContain('revealTitleOn="mine-title"');
    expect(read("app/(app)/prayers/personal/page.tsx")).not.toMatch(/\boverlay\b/);
    expect(shared).toMatch(/\.prayer-icon \{[^}]*height: calc\(100% \* var\(--h\) \/ 300\);/);
    expect(shared.match(/\.prayer-icon \{[^}]*\}/)![0]).not.toMatch(/object-fit|overflow|opacity|filter/);
  });

  it("says each thing once: the choice, the icon, the name, one line and one button, in that order", () => {
    const order = ["<PartSwitch", 'className="prayer-stage"', 'id="mine-title"', 'className="rule-says"'].map((part) => head.indexOf(part));
    expect(order.every((at, i) => at > 0 && at > (order[i - 1] ?? 0))).toBe(true);
    const says = builder.slice(builder.indexOf("const says = "), builder.indexOf("const panel = "));
    expect(says.match(/className="ui-full tap-press prayer-begin"/g)).toHaveLength(2);
    expect(says).toMatch(/\{has \? \(\s*<PrayerDoorLink href=\{`\/prayers\/personal\/\$\{p\}`\} data-mine-pray=""/);
    expect(says).toMatch(/\) : \(\s*<button type="button" data-mine-start="" onClick=\{\(\) => start\(p\)\}/);
    expect(builder.match(/prayers\.mine\.startFromMorning/g)).toHaveLength(1);
    // Prayed today, it can be prayed again and nothing asks for it: the one white button is for what is still to pray.
    expect(says).toContain('t(kept ? "prayers.prayAgain" : "prayers.mine.pray")');
    expect(shared).toMatch(/\.prayer-begin\[data-kept\] \{\s*background: var\(--fill\);\s*color: var\(--ink\);/);
  });

  it("opens on the half the device names, never Morning crossing to Evening (build 89 note 9)", () => {
    // Decided before the first paint of a page reached inside the app, by the address, the hour and the rule in one rule.
    expect(builder).toMatch(/useLayoutEffect\(\(\) => \{\s*if \(window\.location\.hash === "#names"\) router\.replace\(NAMES_HREF\);\s*setPart\(openingPart\(readMyRule\(\), ruleIdForHour\(new Date\(\)\.getHours\(\)\), partInAddress\(window\.location\.hash\)\)\);/);
    expect(builder.match(/partInAddress\(window\.location\.hash\)/g)).toHaveLength(1);
    // Until then neither half is lit and nothing about one is said; the morning's list holds its room unseen.
    expect(track).toContain("value: MyRulePart | null;");
    expect(builder).toContain("const [part, setPart] = useState<MyRulePart | null>(null);");
    expect(builder).toContain('className={holding ? "invisible" : "rule-panel"}');
    expect(css).toMatch(/\.rule-page \.prayer-icon:not\(\[data-on\]\),\s*\.rule-says > div:not\(\[data-on\]\) \{\s*opacity: 0;/);
  });

  it("sets Morning and Evening on the one choice, a tablist kept in the address", () => {
    expect(track).toContain('role="tablist"');
    expect(track).toContain("id={`mine-tab-${part}`}");
    expect(track).toContain("aria-controls={`mine-panel-${part}`}");
    expect(track).toContain('className="ui-choice"');
    expect(builder).toContain("window.history.replaceState(null, \"\", `${window.location.pathname}${window.location.search}#${next}`)");
    expect(builder).toContain("id={`mine-panel-${p}`}");
  });

  it("moves nothing under the finger that turns it: both halves stand in one place, and the page is long enough for both", () => {
    // An empty half dropped the button, so the switch rose under his finger (build 93 note 16).
    expect(head).toMatch(/<div className="rule-says">\s*\{MY_RULE_PARTS\.map/);
    expect(css).toMatch(/\.rule-says > div \{[^}]*grid-area: 1 \/ 1;/);
    expect(css).toMatch(/\.rule-page \{\s*min-height: calc\(var\(--screen\) \+ 1\.5rem\);/);
  });

  it("crosses from one half to the other at a reader's own tap alone, and is still with motion off", () => {
    expect(builder).toContain('<div className="prayer-two" data-turned={turned ? "" : undefined}>');
    expect(builder).toMatch(/function select\(next: MyRulePart\) \{\s*setTurned\(true\);/);
    for (const rule of css.matchAll(/([^{}]+)\{([^{}]*(?:transition|animation):[^{}]*)\}/g)) expect(rule[1].trim(), rule[1]).toMatch(/^:where\(\[data-motion="full"\]\)/);
    for (const turns of [".prayer-icon", ".rule-says > div", ".rule-panel"]) expect(css).toContain(`:where([data-motion="full"]) .prayer-two[data-turned] ${turns} {`);
  });

  it("draws the prayers as rows of one group, each by its number, a handle on each, and Add prayers the last row", () => {
    expect(builder).toMatch(/<div className="ui-group">\s*\{has \? \(\s*<ReorderList/);
    expect(builder.indexOf("data-mine-add")).toBeGreaterThan(builder.indexOf("<ReorderList"));
    expect(rows).toMatch(/<span aria-hidden className="rule-number">\s*\{i \+ 1\}/);
    // The handle at the row's end, after the row's own button, and it names its prayer.
    expect(rows.indexOf("data-step-open")).toBeLessThan(rows.indexOf("data-step-handle"));
    expect(rows).toContain('aria-label={t("prayers.mine.moveRow", { title: row.title })}');
    expect(rows).toContain("onKeyDown={(e) => keys(e, i)}");
    // A page of its own ink in every look: no color is written here.
    expect(css + shared).not.toMatch(/gold|amber|yellow|#[0-9a-f]{3,8}\b|rgb\(/i);
  });

  it("says what each row is once, and no row of an empty half says there is nothing", () => {
    for (const rel of ["MyRuleBuilder", "RuleHead", "ReorderList", "WayRow"]) expect(code(`components/prayers/mine/${rel}.tsx`), rel).not.toMatch(/data-dash|prayers\.mine\.empty/);
    expect(builder).toContain('t(has ? "prayers.mine.add" : "prayers.mine.addOneByOne")');
  });

  it("leads to the names on a page of their own, and says how many the reader carries", () => {
    expect(NAMES_HREF).toBe("/prayers/names");
    expect(builder).toMatch(/<Link href=\{NAMES_HREF\} data-rule-names="" className="ui-card ui-row press-card">/);
    expect(builder).toContain("<NamesYouCarry none={t(\"prayers.mine.namesSub\")} />");
    expect(builder).not.toMatch(/Diptychs|campaign/i);
  });
});

describe("Those you pray for", () => {
  const names = code("components/prayers/Diptychs.tsx");
  const where = code("components/prayers/mine/RememberedIn.tsx");
  const ticks = code("components/prayers/PlaceChips.tsx");

  it("has a page of its own, known to the search, the sitemap and the website's own list of addresses", () => {
    expect(read("app/(app)/prayers/names/page.tsx")).toContain("<Diptychs />");
    expect(read("app/(app)/prayers/names/page.tsx")).not.toMatch(/\boverlay\b/);
    expect(read("lib/search/buildCorpus.ts")).toMatch(/NAMES_HREF|"\/prayers\/names"/);
    expect(read("app/sitemap.ts")).toContain('"/prayers/names"');
    expect(read("lib/seo/unknownAddress.ts")).toContain('"names"');
    // A link kept from before 2.1 still reaches them.
    expect(code("components/prayers/mine/MyRuleBuilder.tsx")).toContain('if (window.location.hash === "#names") router.replace(NAMES_HREF);');
  });

  it("draws each list as the app's own group of rows, Add first, a tap opening a name, the wall's with their day", () => {
    expect(names).toContain('<h2 id={`diptych-${kind}`} className="ui-heading">');
    expect(names.match(/<ul className="ui-group mt-3">/g)).toHaveLength(2);
    expect(names.indexOf("data-name-add")).toBeLessThan(names.indexOf("{shown.map((entry) => ("));
    for (const part of ["<NameSheet", "<WallNameSheet", 'aria-haspopup="dialog"', "<StageIcon"]) expect(names).toContain(part);
    // Sentence-case labels: no list's name is set in capitals.
    expect(names).not.toMatch(/\buppercase\b/);
  });

  it("asks In which prayers in one row that opens a sheet of lines to tick, never pills", () => {
    expect(where).toMatch(/<button type="button" data-remembered-in="" onClick=\{\(\) => setOpen\(true\)\} aria-haspopup="dialog" className="ui-card ui-row press-card">/);
    expect(where).toContain("<Sheet ");
    expect(where).toContain("<PlaceChips ");
    // The design's own round tick (app/pieces.css), in both places a line is ticked.
    for (const file of [ticks, code("components/campaigns/TickLines.tsx")]) expect(file).toContain('className="ui-check"');
    expect(ticks).not.toMatch(/rounded-pill|border-paper\/15 text-paper\/70/);
    // The wall's own add sheet has the same lines.
    expect(code("components/community/AddToPrayersSheet.tsx")).toContain("<PlaceChips ");
  });

  it("draws nothing for prayer campaigns while they are closed: the one part they bring is empty then", () => {
    expect(names).toContain("<CampaignNames Row={NameRow} />");
    expect(names.replace(/CampaignNames/g, "").replace(/@\/components\/campaigns\//g, "")).not.toMatch(/campaign/i);
    // That part draws nothing while the reader carries no campaign and none waits for its answer, and a closed build reads
    // no list at all (lib/campaigns/__tests__/closed.test.ts holds the switch itself).
    expect(code("components/campaigns/CampaignNames.tsx")).toContain("if (now.length === 0 && asking.length === 0 && !notice) return null;");
    expect(code("lib/campaigns/useCarried.ts")).toContain('if (typeof window === "undefined" || !campaignsInBuild()) return EMPTY;');
  });
});
