// Feasts and fasts with no account (N55; docs/plans/update-notes/test-builds/check-130.md, 11). The phone says them by
// itself, so whoever holds it has to reach their switch: turned on and then signed out, the phone went on saying them,
// Settings had no row for notifications, and the page's own address led to sign in.

import fs from "node:fs";
import path from "node:path";

import { createElement as h, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const now = vi.hoisted(() => ({ testBuild: true, native: true, reader: null as { id: string } | null, alone: false, at: "/account/notifications" }));
vi.mock("@/lib/build/testBuild", () => ({
  get TEST_BUILD() {
    return now.testBuild;
  },
}));
vi.mock("@/lib/platform/native", async (real) => ({ ...(await real<typeof import("@/lib/platform/native")>()), isNativeClient: () => now.native }));
vi.mock("@/lib/supabase/localSession", () => ({ readLocalSessionUser: () => now.reader }));
vi.mock("next/navigation", () => ({ usePathname: () => now.at }));
vi.mock("@/components/account/AccountAuthGate", () => ({ AccountAuthGate: ({ children }: { children: ReactNode }) => h("main", { "data-gate": "" }, children) }));
// A page drawn to text knows no phone (the hook's answer for the server), so what the page does with the answer is asked with the answer given.
vi.mock("@/lib/notifications/withoutAccount", async (real) => ({ ...(await real<typeof import("@/lib/notifications/withoutAccount")>()), useDaysAlone: () => now.alone }));
const part = (name: string) => (props: { alone?: boolean }) => h("i", { "data-part": name, "data-alone": props.alone ? "" : undefined });
vi.mock("@/components/notifications/ChurchDays", () => ({ ChurchDays: part("days") }));
vi.mock("@/components/profile/PushOptIn", () => ({ PushOptIn: part("prayers") }));
vi.mock("@/components/profile/AlertSwitches", () => ({ AlertSwitches: part("alerts") }));
vi.mock("@/components/profile/EmailPreferences", () => ({ EmailPreferences: part("email") }));

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const parts = (html: string) => [...html.matchAll(/data-part="([a-z]+)"/g)].map((m) => m[1]);

beforeEach(() => {
  vi.resetModules();
  Object.assign(now, { testBuild: true, native: true, reader: null, alone: false, at: "/account/notifications" });
});

describe("who has the days alone", () => {
  const ask = async () => (await vi.importActual<typeof import("@/lib/notifications/withoutAccount")>("@/lib/notifications/withoutAccount")).daysAlone();

  it("a phone with nobody signed in, in a build that has them", async () => {
    expect(await ask()).toBe(true);
  });

  it("nobody else: a reader who is signed in, a browser, a build without them", async () => {
    now.reader = { id: "u" };
    expect(await ask()).toBe(false);
    now.reader = null;
    now.native = false;
    expect(await ask()).toBe(false);
    now.native = true;
    now.testBuild = false;
    vi.resetModules();
    expect(await ask()).toBe(false);
  });

  it("never the page as the server drew it, which the phone's first drawing has to match", () => {
    expect(read("lib/notifications/withoutAccount.ts")).toContain("return useSyncExternalStore(noSubscribe, daysAlone, () => false);");
  });
});

describe("the gate of the account's screens", () => {
  const draw = async () => {
    const { AccountScreenGate } = await import("@/components/account/AccountScreenGate");
    return renderToStaticMarkup(h(AccountScreenGate, null, "the page"));
  };

  it("leaves Notifications open to them, and nothing else", async () => {
    now.alone = true;
    expect(await draw()).toBe("the page");
    now.at = "/account/notifications/";
    expect(await draw()).toBe("the page");
    for (const at of ["/account/profile", "/account/security", "/account/data", "/account/sessions", "/account/eikon-box", "/account/notifications/more", "/account/notificationsx"]) {
      now.at = at;
      expect(await draw(), at).toBe('<main data-gate="">the page</main>');
    }
  });

  it("is the same gate as before for everybody else", async () => {
    expect(await draw()).toBe('<main data-gate="">the page</main>');
    expect(read("app/(app)/account/(signed)/layout.tsx")).toMatch(/<AccountScreenGate>\s*<AccountFrame>\{children\}<\/AccountFrame>\s*<\/AccountScreenGate>/);
  });
});

describe("the page", () => {
  const draw = async () => {
    const { NotificationsScreen } = await import("@/components/notifications/NotificationsScreen");
    return renderToStaticMarkup(h(NotificationsScreen));
  };

  it("holds the days, and the way to sign in for the rest", async () => {
    now.alone = true;
    const html = await draw();
    expect(parts(html)).toEqual(["days"]);
    // With no tiles over it, the row says itself that the phone lets nothing through.
    expect(html).toContain('data-part="days" data-alone=""');
    expect(html).toMatch(/<a [^>]*href="\/signin\?next=\/account\/notifications"[^>]*>.*common\.signIn.*settings\.notificationsHint.*<\/a>/);
  });

  it("holds all four with an account, and asks nobody to sign in", async () => {
    const html = await draw();
    expect(parts(html)).toEqual(["prayers", "days", "alerts", "email"]);
    expect(html).not.toContain("/signin");
    expect(html).not.toContain("data-alone");
  });
});

it("Settings has its row for them too, told by what the page holds", () => {
  const settings = read("components/settings/SettingsClient.tsx");
  const first = settings.slice(settings.indexOf("function FirstSection("), settings.indexOf("function SignedOutRows("));
  expect(first).toMatch(/\{signedIn \|\| daysAlone \? \(\s*<LinkRow\s*href="\/account\/notifications"/);
  expect(first).toContain('description={daysAlone ? t("discover.tile.calendarBlurb") : notifications}');
});
