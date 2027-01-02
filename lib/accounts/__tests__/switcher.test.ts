import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * The account switcher in Settings (2.0, his word of 2026-12-05, and his yes the same day: "E
 * with the website asking for the password at a switch, the apps one tap").
 *
 * What this file holds: the device's list of accounts and the sign-ins the apps keep for the
 * accounts not in use (kept as another account's takes its place, never at a sign-out, never on
 * the website); the one tap, which leaves the switch for the fresh start and changes nothing the
 * page can see; the website's way, through sign-out and the sign-in page with the email filled
 * in; what the guard does at a sign-in; and the places that wire it in (Settings, the sign-in
 * form, the sign-out page, the stores, the syncs, the root layout).
 */

const auth = vi.hoisted(() => ({ stopped: 0, unlinked: 0 }));
vi.mock("@/lib/supabase/client", () => ({
  createClient: () => ({ auth: { stopAutoRefresh: async () => void auth.stopped++, startAutoRefresh: async () => {} } }),
}));
vi.mock("@/lib/push/native", () => ({ unlinkNative: async () => void auth.unlinked++ }));

import { PENDING_KEY, RESTART_KEY, SWITCHED_KEY } from "@/lib/accounts/ownership";
import {
  LIST_KEY,
  SESSIONS_KEY,
  accountLabel,
  forgetAccount,
  keepSession,
  keptSession,
  noteStoreChange,
  rememberAccount,
  savedAccounts,
} from "@/lib/accounts/saved";
import { LEAVING_ATTR, addAccountHref, signInHref, signOutWay, switchTo, switchWay, webSwitchHref } from "@/lib/accounts/switch";
import { guardStep } from "@/components/accounts/AccountsGuard";
import { NATIVE_SESSION_KEY } from "@/lib/supabase/nativeStore";

import { MemoryStorage, cookieFor, nativeStoreFor } from "./memoryStorage";

const A = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const B = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const ROOT = process.cwd();
const code = (p: string) => readFileSync(join(ROOT, p), "utf8");

function device({ native, local = {}, cookie = "" }: { native: boolean; local?: Record<string, string>; cookie?: string }) {
  const localStorage = new MemoryStorage(local);
  const sessionStorage = new MemoryStorage();
  const attrs: Record<string, string> = {};
  const replaced: string[] = [];
  vi.stubGlobal("window", {
    localStorage: localStorage.asStorage,
    sessionStorage: sessionStorage.asStorage,
    dispatchEvent: () => true,
    addEventListener: () => {},
    removeEventListener: () => {},
    location: { replace: (to: string) => replaced.push(to), pathname: "/settings", search: "", hash: "" },
    ...(native ? { Capacitor: { isNativePlatform: () => true } } : {}),
  });
  vi.stubGlobal("localStorage", localStorage.asStorage);
  vi.stubGlobal("document", {
    cookie,
    documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v), removeAttribute: (k: string) => delete attrs[k] },
  });
  return { localStorage, sessionStorage, attrs, replaced };
}

afterEach(() => {
  vi.unstubAllGlobals();
  auth.stopped = 0;
  auth.unlinked = 0;
});

describe("the accounts on this device", () => {
  it("names each by its display name, else its email before the @", () => {
    expect(accountLabel({ id: A, email: "maria@example.com", user_metadata: { display_name: " Maria " } })).toEqual({
      id: A,
      name: "Maria",
      email: "maria@example.com",
    });
    expect(accountLabel({ id: B, email: "anna@example.com", user_metadata: {} })).toEqual({ id: B, name: "anna", email: "anna@example.com" });
  });

  it("keeps the list in the order accounts first signed in, brought up to date, never a token", () => {
    const { localStorage } = device({ native: false });
    rememberAccount({ id: A, name: "Maria", email: "maria@example.com" });
    rememberAccount({ id: B, name: "Anna", email: "anna@example.com" });
    rememberAccount({ id: A, name: "Maria K", email: "maria@example.com" });
    expect(savedAccounts().map((a) => a.name)).toEqual(["Maria K", "Anna"]);
    expect(localStorage.getItem(LIST_KEY)).not.toMatch(/token/);
    forgetAccount(A);
    expect(savedAccounts().map((a) => a.id)).toEqual([B]);
  });
});

