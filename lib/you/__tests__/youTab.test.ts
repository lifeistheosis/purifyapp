import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { getMessages } from "@/lib/i18n";
import { LOCALES } from "@/lib/i18n/locales";
import { sectionMedia } from "@/lib/media/sections";
import { PREMIUM_PLAN_DE, PREMIUM_PLAN_EN } from "@/lib/premium/plans";

/**
 * The You tab on a phone (1.8), held to the owner's pick A of r3-25, his note
 * 71 of build 86: "A, the ladder, then the day" (Homebase/boards/
 * purify-master/variants/r3-25-you.html, 2026-10-31), with refinements 3 (one
 * name for the subscription, Plus) and 4 (the prayer rope for the red flame),
 * which he accepted with it.
 *
 * This reads the source. How the tab is drawn in a built app is section 46
 * of scripts/export-walk.mjs; the rope drawn is lib/streak/__tests__/
 * ropeRender.test.ts, the covers lib/you/__tests__/covers.test.ts.
 */

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n");
/** The code without its comments, so a note about the old tab is not read as the tab. */
const code = (rel: string) =>
  read(rel)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");

const PAGE = "components/mobile/YouMobile.tsx";
const HERO = "components/you/YouHero.tsx";
const WHO = "components/you/YouIdentity.tsx";
const CARD = "components/you/PickUpCard.tsx";
const VERSE = "components/you/KeptVerse.tsx";
const SHELF = "components/you/KeptShelf.tsx";
const ROWS = "components/you/YouRows.tsx";
const LIFE = "components/you/LifeKept.tsx";
/** The one piece You and Profile both wear (1.9, build 98 note 11). */
const PIECE = "components/profile/ReaderIdentity.tsx";
const CSS = "app/globals.css";
const YOU_FILES = [PAGE, HERO, WHO, CARD, VERSE, SHELF, ROWS, LIFE, PIECE, "components/you/WeekLine.tsx"];

