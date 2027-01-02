// Your plan, each part of Plus on it (build 89 note 12, and the update notes' N72). He has Plus, so the walk through the
// features he photographed ("1 / 12") was Your plan (/plan), not the Plus sheet's Try it: each of fourteen small black posters
// opened a sheet with one line and, for six of twelve, a link out. Cross-references dropped him into John 1 ("it just takes
// you to the Bible"); Word study into Genesis 1, a page with no Greek to tap ("the Greek doesn't pull up anything"); the plans
// page came with a cut; the mark and Discord led nowhere. His word: "I want each one visualized, explained."
//
// Since N72 ("a revamped purify plus paywall page") the posters are the tiles of the page that sells Plus: one wall, shown to
// whoever has Plus and whoever asks about it. A tile opens the part itself, live, drawn as theirs (`owned`), and under it
// stands the way to the real thing, for every part that has a page.

import { createElement, type ReactElement } from "react";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PlusTryHead, PlusTryPage, TRY_PREVIEW_IDS } from "@/components/billing/PlusTry";
import TryAmbience from "@/components/billing/plusTry/TryAmbience";
import { MessagesProvider } from "@/components/i18n/MessagesProvider";
import { AMBIENCE_TRACKS } from "@/lib/ambience/ambience";
import { interlinearState } from "@/lib/bible/chapterExtras";
import { getMessages } from "@/lib/i18n";
import { PLUS_PLACES } from "@/lib/premium/plusPlaces";
import { PLUS_ROWS, PRO_ROWS, type PlusRow } from "@/lib/premium/plusRows";

const ROOT = path.resolve(__dirname, "..", "..", "..");
const code = (rel: string) => readFileSync(path.join(ROOT, rel), "utf8");

type ProviderProps = Parameters<typeof MessagesProvider>[0];
const render = (node: ReactElement, lang = "en") =>
  renderToString(createElement(MessagesProvider, { locale: lang, messages: getMessages(lang) } as ProviderProps, node));

/** The page that answers an address, as the app's own folders are laid out: a plain folder, a (group) or a [segment]. */
function pageOf(href: string): string | null {
  const parts = href.split("/").filter(Boolean);
  const walk = (dir: string, left: string[]): string | null => {
    if (left.length === 0 && existsSync(path.join(dir, "page.tsx"))) return path.join(dir, "page.tsx");
    const folders = existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [];
    for (const group of folders.filter((f) => /^\(.*\)$/.test(f))) {
      const found = walk(path.join(dir, group), left);
      if (found) return found;
    }
    if (left.length === 0) return null;
    for (const step of [left[0], ...folders.filter((f) => /^\[.*\]$/.test(f))]) {
      if (!folders.includes(step)) continue;
      const found = walk(path.join(dir, step), left.slice(1));
      if (found) return found;
    }
    return null;
  };
  return walk(path.join(ROOT, "app/(app)"), parts);
}

