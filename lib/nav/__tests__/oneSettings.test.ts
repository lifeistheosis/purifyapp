// One Settings: the You tab keeps the reader's own rows and one door, and
// everything about the account and the app is behind that door, once.
//
// What a reader would notice if this broke: the You tab's list growing back
// into eleven rows under the word "Account", three of them leading into each
// other ("Account and security" to a dashboard of four tabs, "Settings" to a
// screen whose last group led back into the dashboard, and "Export your
// library" in all three). The owner said of that list on his own phone,
// 2026-10-13: "there is technically 3 sections that all have similar names.
// profile, settings, account. like it needs to be even more simplified. if
// you have to delete sections and add them into one then do that".
//
// This reads the source. How the two screens are drawn in a built app is
// section 28 of scripts/export-walk.mjs.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { getMessages } from "@/lib/i18n";

const root = join(__dirname, "..", "..", "..");
const read = (path: string) => readFileSync(join(root, path), "utf8").replace(/\r\n/g, "\n");
/** A file's code without its notes, so a note about the old list is not read as the list. */
const code = (path: string) =>
  read(path)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");

const YOU = "components/mobile/YouMobile.tsx";
/** The Ladder at the top of the You tab (1.8, note 71), where the reader stands. */
const YOU_HERO = "components/you/YouHero.tsx";
/** The reader's own name on it (1.8), the one account screen it opens; signed out, Sign in. */
const YOU_NAME = "components/you/YouIdentity.tsx";
const SETTINGS = "components/settings/SettingsClient.tsx";
const SIGNED = "app/(app)/account/(signed)";