describe("the sign-ins the apps keep", () => {
  it("keep the one in the store when another account's takes its place", () => {
    device({ native: true });
    noteStoreChange(nativeStoreFor(A, "r-newest"), nativeStoreFor(B));
    expect(keptSession(A)).toEqual(nativeStoreFor(A, "r-newest"));
    expect(keptSession(B)).toBeNull();
  });

  it("keep nothing at a sign-out, or when the same account's sign-in is refreshed", () => {
    device({ native: true });
    noteStoreChange(nativeStoreFor(A), []);
    noteStoreChange(nativeStoreFor(A), nativeStoreFor(A, "r-2"));
    expect(keptSession(A)).toBeNull();
  });

  it("never keep the account whose sign-in is in the store", () => {
    device({ native: true });
    keepSession(B, nativeStoreFor(B));
    noteStoreChange(nativeStoreFor(A), nativeStoreFor(B));
    expect(keptSession(B)).toBeNull();
    expect(keptSession(A)).not.toBeNull();
  });

  it("are never kept on the website, and a forgotten account's goes with it", () => {
    const web = device({ native: false });
    keepSession(A, nativeStoreFor(A));
    noteStoreChange(nativeStoreFor(A), nativeStoreFor(B));
    expect(web.localStorage.getItem(SESSIONS_KEY)).toBeNull();
    device({ native: true });
    keepSession(A, nativeStoreFor(A));
    forgetAccount(A);
    expect(keptSession(A)).toBeNull();
  });

  it("are kept in the apps' store by the Supabase client, before the new sign-in is written", () => {
    const client = code("lib/supabase/client.ts");
    const setAll = client.slice(client.indexOf("setAll("), client.indexOf("export function createClient"));
    expect(setAll.indexOf("noteStoreChange(before, after)")).toBeGreaterThan(-1);
    expect(setAll.indexOf("noteStoreChange(before, after)")).toBeLessThan(setAll.indexOf("writeNativeStore(after)"));
  });
});

describe("a switch", () => {
  it("in the apps is one tap when the account's sign-in is kept, else the sign-in page with its email", () => {
    device({ native: true, local: { [SESSIONS_KEY]: JSON.stringify({ [B]: nativeStoreFor(B) }) } });
    expect(switchWay({ id: B, name: "Anna", email: "anna@example.com" })).toEqual({ tap: true });
    expect(switchWay({ id: A, name: "Maria", email: "maria@example.com" })).toEqual({
      tap: false,
      href: "/signin?email=maria%40example.com&next=%2Fsettings",
    });
    expect(addAccountHref()).toBe("/signin?next=%2Fsettings");
  });

  it("on the website signs out first, keeping the account on the list, then asks for the password", () => {
    device({ native: false, cookie: cookieFor(A) });
    const way = switchWay({ id: B, name: "Anna", email: "anna@example.com" });
    expect(way).toEqual({ tap: false, href: webSwitchHref("anna@example.com") });
    const q = new URLSearchParams(webSwitchHref("anna@example.com").split("?")[1]);
    expect(q.get("switch")).toBe("1");
    expect(q.get("next")).toBe(signInHref("anna@example.com"));
    expect(addAccountHref()).toBe(webSwitchHref(null));
    // Signed out already: straight to the sign-in page.
    device({ native: false });
    expect(switchWay({ id: B, name: "Anna", email: "anna@example.com" })).toEqual({ tap: false, href: signInHref("anna@example.com") });
  });

  it("the one tap leaves the switch for the fresh start and changes nothing this page can see", async () => {
    const live = JSON.stringify(nativeStoreFor(A));
    const kept = JSON.stringify({ [B]: nativeStoreFor(B) });
    const { localStorage, sessionStorage, attrs, replaced } = device({
      native: true,
      local: { [NATIVE_SESSION_KEY]: live, [SESSIONS_KEY]: kept, "purify:journal": "of A" },
    });
    expect(await switchTo({ id: B, name: "Anna", email: "anna@example.com" })).toBe(true);
    expect(JSON.parse(localStorage.getItem(PENDING_KEY) as string)).toEqual({ id: B, store: nativeStoreFor(B) });
    expect(localStorage.getItem(NATIVE_SESSION_KEY)).toBe(live);
    expect(localStorage.getItem(SESSIONS_KEY)).toBe(kept);
    expect(localStorage.getItem("purify:journal")).toBe("of A");
    expect(localStorage.getItem(SWITCHED_KEY)).toBe("1");
    expect(sessionStorage.getItem(RESTART_KEY)).toBe(B);
    expect(attrs[LEAVING_ATTR]).toBe("");
    expect(auth.stopped).toBe(1);
    expect(auth.unlinked).toBe(1);
    expect(replaced).toEqual(["/"]);
  });

  it("the one tap with no kept sign-in, or no room to leave it, changes nothing and says so", async () => {
    const { localStorage, replaced } = device({ native: true });
    expect(await switchTo({ id: B, name: "Anna", email: "anna@example.com" })).toBe(false);
    expect(localStorage.length).toBe(0);
    const kept = JSON.stringify({ [B]: nativeStoreFor(B) });
    const full = new MemoryStorage({ [SESSIONS_KEY]: kept }, SESSIONS_KEY.length + kept.length + 10);
    vi.stubGlobal("window", { localStorage: full.asStorage, location: { replace: (to: string) => replaced.push(to) }, Capacitor: { isNativePlatform: () => true } });
    expect(await switchTo({ id: B, name: "Anna", email: "anna@example.com" })).toBe(false);
    expect(full.getItem(PENDING_KEY)).toBeNull();
    expect(replaced).toEqual([]);
  });

  it("a sign-out says whether it is a switch, and lands only on a path of this site, in the apps on Today", () => {
    expect(signOutWay("", false)).toEqual({ switching: false, landing: "/" });
    expect(signOutWay(`?switch=1&next=${encodeURIComponent("/signin?next=/settings")}`, false)).toEqual({
      switching: true,
      landing: "/signin?next=/settings",
    });
    expect(signOutWay("?next=//evil.example", false).landing).toBe("/");
    expect(signOutWay("?next=https://evil.example", false).landing).toBe("/");
    expect(signOutWay("?switch=1&next=/settings", true)).toEqual({ switching: true, landing: "/" });
  });
});