describe("Your plan's parts", () => {
  const plan = code("components/premium/PlanScreen.tsx");

  it("are the page of Plus's own tiles, rows and words, in all twenty-one languages, not plans.ts's English and German", () => {
    expect(plan).toContain("<PlusParts onTry={tryer.start}");
    expect(plan).toContain("<ProRows rows={PRO_ROWS} />");
    expect(plan).not.toMatch(/planCopy\.(plusItems|proItems)/);
    // A row that is still to come says so, in Pro's own rows.
    expect(code("components/billing/KeptPaywall.tsx")).toContain("{row.soon ? <SoonPill label={t(SOON_LABEL)} /> : null}");
    // Pro's rows, one for one, as plans.ts listed them.
    expect(PRO_ROWS.map((r) => r.id)).toEqual(["everything-plus", "studio-audio", "eikon-box", "eikon-benefits"]);
  });

  it("open, for every part, onto the part itself, live, drawn as the reader's own", () => {
    for (const r of PLUS_ROWS) expect(TRY_PREVIEW_IDS, r.id).toContain(r.id);
    expect(plan).toContain("usePlusTry(null, list, true)");
    expect(plan).toMatch(/<PlusTryPage\s+owned\b/);
    expect(plan).toMatch(/<PlusTryHead owned\b/);
    // One that does not come leads back to the page, and the phone's own Back does too.
    expect(plan).toContain("onGone={tryer.back}");
    expect(plan).toContain("useAndroidBack(tryer.row !== null, tryer.back);");
  });

  it("never show a reader who has the part a lock, a minute, or the word Preview", () => {
    const ambience = code("components/billing/plusTry/TryAmbience.tsx");
    expect(ambience).toContain("const ended = !owned && minute.ended;");
    expect(ambience).toContain("if (owned) void playAmbience(next);");
    // Drawn as theirs, the six sounds stand ready to play.
    const row = PLUS_ROWS.find((r) => r.id === "ambience")!;
    const sounds = render(createElement(TryAmbience, { row, owned: true }));
    for (const track of AMBIENCE_TRACKS) expect(sounds, track.id).toContain(getMessages("en")[track.labelKey]);
    expect(sounds).not.toContain("disabled");
    const page = render(createElement(PlusTryPage, { row, next: null, onNext: () => {}, onGone: () => {}, owned: true, head: createElement(PlusTryHead, { name: "Ambience", onBack: () => {}, owned: true }) }));
    expect(page).not.toContain("plus-try-minute");
    expect(page).not.toContain(getMessages("en")["profile.previewing"]);
    expect(page).not.toContain(getMessages("en")[row.keep!]);
  });

  it("lead to each part where it lives, every part that has a page: Word study to a chapter whose Greek pairs verse for verse", async () => {
    expect(PLUS_PLACES["word-study"]).toBe("/bible/john/1");
    expect(await interlinearState("john", 1)).toBe("shown");
    const ids = PLUS_ROWS.map((r) => r.id);
    for (const [id, href] of Object.entries(PLUS_PLACES)) {
      expect(ids, id).toContain(id);
      expect(pageOf(href), `${id}: ${href}`).toBeTruthy();
    }
    // The two with no page of their own: a sheet over what is playing, and a card that comes to Today.
    expect(ids.filter((id) => !(id in PLUS_PLACES))).toEqual(["ambience", "remember"]);
    // The door stands under the part on the plan, and the tiles of the sheet's welcome are the same doors.
    const open = (row: PlusRow, owned: boolean) => render(createElement(PlusTryPage, { row, next: null, onNext: () => {}, onGone: () => {}, owned }));
    for (const r of PLUS_ROWS) {
      if (PLUS_PLACES[r.id]) expect(open(r, true), r.id).toContain(`data-plus-place="${r.id}"`);
      else expect(open(r, true), r.id).not.toContain("data-plus-place");
      // Who does not have it is never sent to a page that is locked to them.
      expect(open(r, false), r.id).not.toContain("data-plus-place");
    }
    expect(code("components/billing/UpgradeModal.tsx")).toContain("<PlusParts hrefFor={(id) => PLUS_PLACES[id]} onLeave={onClose}");
  });

  it("stand under the plan's own facts, with the way to manage it among them, and what was given never says it renews", () => {
    expect(plan.indexOf("<PlanFacts plan={plan} onAsNew={onAsNew} />")).toBeLessThan(plan.indexOf("<PlusParts onTry={tryer.start}"));
    expect(plan).toContain('<Link href="/pricing" className="ui-row">');
    expect(plan).toContain('t("ui.manageSubscription")');
    expect(plan).toContain('const wasGiven = (plan: ClientPlan): boolean => plan.source === "comp" || plan.source === "gift";');
  });

  it("come whole at the tap: a member's page is drawn from what the phone last knew, and only its facts wait", () => {
    expect(plan).toContain("const had = mounted ? cachedPremiumTier() : null;");
    expect(plan).toContain("{plan ? <PlanFacts plan={plan} onAsNew={onAsNew} /> : <FactsWaiting />}");
  });
});
