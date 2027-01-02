// What a reader gets from Plus, each part a tile that shows it (the update notes' N72, his words: "a revamped purify plus
// paywall page"; the parts first stood shown as they look in 1.9, round 3 of the fifteen screens). What a reader would notice if
// this broke: a part with no picture or no line; a hole in the wall where a tile has no neighbor; a tile that opens nothing; a
// picture showing words nobody wrote, a cover the journal does not offer, or a sound, a look or a plan that is not the app's;
// a work held in Greece or Italy where something is sold; and a reader with no plan sent to the old table of ticks.

import fs from "node:fs";
import path from "node:path";

import { createElement, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PART_PICTURE_IDS, PlusParts } from "@/components/billing/PlusParts";
import { TRY_PREVIEW_IDS } from "@/components/billing/PlusTry";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { AMBIENCE_TRACKS } from "@/lib/ambience/ambience";
import { DOWNLOADABLE_BIBLES } from "@/lib/bible/downloads/catalog";
import { chantBySlug } from "@/lib/chants/registry.server";
import { CHANT_SAVING } from "@/lib/chants/saving";
import { FATHER_ICONS } from "@/lib/florilegium/pictures";
import { getMessages } from "@/lib/i18n";
import { coverById } from "@/lib/journal/covers";
import { heritageNamedIn } from "@/lib/marketing/heritagePictures";
import { READING_PLANS } from "@/lib/plans/plans";
import {
  PART_COMPARE,
  PART_COVERS,
  PART_FATHERS,
  PART_LINES,
  PART_MARKED,
  PART_MODES,
  PART_OFFLINE,
  PART_PLACES,
  PART_PLAN,
  PART_REFS,
  PART_SOUNDS,
  PART_WORD,
  WIDE_PARTS,
  tileSizes,
} from "@/lib/premium/plusParts";
import { PLUS_ROWS, plusRowsLedBy, rowLeads, rowsHere } from "@/lib/premium/plusRows";
import { TRY_CHAPTER, TRY_PALETTE_ORDER, TRY_REF_VERSES, TRY_REMEMBER_VERSE, TRY_THREAD, TRY_WORDS } from "@/lib/premium/plusTry";
import { TRY_COMPARE_BIBLES } from "@/lib/premium/tryCompare";
import { READING_THEMES } from "@/lib/reader/readingModes";
import { johnVerse } from "@/lib/settings/preview";
import roles from "@/lib/looks/roles.json";

const ROOT = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(ROOT, file), "utf8");
/** A file's code, without its comments. */
const code = (file: string) => read(file).replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const json = <T,>(file: string) => JSON.parse(read(file)) as T;

const PARTS = "components/billing/PlusParts.tsx";

type ProviderProps = Parameters<typeof MessagesProvider>[0];
const render = (node: ReactElement, lang = "en") =>
  renderToString(createElement(MessagesProvider, { locale: lang, messages: getMessages(lang) } as ProviderProps, node));
/** What React writes for a piece of text. */
const html = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
const en = getMessages("en");

/** Each tile of a drawn wall: its part, and everything in it. */
const tiles = (out: string) =>
  out
    .split(/(?=<li data-plus-feature=)/)
    .slice(1)
    .map((li) => ({ id: /data-plus-feature="([a-z-]+)"/.exec(li)![1], size: /data-plus-tile="(wide|small)"/.exec(li)![1], li }));

