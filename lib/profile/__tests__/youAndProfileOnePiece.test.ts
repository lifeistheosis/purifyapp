// You and Profile as one design (build 98 note 11; the owner, 2026-11-15,
// with a photo of each: "can your revamp the your profile screen").
//
// Profile read as an account's record: the address the reader signs in with
// stood large under their name, on a screen people photograph and share, with
// "Member since", "Last signed in" and the plan in a list under it; the
// patron saint was a form further down; the Community card was a row of
// words about it; and the badges and the days kept were on another screen.
// This holds what the redesign is: one piece for who the reader is on both
// screens, and the account's facts off Profile's face.

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const read = (file: string) => readFileSync(join(process.cwd(), file), "utf8");
/** The code without its comments, so a note about the old screen is not read as the screen. */
const code = (file: string) =>
  read(file)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:])\/\/.*$/gm, "$1");

const PIECE = "components/profile/ReaderIdentity.tsx";
const HERO = "components/profile/ProfileHero.tsx";
const PAGE = "components/profile/ProfileTabClient.tsx";
const CARD = "components/profile/ReaderCard.tsx";
const FRAME = "components/account/AccountFrame.tsx";
const EDITOR = "components/community/profile/ProfileEditor.tsx";
const YOU = "components/you/YouIdentity.tsx";