describe("the head of You: the Ladder, and the reader on it", () => {
  it("is the section's own Ladder, under the one tab bar, with the reader and then the rope at its foot", () => {
    const page = code(PAGE);
    expect(page).toContain('header={<MobileHeader titleKey="nav.you" streak={false} />} hero={hero}');
    // Round 3 of the fifteen screens: the rope and the week's line are one piece on the page; with no
    // day kept nothing stands in its place (2.1, his yes of 2026-12-14: no "Start your streak").
    expect(page).toMatch(/<YouHero who=\{reader\}>\s*(?:\{\}\s*)?<LifeKept feed=\{feed\} journal=\{journal\} \/>\s*<\/YouHero>/);
    expect(code(LIFE)).toMatch(/<StreakRope className="you-rope" onPicture>\s*<WeekLine className="mt-1\.5" feed=\{feed\} journal=\{journal\} \/>\s*<\/StreakRope>/);
    // The plate it stood on, and the red flame card, are gone from the tab.
    for (const gone of ["<SectionMasthead", "<StreakCard", "eyebrow="]) expect(page, gone).not.toContain(gone);
    const hero = code(HERO);
    expect(hero).toContain('sectionMedia("you")');
    // The bar watches the picture, and since 1.9 the reader's own words on it (./barNames.test.ts).
    expect(hero).toMatch(/const picture = useRef<HTMLDivElement>\(null\);\s*const words = useRef<HTMLDivElement>\(null\);\s*useBarOverPicture\(picture, words\);/);
    expect(hero).toContain('className="you-hero-img h-full w-full object-cover object-right-top"');
    expect(hero).toContain("<YouIdentity who={who} />");
    // The tab bar names the tab: no second h1.
    expect(hero + code(WHO)).not.toMatch(/<h1\b/);
    expect(sectionMedia("you")?.src).toBe("/sections/you.v2.jpg");
  });

  it("puts the reader's picture, name, patron saint and badges on it, the whole the way to their profile, and Sign in in the name's place", () => {
    const who = code(WHO);
    expect(who).toContain('href="/account/profile" data-you-identity=""');
    // The one piece Profile wears too (1.9, build 98 note 11), inside the link: one chevron, and
    // "Your profile" said to a screen reader only, no longer a line under the name.
    expect(who).toMatch(/<Link href="\/account\/profile" data-you-identity="" className="[^"]*">\s*<ReaderIdentity\b[\s\S]*?\/>\s*<span className="sr-only">\{t\("profile\.yourProfile"\)\}<\/span>\s*<\/Link>/);
    expect(who).toContain('picture={me.state === "in" ? me.picture : null}');
    expect(who).toContain("patron={card?.patronSaint ?? null}");
    expect(who).toContain('carry="from"');
    const piece = code(PIECE);
    expect(piece).toContain("<ReaderAvatar name={name} picture={picture} size={66} />");
    expect(piece).toContain("<ReaderBadges ids={badges} />");
    // Only the badges earned: none draws no row, never empty rings.
    expect(piece).toContain("if (ids.length === 0) return null;");
    expect(who).toContain("useMyBadges(id)");
    expect(who).toContain('href="/signin?next=/account"');
    expect(who).toContain('t("common.signIn")');
    // One quiet line under Sign in: that it is optional, and what it adds (round 12 item 18, his yes of
    // 2026-12-20, after the fifty's 30 of 2026-12-14 had put the two halves on two lines).
    expect(who).toContain('`${t("common.optional")} · ${t("ui.yourReadingOnEveryDevice")}`');
    expect(who).not.toContain('t("ui.privateOnThisDeviceNo")');
    // The badges are the house greys: never a badge's own colour, and the Pro
    // cross's red ring is the ink.
    expect(who + piece).not.toContain("badgeTone");
    expect(piece).toContain('{ "--color-crimson": "var(--color-paper)" }');
  });

  it("shares the clear bar and its height with Prayers, and keeps the bar's name readable over the picture", () => {
    const css = read(CSS);
    expect(css).toMatch(/\.you-hero,\s*\.prayers-hero \{\s*--hero-top: calc\(3\.75rem \+ 1px\);/);
    expect(css).toMatch(/html\.is-native \.you-hero,\s*html\.is-native \.prayers-hero \{\s*--hero-top: calc\(3\.75rem \+ 1px \+ var\(--inset-top\)\);/);
    expect(css).toMatch(/html:has\(\.you-hero\):not\(\[data-bar-solid\]\) \[data-tab-topbar\],\s*html:has\(\.prayers-hero\):not\(\[data-bar-solid\]\) \[data-tab-topbar\] \{\s*background-color: transparent;/);
    // On a phone's browser the tab's bar is not drawn and the Ladder starts under the website's header, the one
    // bar there (2.1, his yes of 2026-12-14 to the minimalist batch, 2; lib/nav/__tests__/phoneWebOneBar.test.ts).
    expect(css).not.toMatch(/html:not\(\.is-native\):has\(\.you-hero\) \[data-tab-topbar\],/);
    expect(css).toMatch(/html:not\(\.is-native\) \.you-hero,\s*html:not\(\.is-native\) \.prayers-hero \{\s*--hero-top: 0px;/);
    expect(css).toMatch(/html:has\(\.you-hero\):not\(\[data-bar-solid\]\) \[data-tab-actions\] > button,/);
    expect(css).toMatch(/\.you-hero-picture \{\s*height: calc\(var\(--hero-top\) \+ 16rem\);/);
    // Faded by a mask, so the page's own ground shows through on every palette.
    expect(css).toMatch(/\.you-hero-img \{\s*-webkit-mask-image: linear-gradient\(180deg,[^;]+;\s*mask-image: linear-gradient\(180deg,/);
    expect(code(HERO)).toContain("you-hero-shade-top absolute inset-x-0 top-0 bg-gradient-to-b from-night/75 to-transparent md:hidden");
  });

  it("fades the picture and the reader in, and with motion off they are simply there", () => {
    const css = read(CSS);
    expect(css).toMatch(/\.you-hero-img \{\s*animation: prayers-picture-in 1100ms var\(--ease-house\) backwards;/);
    expect(css).toMatch(/\.you-hero-who\.you-hero-in \{\s*animation: prayers-hero-in [^;]*var\(--ease-house\)[^;]*backwards;/);
    // Naming each entrance as it is named, so the still rule weighs what it stills (lib/ui/__tests__/stillMeansStill.test.ts).
    expect(css).toMatch(/:where\(\[data-motion="reduce"\]\) \.you-hero-img,\s*:where\(\[data-motion="reduce"\]\) \.you-hero-in,\s*:where\(\[data-motion="reduce"\]\) \.you-hero-who\.you-hero-in,\s*:where\(\[data-motion="reduce"\]\) \.you-hero-foot\.you-hero-in \{\s*animation: none;/);
    expect(css).toMatch(/@keyframes prayers-picture-in \{/);
  });
});

describe("the day, under the Ladder", () => {
  it("runs in the sheet's order: the card, the verse, the shelf, the catechisms, the rows", () => {
    const page = code(PAGE);
    const order = ["<PickUpCard", "<KeptVerse", "<KeptShelf", 'tn("catechism.accountCount"', "<YouRows items={settings} />"].map((p) => page.lastIndexOf(p));
    expect(order.every((at) => at > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("draws where the reader left off as one flat card: the newest large with its way in, the two after it small", () => {
    const card = code(CARD);
    expect(card).toContain('className="you-pickup you-flat lm-card relative overflow-hidden rounded-[22px]"');
    expect(card).toContain("const [first, ...rest] = rows;");
    expect(card).toContain("data-pickup-first");
    expect(card).toContain('<Cover subject={first.cover} width={58} height={74} className="rounded-[11px]" />');
    expect(card).toContain('<Cover subject={r.cover} width={32} height={40} className="rounded-[7px]" />');
    expect(card).toContain("grid size-11 shrink-0 place-items-center rounded-full bg-paper text-night");
    expect(card).toContain("data-pickup-far");
    expect(card).toContain("latestFirst(out, 3)");
  });

  it("sets the kept verse on one flat ground, Learn by heart and Share one bar at its foot", () => {
    const verse = code(VERSE);
    // As tall as what stands beside it on a computer, with the corners of its neighbours there (his note 31).
    expect(verse).toContain('className={cn("you-flat lm-card relative overflow-hidden border border-paper/10 bg-night-deep text-center", wide ? "h-full min-h-[300px] rounded-[20px]" : "rounded-[24px]")}');
    expect(verse).toContain('className="inline-flex text-paper"');
    expect(verse).toMatch(/<div className="you-verse-foot [^"]*flex [^"]*">\s*<button type="button" data-you-learn=""[\s\S]*?<span aria-hidden className="my-3 w-px shrink-0 bg-paper\/10" \/>\s*<button type="button" data-you-share=""/);
    // No more loose pills.
    expect(verse).not.toContain("rounded-pill");
    expect(verse).toContain("hintWords(");
  });

  it("shows what was kept as covers with their counts, See all with the total, sideways past three", () => {
    const shelf = code(SHELF);
    expect(shelf).toContain("<ScrollRail");
    expect(shelf).toContain("coverOf(subjectOf(r.newest))");
    expect(shelf).toContain('href="/saved"');
    expect(shelf).toContain("{total}");
    // Its own width in the rail; on a computer's grid the place gives it one.
    expect(shelf).toContain('className={className ?? "w-[calc((100%_-_18px)/3)] md:w-[168px]"}');
    // A set piece, dark on every palette, so the words on a picture stay white.
    expect(shelf).toContain("you-tile dark-island tap-press @container relative block h-[calc(130px*var(--letters,1))]");
    expect(shelf).toContain('t("saved.emptyLine")');
  });

  it("keeps the rows quiet: a name, one line, the chevron, on the page's own ground, with no icon tile", () => {
    // Round 3 of the fifteen screens: fresh eyes, of this list, "puts an icon tile on every row".
    // Until then each row was led by a glyph on the plate Settings is made of.
    const rows = code(ROWS);
    expect(rows).not.toMatch(/\bPlate\b|\bicon\b/);
    expect(code(PAGE)).not.toMatch(/\bicon:|SettingsGlyph|<Glyph\b/);
    expect(rows).toContain("rounded-[18px] bg-paper/[0.03] ring-1 ring-inset ring-paper/[0.08]");
  });

  it("shows a new reader nothing empty: no invitation, and no card under it (round 3; 2.1)", () => {
    const page = code(PAGE);
    // With nowhere left off and no verse kept or chosen, neither card is drawn, nor the shelf's line.
    expect(page).toContain("const nothingYet = pickUp.length === 0 && !chosen && !verseToday;");
    expect(page).toContain("<PickUpCard rows={pickUp} />");
    // The verse card draws nothing with nothing to show: Learn by heart's way in is a row among the reader's own
    // (2.1, round 12, 19; lib/ui/__tests__/round12.test.ts).
    expect(page).toContain('<KeptVerse className="mt-6 first:mt-0" verse={verseToday} />');
    expect(page).toMatch(/<KeptShelf [^>]*quiet=\{nothingYet\} \/>/);
    expect(code(VERSE)).toContain("if (!item) return null;");
    expect(code(SHELF)).toMatch(/if \(rows\.length === 0 && !newestNote\) \{\s*if \(quiet\) return null;/);
    // Round 3 apply B put one invitation in the rope's place, a link to the hour's prayer. His yes of
    // 2026-12-14 to the minimalist batch (2.1, 1) took it out: with no day kept, nothing stands there
    // (lib/streak/__tests__/ropeRender.test.ts draws it).
    const rope = code("components/today/StreakRow.tsx");
    expect(rope).toContain("if (view.best === 0 && !view.keptToday) return null;");
    for (const gone of ["data-rope-invite", "RopeInvite", 't("streak.start")', "invite"]) expect(rope, gone).not.toContain(gone);
  });
});

describe("black, white and grey, on every palette", () => {
  it("draws nothing gold, amber or yellow, and nothing red", () => {
    for (const file of YOU_FILES) {
      const source = code(file);
      expect(source, file).not.toMatch(/\b(?:text|bg|ring|border|from|via|to|fill|stroke)-(?:gold|amber|yellow|streak|crimson)\b/);
      expect(source, file).not.toMatch(/#d4af37|#c9a25a/i);
    }
  });

  it("puts no glow on the rope, where the reader left off, or the kept verse, on any palette", () => {
    const css = read(CSS);
    // His rule "No spotlight, no glow": one ground and a hairline.
    expect(css).toContain(".you-pickup {\n background: var(--color-night-soft);\n box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.08);");
    expect(css).toMatch(/html\[data-reading-mode="parchment"\] \.you-flat\.lm-card \{\s*background: #f4ecda !important;/);
    expect(css).not.toMatch(/\.you-lit|\.you-go|\.you-progress-lit|\.rope-knot-lit|\.rope-count-lit/);
    for (const file of [CARD, VERSE, "components/streak/PrayerRope.tsx", "components/today/StreakRow.tsx"]) {
      expect(code(file), file).not.toMatch(/-lit\b|verse-light|radial-gradient|shadow-\[/);
    }
    expect(css).toContain(".you-mark-lit {\n filter: none;");
    // The words over the Ladder stand in the house's halo of the page's own
    // ground (.words-halo, held in lib/ui/__tests__/wordsOnPictures.test.ts),
    // which is paper on Parchment: no black shadow under the ink there.
    expect(code(WHO)).toMatch(/const NAME = "words-halo /);
    expect(css).not.toContain(".you-hero-ink");
  });
});

describe("one name for the subscription: Plus", () => {
  it("is the pill's word for every reader in every language, and the pill is its one door on You", () => {
    for (const { code: locale } of LOCALES) {
      const m = getMessages(locale);
      expect(m["nav.premium"], locale).toBe("Plus");
      expect(m["nav.premium"], locale).toBe(m["nav.plusPill"]);
    }
    const page = code(PAGE);
    expect(page).not.toMatch(/"\/pricing"|Purify Premium|plusAndProSyncCollections/);
  });

  it("names the plans pages Purify Plus, and says what Plus and Pro are", () => {
    const premium = read("app/(app)/premium/page.tsx");
    expect(premium).toContain('title: "Purify Plus",');
    // The eyebrow is the catalog's name for it, in every language (2026-11-10).
    expect(premium).toContain('<T k="plus.badge" />');
    expect(JSON.parse(read("lib/i18n/messages/en.json"))["plus.badge"]).toBe("Purify Plus");
    expect(premium).not.toContain("Purify Premium");
    for (const file of ["app/(app)/premium/page.tsx", "app/(app)/pricing/page.tsx"]) {
      const head = read(file);
      expect(head, file).toContain("Plus is the reading and study tools; Pro adds the EIKON Box and member benefits.");
      expect(head, file).not.toMatch(/premium reading/i);
    }
  });

  it("writes the plan cards without the word, in both languages they are written in", () => {
    expect(PREMIUM_PLAN_EN.plusLede).toBe("The reading and study tools.");
    expect(PREMIUM_PLAN_EN.proLede).toBe("Everything in Plus, and the members' layer.");
    expect(PREMIUM_PLAN_EN.plusItems.find((i) => i.id === "reading-modes")?.title).toBe("Reading modes");
    expect(PREMIUM_PLAN_DE.plusItems.find((i) => i.id === "reading-modes")?.title).toBe("Lesemodi");
    for (const plan of [PREMIUM_PLAN_EN, PREMIUM_PLAN_DE]) {
      const cards = [plan.plusLede, plan.proLede, ...plan.plusItems.map((i) => i.title), ...plan.proItems.map((i) => i.title)].join(" | ");
      expect(cards).not.toMatch(/premium/i);
    }
  });
});