describe("the parts of Plus, each a tile that shows it", () => {
  it("has a picture, a line and a live screen for every part, and none for what is no part", () => {
    const ids = PLUS_ROWS.map((r) => r.id).sort();
    expect([...PART_PICTURE_IDS].sort()).toEqual(ids);
    expect(Object.keys(PART_LINES).sort()).toEqual(ids);
    expect([...TRY_PREVIEW_IDS].sort()).toEqual(ids);
    for (const id of WIDE_PARTS) expect(ids, id).toContain(id);
  });

  it("says each part plainly: its name and one short line, and a wall of them leaves no hole", () => {
    const out = render(createElement(PlusParts, { onTry: () => {} }));
    const rows = rowsHere(PLUS_ROWS, { desktopApp: false });
    const wall = tiles(out);
    expect(wall.map((t) => t.id)).toEqual(rows.map((r) => r.id));
    for (const { id, li } of wall) {
      const row = rows.find((r) => r.id === id)!;
      expect(li, id).toContain(`>${html(en[row.name])}</span>`);
      expect(li, id).toContain(`>${html(en[PART_LINES[id]])}</span>`);
      // One line, a sentence with its full stop, short enough to be read at a glance.
      expect(en[PART_LINES[id]], id).toMatch(/^[A-Z][^.]*\.$/);
      expect(en[PART_LINES[id]].length, id).toBeLessThanOrEqual(60);
      // The whole tile is the way in.
      expect(li, id).toMatch(new RegExp(`^<li [^>]*><button type="button" data-plus-try-open="${id}"`));
      expect(li.match(/<(?:button|a)\b/g), id).toHaveLength(1);
    }
  });

  it("stands two small tiles to a line and never leaves one alone, whichever part leads", () => {
    for (const lead of [null, ...PLUS_ROWS.map((r) => r.feature)]) {
      for (const desktopApp of [false, true]) {
        const ids = rowsHere(plusRowsLedBy(lead), { desktopApp }).map((r) => r.id);
        const led = rowLeads(lead, { desktopApp });
        const sizes = tileSizes(ids, led);
        expect(sizes).toHaveLength(ids.length);
        if (led) expect(sizes[0], String(lead)).toBe("wide");
        let run = 0;
        for (const size of [...sizes, "wide" as const]) {
          if (size === "small") run += 1;
          else {
            expect(run % 2, `${lead}: a tile alone on its line`).toBe(0);
            run = 0;
          }
        }
        for (const [i, id] of ids.entries()) if (WIDE_PARTS.includes(id)) expect(sizes[i], `${lead}: ${id}`).toBe("wide");
      }
    }
  });

  it("is flat and the one design's: a card, its colors by role, no box in a box and no icon tile", () => {
    const parts = code(PARTS);
    for (const gone of ["FeatureRow", "FeaturePicture", "ICON_TILE", "gradient", "blur", "text-paper", "bg-paper", "bg-night", "ring-paper", "divide-paper"]) {
      expect(parts, gone).not.toContain(gone);
    }
    expect(parts).toMatch(/const PLAIN = cn\("ui-card flex h-full w-full flex-col overflow-hidden p-0"/);
    expect(parts).toMatch(/const TILE = cn\("press-card /);
    // The picture is unseen by a screen reader, and never in the way of the tap.
    expect(parts).toMatch(/<span aria-hidden data-plus-specimen=\{id\} className=\{cn\("pointer-events-none/);
  });

  it("opens by the lock it was met at: that part first and wide, in the lock's own words, what stays free beside it", () => {
    for (const row of PLUS_ROWS) {
      if (!row.feature || row.only) continue;
      const wall = tiles(render(createElement(PlusParts, { lead: row.feature, onTry: () => {} })));
      expect(wall[0].id, row.id).toBe(row.id);
      expect(wall[0].size, row.id).toBe("wide");
      expect(wall[0].li, row.id).toContain('data-lead=""');
      for (const key of [row.title!, row.body, row.keep!]) expect(wall[0].li, `${row.id} ${key}`).toContain(html(en[key]));
      expect(wall[0].li, row.id).toContain(`>${html(en["plus.try.open"])}</span>`);
      // No other tile is lit.
      expect(wall.filter((t) => t.li.includes('data-lead=""')), row.id).toHaveLength(1);
    }
  });

  it("is doors, not previews, where the reader has just joined", () => {
    const out = render(createElement(PlusParts, { hrefFor: (id: string) => (id === "journal" ? "/journal" : undefined) }));
    const journal = tiles(out).find((t) => t.id === "journal")!;
    expect(journal.li).toMatch(/<a [^>]*data-plus-door="journal"[^>]*href="\/journal"|<a [^>]*href="\/journal"[^>]*data-plus-door="journal"/);
    expect(out).not.toContain("data-plus-try-open");
    // A part with no page of its own is shown, and is no button that does nothing.
    expect(tiles(out).find((t) => t.id === "ambience")!.li).not.toMatch(/<(?:button|a)\b/);
  });

  it("says once what stays free, where Plus is sold, and never leaves it out", () => {
    // Just above Join Plus (2.1, the fifty, 44, his word "do recommended"): in the dock, not faint at the list's foot.
    expect(code(PARTS)).not.toContain('t("plus.general.keep")');
    const kept = code("components/billing/KeptPaywall.tsx");
    expect(kept.match(/t\("plus\.general\.keep"\)/g)).toHaveLength(1);
    expect(kept).toContain('data-dock-keep=""');
    const dock = kept.slice(kept.indexOf("export function PlansDock"), kept.indexOf("export function PlansWaiting"));
    expect(dock.match(/<StaysFree /g)).toHaveLength(1);
    expect(dock.indexOf("<StaysFree ")).toBeGreaterThan(dock.indexOf("{note}"));
    expect(dock.indexOf("<StaysFree ")).toBeLessThan(dock.indexOf("{href ? ("));
    // On a short phone the dock with it took more of the screen than it left the parts, so there it ends the list; on the
    // website's page below a computer's width it does at any height, since a browser's own bars stand on the screen too
    // (2.1's website, 2026-12-26). One of the two shows, at every size: the two classes are each other's opposite.
    const shortPhone = "max-lg:[@media(max-height:820px)]";
    expect(kept).toContain(`export const KEEP_IN_DOCK = "${shortPhone}:hidden";`);
    expect(kept).toContain(`export const KEEP_IN_LIST = "hidden ${shortPhone}:block";`);
    const page = code("components/billing/PlusPaywall.tsx");
    expect(page.match(/keepClassName=\{place === "web" \? "max-lg:hidden" : KEEP_IN_DOCK\}/g)).toHaveLength(2);
    expect(page).toMatch(/if \(place !== "web"\) \{\s*return \(\s*<>\s*<StaysFree className=\{cn\("[^"]*", KEEP_IN_LIST\)\} \/>\s*\{dock\}/);
    expect(page).toMatch(/<>\s*<StaysFree className="[^"]*\blg:hidden" \/>\s*\{dock\}/);
    const sheet = code("components/billing/UpgradeModal.tsx");
    expect(sheet.match(/<StaysFree className=\{cn\("mt-8", KEEP_IN_LIST\)\} \/>/g)).toHaveLength(1);
    expect(sheet).toContain("keepClassName={KEEP_IN_DOCK}");
  });

  it("stands on the Plus page in every state, in the apps and on the website, and in the sheet", () => {
    const page = code("components/billing/PlusPaywall.tsx");
    // One page for every state of the store (TierScreen), so a reader whose store did not answer still sees what Plus is.
    expect(page.match(/<PlusParts onTry=\{tryer\.start\} \/>/g)).toHaveLength(1);
    expect(page.match(/<TierScreen\b/g)).toHaveLength(2);
    for (const foot of ["<SignedOutFoot", "<WaitingFoot", "<PaywallFoot>", "<ProOwnedFoot", "<ReadyBottom"]) expect(page, foot).toContain(foot);
    expect(code("components/billing/WebPaywall.tsx")).toContain("<TierScreen");
    expect(code("components/billing/UpgradeModal.tsx")).toContain("<PlusParts lead={feature} upTo={parts} onTry={tryer.start}");
    // The old grey rows are gone from all of them.
    for (const file of ["KeptPaywall", "PlusPaywall", "WebPaywall", "UpgradeModal"]) expect(code(`components/billing/${file}.tsx`), file).not.toContain("PlusFeatureRows");
  });

  it("is what the header's Plus button shows too, so both doors to Plus show the same", () => {
    // The header's button opens the sheet with "general" (components/nav/MobilePremiumButton.tsx), which leads no part.
    expect(code("components/nav/MobilePremiumButton.tsx")).toContain('upgrade.open("general")');
    expect(rowLeads("general", { desktopApp: false })).toBe(false);
    expect(rowLeads(null, { desktopApp: false })).toBe(false);
    for (const lock of ["wordstudy", "journal", "profile"]) expect(rowLeads(lock, { desktopApp: false }), lock).toBe(true);
    const ids = (lead: string | null) => tiles(render(createElement(PlusParts, { lead, onTry: () => {} }))).map((t) => t.id);
    expect(ids("general")).toEqual(ids(null));
  });
});

describe("what each picture shows is the app's own", () => {
  const parts = code(PARTS);
  const john = json<{ verses: { n: number; text: string }[] }>("data/bible/john/1.json");

  it("word study: a verse of the chapter the previews open, and the word the study opens on", () => {
    expect(PART_WORD).toMatchObject({ ...TRY_CHAPTER, strongs: TRY_WORDS[0].strongs, lemma: TRY_WORDS[0].lemma });
    expect(johnVerse(PART_WORD.verse)).toBe(john.verses.find((v) => v.n === PART_WORD.verse)?.text);
    // The Greek is read from the chapter's own file, never written here.
    expect(parts).toContain("loadInterlinear(PART_WORD.book, PART_WORD.chapter)");
    expect(parts).not.toMatch(/[Ͱ-Ͽἀ-῿]/);
  });

  it("the reading modes: three looks Plus adds, each one the app has", () => {
    expect(new Set(PART_MODES).size).toBe(3);
    for (const id of PART_MODES) {
      const mode = READING_THEMES.find((m) => m.id === id);
      expect(mode?.labelKey ?? mode?.label, id).toBeTruthy();
      expect(Object.keys(roles), id).toContain(id);
    }
    // The one the preview opens in is among them; Dark, which is every reader's, is not.
    expect(PART_MODES).toContain("candlelight");
    expect(TRY_PALETTE_ORDER.map((p) => p.id)).toContain("candlelight");
    for (const free of ["default", "parchment", "black"]) expect(PART_MODES as readonly string[], free).not.toContain(free);
    expect(parts).toContain("<LookTile id={id}");
  });

  it("cross-references: a verse the preview offers, its places read from the chapter's own file", () => {
    expect(TRY_REF_VERSES).toContain(PART_REFS.verse);
    expect(johnVerse(PART_REFS.verse)).toBe(john.verses.find((v) => v.n === PART_REFS.verse)?.text);
    expect(PART_REFS.most).toBe(3);
    expect(parts).toContain("/bible-data/crossrefs/${PART_REFS.book}/${PART_REFS.chapter}.json");
  });

  it("the journal: three covers its picker offers, carried in the apps, none of a work held in Greece or Italy", () => {
    expect(new Set(PART_COVERS).size).toBe(3);
    for (const file of PART_COVERS) {
      expect(coverById(file)?.src, file).toBe(`/saints/icons/${file}`);
      expect(fs.existsSync(path.join(ROOT, "public/saints/icons", file)), file).toBe(true);
      // His rule of November: nothing that stands in Greece or Italy where Plus is sold.
      expect(heritageNamedIn(file), file).toEqual({});
    }
  });

  it("the Florilegium: two Fathers as a gathering of their lines wears them, by the same rule", () => {
    expect(PART_FATHERS).toHaveLength(2);
    for (const { file, shape, point } of PART_FATHERS) {
      expect(fs.existsSync(path.join(ROOT, "public/saints/icons", file)), file).toBe(true);
      expect(heritageNamedIn(file), file).toEqual({});
      const theirs = Object.values(FATHER_ICONS).find((f) => f.src === `/saints/icons/${file}`);
      expect(theirs, file).toMatchObject({ shape, point: [...point] });
    }
  });

  it("listen offline: the Anthem's own cover, and only while keeping a chant is part of Plus", () => {
    if (CHANT_SAVING !== "plus") {
      expect(PART_OFFLINE).toBeNull();
      return;
    }
    expect(chantBySlug(PART_OFFLINE!.slug)?.cover?.src).toBe(PART_OFFLINE!.cover);
    // A carried picture: it shows with no signal, which is what it is about.
    expect(fs.existsSync(path.join(ROOT, "public", PART_OFFLINE!.cover))).toBe(true);
  });

  it("ambience, Compare and the plans: the sounds, the Bible and the plan the app has", () => {
    // The three the line names are the three the picture shows, in its order, and every reader has them.
    expect(PART_SOUNDS).toEqual(["rain", "birds", "bell"]);
    for (const id of PART_SOUNDS) expect(AMBIENCE_TRACKS.some((s) => s.id === id && !s.waits), id).toBe(true);
    expect(DOWNLOADABLE_BIBLES.some((b) => b.id === PART_COMPARE)).toBe(true);
    expect(TRY_COMPARE_BIBLES.some((r) => r.bible === PART_COMPARE)).toBe(true);
    const plan = READING_PLANS.find((p) => p.id === PART_PLAN.id);
    expect(plan?.days).toHaveLength(PART_PLAN.days);
    expect(PART_PLAN.read).toBeGreaterThan(0);
    expect(PART_PLAN.read).toBeLessThan(PART_PLAN.days);
    expect(en[`plans.${PART_PLAN.id}.name`]).toBeTruthy();
  });

  it("remember, and every device: John's own verses, the second marked in the color a highlight begins with", () => {
    for (const n of [TRY_REMEMBER_VERSE, PART_MARKED.verse]) expect(johnVerse(n), String(n)).toBe(john.verses.find((v) => v.n === n)?.text);
    expect(parts).toContain("data-hl-color={DEFAULT_HIGHLIGHT_COLOR} style={highlightVars(DEFAULT_HIGHLIGHT_COLOR) as CSSProperties}");
  });

  it("history: the Thread's own places, in the order the Council went through them", () => {
    const along = [TRY_THREAD.home?.name, ...TRY_THREAD.steps.map((s) => s.place?.name)];
    let at = -1;
    for (const name of PART_PLACES) {
      const next = along.indexOf(name, at + 1);
      expect(next, name).toBeGreaterThan(at);
      at = next;
    }
  });
});

describe("one Plus page, in the apps and on the website", () => {
  it("sends a reader with no plan from Your plan to the page their Plus button opens", () => {
    const plan = code("components/premium/PlanScreen.tsx");
    expect(plan).toContain('return "/pricing";');
    expect(plan).toContain("const NO_PLAN = noPlan();");
    expect(plan).toContain("router.replace(NO_PLAN)");
    // The same place the header's buttons lead, the phone's and the computer's.
    expect(code("components/nav/MobilePremiumButton.tsx")).toContain('href={activated ? "/plan" : "/pricing"}');
    expect(code("components/nav/PremiumNavCta.tsx")).toContain('href={activated ? "/plan" : "/pricing"}');
  });

  it("links every Plus door on the website to /pricing too (2.1, his yes of 2026-12-14: \"point all Plus links to one page\")", () => {
    for (const file of ["components/nav/MobilePremiumButton.tsx", "components/nav/PremiumNavCta.tsx", "components/premium/PlanScreen.tsx", "components/layout/Footer.tsx", "components/nav/AppNav.tsx", "components/nav/SiteMenuButton.tsx"]) {
      expect(code(file), file).not.toMatch(/["'`]\/premium["'`]/);
    }
    expect(code("components/layout/Footer.tsx")).toContain('{ label: "Purify Plus", href: "/pricing" }');
    // The older page stays for the links already out in the world.
    expect(fs.existsSync(path.join(ROOT, "app/(app)/premium/page.tsx"))).toBe(true);
  });
});