describe("who the reader is: one piece, on You and on Profile", () => {
  it("is drawn by both screens, and by the reader without an account", () => {
    expect(code(YOU)).toMatch(/<ReaderIdentity\b/);
    expect(code(HERO)).toMatch(/<ReaderIdentity\b/);
    expect(code("components/profile/LocalProfileHero.tsx")).toMatch(/<ReaderIdentity\b/);
  });

  it("is the picture, the name, the patron saint as one line with his own picture, then the badges", () => {
    const piece = code(PIECE);
    const order = ["<ReaderAvatar ", "data-reader-name", "<PatronLine ", "<ReaderBadges "].map((p) => piece.indexOf(p));
    expect(order.every((at) => at > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    // The saint from the library the apps carry, so his picture opens with no network.
    expect(piece).toContain("patronFor(patron.slug, patron.name)");
    // Arriving whole, as every face does (lib/ui/__tests__/arrivingImage.test.ts).
    expect(piece).toMatch(/\{saint\.icon \? \(\s*<ArrivingImage\s+src=\{saint\.icon\}/);
  });

  it("carries the picture from You into Profile, and the name with it", () => {
    expect(code(YOU)).toContain('carry="from"');
    // It lands on the card's own picture, and on Profile's plain top where the card is not known.
    expect(code(CARD)).toContain("carryInto={READER_PICTURE}");
    expect(code("components/community/profile/ProfileHead.tsx")).toContain("<span data-carry-into={carryInto}");
    expect(code(HERO)).toContain('carry="into"');
    const piece = code(PIECE);
    expect(piece).toContain('data-carry={carry === "from" ? READER_PICTURE : undefined}');
    expect(piece).toContain('data-carry-into={carry === "into" ? READER_PICTURE : undefined}');
    const css = read("app/globals.css");
    expect(css).toMatch(/\.reader-who:has\(\[data-reader-picture\]\[data-carrying\]\) \.reader-name \{\s*view-transition-name: reader-name;/);
  });

  it("keeps the patron and the card on the device, so they are there with the page", () => {
    const store = code("lib/profile/myCard.ts");
    expect(store).toContain('const CACHE_KEY = "purify.myCard";');
    // Whose it is, and nothing of the account.
    expect(store).toMatch(/type Kept = \{ uid: string; card: MyCard; at: number \};/);
    expect(store).not.toMatch(/\bemail\b|subscribed|settings\b/);
    // A patron saved on this device is on the card at once.
    expect(store).toContain("window.addEventListener(PATRON_EVENT,");
  });
});

describe("Profile: who the reader is, and nothing of the account on its face", () => {
  it("draws no sign-in address, no dates of the account and no plan in words", () => {
    for (const file of [HERO, PIECE, CARD, PAGE]) {
      const src = code(file);
      expect(src, file).not.toMatch(/\bemail\b/i);
      for (const gone of ['t("profile.memberSince")', 't("ui.lastSignedIn")', 't("ui.plan")']) expect(src, `${file}: ${gone}`).not.toContain(gone);
    }
    // Profile's plain top is handed a name and whose badges to read, never the address.
    expect(code(CARD)).toContain("<ProfileHero uid={me.id} initialDisplayName={readerName(me)} />");
    // The plan is the supporter's mark by the name.
    expect(code(HERO)).toContain('tier={tier === "plus" || tier === "pro" ? tier : null}');
    expect(code(PIECE)).toContain("<SupporterMark tier={tier} size={17} />");
  });

  it("runs, on a phone: the card, the saint and Church they keep, the life kept, the account's row", () => {
    const page = code(PAGE);
    const order = ["<ReaderCard whole />", "<KeepTray />", "<LifeKeptHere ", 'href="/account/security"', "<YourLife />", "<AccountSettingsLinks />"].map((p) => page.indexOf(p));
    expect(order.every((at) => at > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    // The old red flame and the four counts are drawn on neither screen.
    expect(page).not.toContain("ProfileStats");
    // An existing word for the row, and the screen it opens lists the facts.
    expect(page).toContain('t("settings.accountSecurity")');
    expect(code("components/account/security/SecurityTabClient.tsx")).toContain("<AccountFacts />");
    const facts = code("components/profile/AccountFacts.tsx");
    // The address is that screen's first row, which is also the way to change it (2.3, his note 40).
    expect(code("components/account/security/EmailRow.tsx")).toContain('label={t("common.email")}');
    for (const key of ['t("profile.memberSince")', 't("ui.lastSignedIn")', 't("ui.plan")']) expect(facts, key).toContain(key);
  });

  it("says who the reader is once: on a computer the card and the tray are the column's, beside every section", () => {
    const frame = code(FRAME);
    const order = ["<ReaderCard />", "<KeepTray />", 't("nav.yourAccount")', "<AccountTabs />"].map((p) => frame.indexOf(p));
    expect(order.every((at) => at > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    // Never both at once: one id for the saint's picker, one ask of the website, one picture for You's to land on.
    expect(code(PAGE)).toMatch(/\{wide \? null : \(\s*<div [^>]*>\s*\{awaited \? \(\s*outlines\s*\) : \(\s*<>\s*<ReaderCard whole \/>/);
    expect(frame).toContain("{wide ? (");
    // The editor draws the card itself.
    expect(frame).toContain("if (pathname.startsWith(EDITOR)) return <div className={SANS}>{children}</div>;");
  });

  it("holds the card's outline on a first visit, so nothing under it moves when it comes", () => {
    for (const file of [FRAME, PAGE]) {
      expect(code(file), file).toContain("const awaited = useMyCardAwaited();");
      // On a phone the card lies to both edges, and so does its outline; in the column it is a card.
      expect(code(file), file).toContain(file === PAGE ? "<CardOutline whole={!wide} />" : "<CardOutline />");
      expect(code(file), file).toContain("<TrayOutline />");
    }
    // Asked and not answered is an answer: the name the device knows stands then.
    expect(code("lib/profile/myCard.ts")).toContain("return card === null && !gone;");
    // A save in the editor is on the card before the page behind it is drawn.
    expect(code(EDITOR).match(/rememberMyCard\(/g)?.length).toBeGreaterThanOrEqual(3);
  });

  it("draws the patron saint with his icon, his feast and the way to change him", () => {
    expect(code("components/profile/PatronSaintPicker.tsx")).toContain("<PatronSelect choice={shown} tray waiting={!ready} />");
    const chooser = code("components/profile/PatronChooser.tsx");
    expect(chooser).toContain('size={tray ? "sm" : "xs"}');
    // The row is one height, a saint chosen or not, so the outline's height is the tray's.
    expect(chooser).toContain("<NonePlate tray={tray} />");
    expect(chooser).toContain('{t("saints.feastLabel")} <FeastDays days={[chosen.feast]} />');
  });

  it("draws the card from Community's own pieces, the whole of it the way into its editor", () => {
    const card = code(CARD);
    expect(card).toContain('import { ProfileFoot, ProfileHead, profileSurface, surfaceClass } from "@/components/community/profile/ProfileHead";');
    expect(card).toMatch(/<ProfileHead\s+profile=\{card\}\s+size=\{whole \? "full" : "card"\}\s+nameAs="p"/);
    // The one button's own ground is the card, so a tap anywhere on it opens the editor.
    expect(card).toContain('className="ui-quiet ui-on after:absolute after:inset-0 after:z-10"');
    expect(card).toContain('const EDIT = "/account/profile/edit";');
    expect(card.match(/href=\{EDIT\}/g)).toHaveLength(1);
  });

  it("leaves one Edit, so the editor begins with the name and saves it where it always was", () => {
    const editor = code(EDITOR);
    expect(editor.indexOf('id="pe-name"')).toBeGreaterThan(0);
    expect(editor.indexOf('id="pe-name"')).toBeLessThan(editor.indexOf('id="pe-handle"'));
    expect(editor).toContain("await saveDisplayName(name);");
    // Both places a name is read from, and an error from either is thrown, never swallowed.
    const writer = code("lib/profile/displayName.ts");
    expect(writer).toContain("supabase.auth.updateUser({ data: { display_name: name } })");
    expect(writer).toMatch(/\.from\("profiles"\)\s*\.update\(\{ display_name: name,/);
    expect(writer.match(/throw new Error\(/g)).toHaveLength(3);
  });

  it("sets the card's name and status in the app's own sans, wherever the card stands", () => {
    expect(code("components/community/profile/ProfileHead.tsx")).not.toMatch(/font-serif|\bitalic\b/);
    expect(/\.pf-name \{([^}]*)\}/.exec(read("components/community/profile/profile.css"))?.[1]).toContain("font-family: var(--font-sans);");
  });
});