describe("the guard at a sign-in", () => {
  it("names the first account the owner, starts again once for another, and never loops", () => {
    expect(guardStep(null, A, null)).toBe("adopt");
    expect(guardStep(A, A, null)).toBeNull();
    expect(guardStep(A, B, null)).toBe("restart");
    expect(guardStep(A, B, A)).toBe("restart");
    expect(guardStep(A, B, B)).toBeNull();
  });

  it("is the first listener made, and never moves the device's things under a page itself", () => {
    const frame = code("components/layout/RootFrame.tsx");
    const inside = frame.slice(frame.indexOf("<MessagesProvider"));
    expect(inside.indexOf("<AccountsGuard />")).toBeGreaterThan(-1);
    expect(inside.indexOf("<AccountsGuard />")).toBeLessThan(inside.indexOf("<AppThemeController"));
    const guard = code("components/accounts/AccountsGuard.tsx");
    // reconcileOwner only to name the first owner, with no sessionStorage to clear: nothing is moved away here.
    expect(guard.match(/reconcileOwner\(/g)?.length).toBe(1);
    expect(guard).toMatch(/if \(step === "adopt"\) \{[\s\S]*?reconcileOwner\(window\.localStorage, user\.id, null\)/);
  });

  it("runs the pre-paint before every other pre-paint script", () => {
    const layout = code("app/layout.tsx");
    const body = layout.slice(layout.indexOf("<body"));
    expect(body.indexOf("__html: ACCOUNTS_PREPAINT")).toBeGreaterThan(-1);
    expect(body.indexOf("__html: ACCOUNTS_PREPAINT")).toBeLessThan(body.indexOf("__html: THEME_PREPAINT"));
  });
});

describe("nothing of one account reaches another", () => {
  it("every sync asks whose the device's things are first", () => {
    const gate = /deviceMatchesAccount\(\)/;
    const canSync = code("lib/entitlements/client.ts");
    expect(canSync.slice(canSync.indexOf("export async function canSync"), canSync.indexOf("export type PremiumTier"))).toMatch(
      /if \(!deviceMatchesAccount\(\)\) return false;/,
    );
    const prayers = code("lib/prayers/sync.ts");
    for (const fn of ["pushAllLocalPrayerState", "syncPrayersFromServer"]) {
      const at = prayers.indexOf(`export async function ${fn}`);
      expect(prayers.slice(at, at + 300), fn).toMatch(/if \(!deviceMatchesAccount\(\)\) return;/);
    }
    const bridge = code("components/profile/ProfilePrefsBridge.tsx");
    expect(bridge.match(gate)?.length ?? 0).toBeGreaterThan(0);
    expect(bridge.match(/deviceMatchesAccount\(\)/g)?.length).toBe(2);
    expect(code("lib/catechism/progressSync.ts")).toMatch(/!deviceMatchesAccount\(\)\) return;/);
    expect(code("lib/sync/gate.ts")).toMatch(/return canSync\(\);/);
  });
});

describe("where the switcher is wired in", () => {
  const settings = code("components/settings/SettingsClient.tsx");
  const section = settings.slice(settings.indexOf("function AccountSection("), settings.indexOf("\nfunction ", settings.indexOf("function AccountSection(") + 10));
  const rows = settings.slice(settings.indexOf("function AccountRows("), settings.indexOf("\nfunction ", settings.indexOf("function AccountRows(") + 10));

  it("Settings draws the accounts first, signed in and signed out", () => {
    expect(section.match(/<AccountRows current=/g)?.length).toBe(1);
    // Signed out the accounts kept here stand over Sign in: on Your account's page, and at the head of Settings.
    expect(settings).toMatch(/function SignedOutRows\(\) \{[\s\S]*?<AccountRows current=\{null\} \/>\s*<LinkRow href="\/signin\?next=\/settings"/);
    expect(settings.match(/<SignedOutRows \/>/g)?.length).toBe(2);
    expect(section.indexOf("<AccountRows current={{")).toBeLessThan(section.indexOf('href="/account/profile"'));
    // The email stands once, on the account's own row, not again under Profile.
    expect(section).not.toMatch(/description=\{reader\.email/);
  });

  it("the account in use is ticked, with words for a screen reader; the others switch; then Add account", () => {
    expect(rows).toMatch(/<span role="img" aria-label=\{t\("settings\.accountInUse"\)\}/);
    expect(rows).toMatch(/const way = switchWay\(target\);/);
    expect(rows).toMatch(/await switchTo\(target\)/);
    expect(rows).toMatch(/router\.push\(signInHref\(target\.email\)\)/);
    expect(rows).toMatch(/href=\{addAccountHref\(\)\} icon=\{[\s\S]{0,80}<Plus size=\{20\} \/>[\s\S]{0,20}\} label=\{t\("settings\.addAccount"\)\}/);
    expect(rows).toMatch(/disabled=\{busy\}/);
  });

  it("the sign-in form fills in the email it is asked for, and stands aside when the app starts again", () => {
    const form = code("components/auth/SignInForm.tsx");
    expect(form).toMatch(/const email = typed \?\? emailAsked\(search\);/);
    const submit = form.slice(form.indexOf("async function submit"));
    expect(submit.indexOf("if (restartPending()) return;")).toBeGreaterThan(-1);
    expect(submit.indexOf("if (restartPending()) return;")).toBeLessThan(submit.indexOf("router.push(target)"));
  });

  it("a sign-out takes the account off the list, unless it is a switch", () => {
    const page = code("app/(auth)/signout/page.tsx");
    expect(page).toMatch(/if \(!switching\) \{\s*const leaving = readLocalSessionUser\(\)\?\.id;\s*if \(leaving\) forgetAccount\(leaving\);/);
    expect(page).toMatch(/window\.location\.assign\(landing\)/);
  });

  it("a deleted account leaves the list, and the device's things are no one's again", () => {
    const danger = code("components/profile/ProfileDanger.tsx");
    expect(danger).toMatch(/forgetAccount\(leaving\);\s*releaseOwner\(leaving\);/);
  });

  it("the page goes and comes softly, never leaving a stacking context, and at once with reduced motion", () => {
    const css = code("app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).toMatch(/html\[data-account-leaving\] body \{[^}]*opacity: 0;[^}]*transition: opacity 240ms var\(--ease-house\);/);
    expect(css).toMatch(/html\[data-account-switched\] body \{\s*animation: account-in 420ms var\(--ease-house\) backwards;/);
    expect(css).toMatch(/html\[data-motion="reduce"\]\[data-account-leaving\] body \{\s*transition: none;/);
    expect(css).toMatch(/html\[data-motion="reduce"\]\[data-account-switched\] body \{\s*animation: none;/);
  });

  it("its two lines are in every language, with no em dash", () => {
    const dir = join(ROOT, "lib/i18n/messages");
    const locales = ["ar", "bg", "de", "el", "en", "es", "fil", "fr", "hu", "id", "it", "ka", "ne", "pl", "pt", "ro", "ru", "sr", "tr", "uk", "ur"];
    for (const l of locales) {
      const m = JSON.parse(readFileSync(join(dir, `${l}.json`), "utf8")) as Record<string, string>;
      for (const k of ["settings.accountInUse", "settings.addAccount"]) {
        expect(m[k], `${l} ${k}`).toBeTruthy();
        expect(m[k], `${l} ${k}`).not.toMatch(/—/);
      }
    }
  });
});