describe("the You tab's rows", () => {
  const you = code(YOU);
  const list = you.slice(you.indexOf("const settings: YouRow[] = [];"), you.indexOf("const hero ="));

  it("are the reader's own things, and one door", () => {
    const hrefs = [...list.matchAll(/href: "([^"]+)"/g)].map((m) => m[1]);
    // 1.8, note 71 (the owner's pick A of r3-25): Sign in left the list for
    // the name's place on the Ladder, and the Purify Premium row went, the
    // pill in the bar being the subscription's one door (refinement 3).
    // 1.9, build 93 note 9: the journal and the Florilegium, always there,
    // lead the reader's own rows (lib/journal/__tests__/waysIn.test.ts).
    // 2.0 (his word, 2026-11-29): Your rule and Prayer campaigns went from this list; the names a reader
    // carries are said on Prayers' own door to their rule (components/prayers/NamesYouCarry.tsx).
    // 2.0 (a reader's review, relayed by the owner on 2026-12-03, and his yes to the drawing): Your
    // books leads them, every book of the Fathers begun, each where it was left (app/(app)/reading/books).
    expect(hrefs).toEqual(["/account/eikon-box", "/reading/books", "/journal", "/florilegium", "/settings"]);
  });

  it("name the subscription nowhere: the pill in the bar is its one door", () => {
    expect(you).not.toMatch(/"\/pricing"|"\/premium"|Purify Premium|plusAndProSyncCollections/);
  });

  it("are all the rows there are: the reader's name above them is the one other door", () => {
    // 1.8: the reader's own name and picture, at the top, open their Profile,
    // the one account screen that is about who they are. Profile keeps its
    // row in Settings too; nothing else of the account is named on You.
    // Signed out, Sign in stands in the name's place (note 71).
    expect(you).toMatch(/<YouHero who=\{reader\}>/);
    expect(code(YOU_HERO)).toMatch(/<YouIdentity who=\{who\} \/>/);
    const name = code(YOU_NAME);
    expect([...name.matchAll(/href="([^"]+)"/g)].map((m) => m[1])).toEqual(["/signin?next=/account", "/account/profile"]);
  });

  it("name no account screen, nothing about Purify, and do not sign out", () => {
    for (const gone of [
      "/account/profile",
      "/account/security",
      "/account/data",
      "/account/sessions",
      "/account/export",
      "/account/developer",
      "/privacy",
      "/support",
      "/whats-new",
      "/about",
      "/signout",
    ]) {
      expect(you.includes(`"${gone}"`), gone).toBe(false);
    }
  });

  it("end on the one door, under the bar every tab wears, loading or loaded", () => {
    // Until 1.7 the same door stood in this screen's header as well, a gear
    // the other tabs did not have. In 1.7 every tab took one bar
    // (MobileHeader), the same things on its right on all five (the owner,
    // 2026-10-16), so the door is the list's last row, and only there.
    expect(you.match(/<MobileHeader\b/g)).toHaveLength(2);
    // Without the flame: You's own streak row says it (2.1, round 12, 1).
    expect(you.match(/<MobileHeader titleKey="nav\.you" streak=\{false\} \/>/g)).toHaveLength(2);
    for (const gone of ["SettingsDoor", "data-settings-door", "trailing=", "extra="]) {
      expect(you.includes(gone), gone).toBe(false);
    }
    const hrefs = [...list.matchAll(/href: "([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs.at(-1)).toBe("/settings");
    expect(hrefs.filter((h) => h === "/settings")).toHaveLength(1);
  });

  it("have no heading over them", () => {
    // It said "Account" signed in and "Settings" signed out, over rows that
    // were neither.
    expect(you.includes('t("nav.account")')).toBe(false);
    expect(you.slice(you.lastIndexOf("data-you-rows")).includes("MobileSectionLabel")).toBe(false);
  });
});

describe("the one Settings", () => {
  const source = code(SETTINGS);
  const hrefsOf = (name: string) => {
    const at = source.indexOf(`function ${name}(`);
    expect(at, name).toBeGreaterThan(-1);
    const end = source.indexOf("\nfunction ", at + 10);
    return [...source.slice(at, end).matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  };

  it("keeps its groups in this order, every setting of a choice or two on the page itself (2.3, his notes 10 and 11)", () => {
    const body = source.slice(source.indexOf("function Body("), source.indexOf("function useLive("));
    const page = body.slice(body.lastIndexOf("return ("));
    const drawn = [...page.matchAll(/<((?:[A-Z][A-Za-z]*)?Section)\b(?: id="([a-z]+)")?/g)].map((m) => m[2] ?? m[1]);
    expect(drawn).toEqual([
      "FirstSection", // the account or Sign in, Notifications, Your space, Language
      "reading",
      "text", // under Reading: the verse, its size, its face, the Greek
      "prayers", // the English a reader prays in, traditional or modern
      "calendar",
      "DeviceSection",
      "DiscordSection", // the desktop app alone
      "AboutSection",
      "TestersSection", // 1.8, admins alone: lib/onboarding/__tests__/testers.test.ts
    ]);
    // A page of its own is for what fills one.
    expect(body).toMatch(/if \(part === "account"\)\s*return \(\s*<>\s*<AccountSection reader=\{reader\} \/>\s*\{signedIn \? <SignOutSection \/> : null\}/);
    expect(body).toContain('if (part === "space") return <SpaceSection />;');
    expect(body).toContain('if (part === "storage") return <StorageSection />;');
  });

  it("opens every account screen from one row, and nothing twice", () => {
    expect(hrefsOf("FirstSection")).toEqual(["/account/notifications"]);
    expect(hrefsOf("SignedOutRows")).toEqual(["/signin?next=/settings"]);
    // "/plan" for a reader who holds Plus or Pro alone: the door the phone's bar held as a pill until 2.1.
    expect(hrefsOf("AccountSection")).toEqual(["/account/profile", "/account/security", "/plan"]);
    expect(hrefsOf("DeviceSection")).toEqual(["/account/export"]);
    expect(hrefsOf("AboutSection")).toEqual(["/privacy", "/support", "/whats-new", "/wrapped", "/about", "/account/developer"]);
    // Purify 2026 Wrapped (N85) from the day it opens, and in a build for Ven's own phone: components/wrapped/.
    expect(source).toMatch(/\{wrapped \? <LinkRow href="\/wrapped"/);
    expect(hrefsOf("SignOutSection")).toEqual(["/signout", "/account/data#danger"]);
    const all = [...source.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(all).size).toBe(all.length);
  });

  it("uses only words the catalog already had", () => {
    const keys = [
      "settings.account",
      "common.signIn",
      // "common.optional" stood under Sign in until build 95 note 19 took it away (his yes, 2026-11-13).
      "account.tabs.profile",
      "account.tabs.security",
      "settings.notifications",
      "settings.showSupporterMark",
      "settings.showSupporterMarkHint",
      "settings.storage",
      "settings.export",
      "settings.exportHint",
      "account.deleteAccount",
      "settings.eyebrow",
      "footer.privacy",
      "nav.supportPurify",
      "nav.whatsNew",
      "nav.about",
      "ui.developer",
      "common.signOut",
    ];
    const en = getMessages("en");
    for (const key of keys) {
      expect(en[key], key).toBeTruthy();
      expect(source.includes(`t("${key}")`), key).toBe(true);
    }
  });

  it("draws Testers mode only once the server has said the reader is an admin", () => {
    // The list of admins never reaches the screen: the section asks
    // /api/admin/whoami (lib/admin/useIsAdmin.ts) and draws nothing until it says yes.
    const at = source.indexOf("function TestersSection(");
    const testers = source.slice(at, source.indexOf("\nfunction ", at + 10));
    expect(testers).toMatch(/const admin = useIsAdmin\(signedIn\);/);
    expect(testers).toMatch(/if \(!admin\) return null;/);
    expect(source).not.toMatch(/ADMIN_EMAILS|adminEmails|isAdminEmail/);
    expect(code("lib/admin/useIsAdmin.ts")).toMatch(/apiFetch\("\/api\/admin\/whoami"/);
  });

  it("is named once on a phone", () => {
    // The bar says Settings; the large heading under it is the desktop's.
    const page = code("app/(app)/settings/page.tsx");
    // Back the way the reader came, Account as the floor (1.8): a fixed
    // address here and on Account sent each back to the other.
    expect(page).toMatch(/<MobileTopBar titleKey="settings\.title" back backFallback="\/account" \/>/);
    expect(page).toMatch(/<header className="mb-10 hidden md:block native-md-hidden">/);
  });
});

describe("the account's screens on a phone", () => {
  it("each exist, under the one gate", () => {
    for (const screen of ["profile", "security", "notifications", "data", "sessions"]) {
      expect(existsSync(join(root, SIGNED, screen, "page.tsx")), screen).toBe(true);
    }
  });

  it("each wear a bar with their own name and a way back to their row", () => {
    const bar = code("components/account/AccountTopBar.tsx");
    // Profile has two ways in from 1.8 (its row, and the reader's name on the
    // You tab), so its way back is the way the reader came, with its row as
    // the floor.
    expect(bar.includes(`{ path: "/account/profile", titleKey: "account.tabs.profile", back: "/settings", came: true }`)).toBe(true);
    expect(bar).toMatch(/if \(screen\.came\) return <MobileTopBar [^>]*\bback backFallback=\{screen\.back\}/);
    // Security has two ways in from 1.9 (build 98 note 11): its row, and the row at Profile's
    // foot that holds the account's facts. It goes back the way the reader came, as Profile does.
    expect(bar.includes(`{ path: "/account/security", titleKey: "account.tabs.security", back: "/settings", came: true }`)).toBe(true);
    for (const [path, titleKey, back] of [
      ["/account/notifications", "settings.notifications", "/settings"],
      ["/account/data", "account.tabs.data", "/settings"],
      ["/account/sessions", "account.tabs.sessions", "/account/security"],
    ]) {
      expect(bar.includes(`{ path: "${path}", titleKey: "${titleKey}", back: "${back}" }`), path).toBe(true);
    }
    const layout = code(`${SIGNED}/layout.tsx`);
    expect(layout).toMatch(/<AccountTopBar \/>/);
    expect(layout.includes("<MobileTopBar")).toBe(false);
  });

  it("have no tabs: those are the desktop dashboard's", () => {
    // They stand in the left column, which is the website's from 768 px alone (his note 31).
    const frame = code("components/account/AccountFrame.tsx");
    const column = frame.slice(frame.indexOf("{wide ? ("), frame.indexOf("</aside>"));
    expect(frame).toContain("const wide = useColumn();");
    expect(column).toContain("<AccountTabs />");
    expect(column).toMatch(/"native-md-hidden hidden",/);
    expect(frame.match(/<AccountTabs \/>/g)).toHaveLength(1);
    expect(code("components/account/useColumn.ts")).toContain("!isNativeClient() && window.matchMedia(WIDE).matches");
    const layout = code(`${SIGNED}/layout.tsx`);
    expect(layout).toContain("<AccountFrame>{children}</AccountFrame>");
    expect(layout).not.toContain("<AccountTabs");
  });

  it("give each thing one home", () => {
    // Data is what is synced, the reader's data and the danger zone. What
    // has another home on a phone is the desktop's only.
    const data = code(`${SIGNED}/data/page.tsx`);
    expect(data).toMatch(
      /<div className="hidden md:contents native-md-hidden"[^>]*>\s*<ProfileSettings \/>\s*<PushOptIn \/>\s*<AlertSwitches \/>\s*<EmailPreferences \/>\s*<\/div>/,
    );
    expect(data).not.toContain("PatronSaintPicker");
    // Reminders, the Church's own days and the other alerts beside them (N55), and email: the Notifications screen.
    expect(code(`${SIGNED}/notifications/page.tsx`)).toMatch(/<NotificationsScreen \/>/);
    const notifications = code("components/notifications/NotificationsScreen.tsx");
    expect(notifications).toMatch(/<PushOptIn \/>\s*<ChurchDays[^>]*\/>\s*<AlertSwitches[^>]*\/>\s*<EmailPreferences[^>]*\/>/);
    // The patron saint: the Profile screen, on a phone; the left column, beside every section, on a computer.
    expect(code("components/profile/ProfileTabClient.tsx")).toMatch(/\{wide \? null : \(\s*<div className="space-y-4 md:hidden native-md-block">\s*\{awaited \? \(\s*outlines\s*\) : \(\s*<>\s*<ReaderCard whole \/>\s*<KeepTray \/>\s*<\/>\s*\)\}/);
    expect(code("components/account/AccountFrame.tsx").match(/<KeepTray \/>/g)).toHaveLength(1);
    expect(code("components/profile/KeepTray.tsx")).toContain("<PatronSaintPicker />");
    // Where the account is signed in: under Security, on a phone.
    expect(code("components/account/security/SecurityTabClient.tsx")).toMatch(/<div className="mt-9 md:hidden native-md-block"[^>]*>\s*<ProfileDevices \/>/);
  });

  it("keep the id the Delete account row opens", () => {
    expect(code("components/profile/ProfileDanger.tsx")).toMatch(/<Section id="danger"/);
  });
});

describe("Security (2.3, his note 40: \"full security design revamp\")", () => {
  const dir = "components/account/security";
  const page = code(`${dir}/SecurityTabClient.tsx`);

  it("is groups of rows: how this account signs in, where it is signed in, who is kept out, and its facts", () => {
    const order = ["<EmailRow ", "<PasswordRow ", "<ConnectedRows ", "<ProfileDevices />", "<SignOutEverywhereRow />", "<BlockedRow />", "<MutedRow />", "<AccountFacts />"].map((p) => page.indexOf(p));
    expect(order.every((at) => at > 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("has no form standing open: each thing a reader changes is asked for in a sheet of its own", () => {
    for (const [file, form] of [["EmailRow", 'id="new-email"'], ["PasswordRow", "<PasswordInput"]] as const) {
      const src = code(`${dir}/${file}.tsx`);
      const sheet = src.slice(src.indexOf("<Sheet"), src.indexOf("</Sheet>"));
      expect(sheet, file).toContain("<form onSubmit={submit}");
      expect(src.indexOf(form), file).toBeGreaterThan(src.indexOf("<Sheet"));
    }
    // A linked account with no password has one way in; its row leads to the same sheet.
    expect(page).toContain("onSetPassword={() => setPassword(true)}");
  });

  it("changes nothing of what each does: the old password is asked first, and a change of address needs both links", () => {
    const password = code(`${dir}/PasswordRow.tsx`);
    expect(password.indexOf("signInWithPassword({")).toBeGreaterThan(0);
    expect(password.indexOf("signInWithPassword({")).toBeLessThan(password.indexOf("updateUser({"));
    expect(password).toContain('supabase.rpc("mark_password_set")');
    expect(code(`${dir}/SignOutEverywhereRow.tsx`)).toContain("signOutEverywhere(createClient().auth, isNativeClient())");
    expect(code("components/profile/ProfileDevices.tsx")).toContain("await expectOk(res);");
    // Lifting a block asks first; a mute does not.
    expect(code(`${dir}/BlockedRow.tsx`)).toContain("onClick={() => setConfirming(b)}");
    expect(code(`${dir}/MutedRow.tsx`)).not.toContain("ConfirmDialog");
  });
});

describe("the search", () => {
  it("opens each account screen where its row does", () => {
    const corpus = code("lib/search/buildCorpus.ts");
    // Your account is a page of its own from 2.1 (round 12, 7).
    for (const href of ["/settings/account", "/account/profile", "/account/security", "/account/notifications", "/account/export"]) {
      expect(corpus.includes(`href: "${href}"`), href).toBe(true);
    }
    // Notifications are not "on the Data tab" any more.
    expect(corpus.includes('href: "/account/data"')).toBe(false);
  });
});
