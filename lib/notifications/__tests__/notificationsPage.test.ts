// Settings, Notifications on the one design (N55: "smart, few and easy to control"). Each prayer is a window on the hour
// its reminder comes at, with its time and its switch in it; each alert and each email list is a row pressed whole. What
// stood there before (three lit panels of rows with a glyph each, build 105 note 1) is held by nothing any more.

import fs from "node:fs";
import path from "node:path";

import { createElement as h, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const shell = vi.hoisted(() => ({ native: false, ios: false, opened: [] as string[] }));
vi.mock("@/lib/platform/native", async (real) => ({
  ...(await real<typeof import("@/lib/platform/native")>()),
  isNativeClient: () => shell.native,
  isIOSClient: () => shell.ios,
}));
vi.mock("@/lib/widget/bridge", () => ({ openNotificationSettings: async () => void shell.opened.push("android") }));

import { Blocked } from "@/components/notifications/Blocked";
import { PrayerTile } from "@/components/notifications/PrayerTile";
import { SwitchRow } from "@/components/notifications/SwitchRow";
import { LOCALES } from "@/lib/i18n/locales";
import { openPhoneSettings } from "@/lib/push/phoneSettings";
import { rowLine } from "@/lib/push/alerts";

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const count = (html: string, what: RegExp) => html.match(what)?.length ?? 0;

const tile = (o: Partial<ComponentProps<typeof PrayerTile>> = {}) =>
  renderToStaticMarkup(
    h(PrayerTile, { which: "morning", name: "Morning prayer", time: "07:00", locale: "en", on: true, known: true, coming: false, waiting: false, disabled: false, onTurn: () => {}, onTime: async () => {}, ...o }),
  );

describe("a prayer's tile", () => {
  it("on: its time is the field itself, drawn as the reader's language writes it, on the hour's drawing", () => {
    const html = tile();
    expect(html).toMatch(/class="hour-tile" data-prayer="morning" data-on="true"/);
    expect(html).toMatch(/role="switch" aria-checked="true" aria-label="Morning prayer"/);
    expect(html).toMatch(/<input type="time" step="600" aria-label="Morning prayer" class="hour-field" value="07:00"\/>/);
    // What is drawn is not read out a second time: the field says it.
    expect(html).toMatch(/<span aria-hidden="true" class="hour-clock">7:00<small>AM<\/small><\/span>/);
    expect(html).toContain("/today/morning.v2.webp");
    expect(tile({ which: "evening" })).toContain("/today/evening.v2.webp");
  });

  it("off: the time it would come at, to be read and not to be changed", () => {
    const html = tile({ on: false, time: "21:30" });
    expect(html).not.toContain("data-on");
    expect(html).not.toContain("<input");
    expect(html).toMatch(/<p class="hour-time"><span class="hour-clock">9:30<small>PM<\/small><\/span><\/p>/);
    expect(html).toMatch(/role="switch" aria-checked="false"/);
  });

  it("says neither while nothing is known, stands between the two on its way, and is pressed by nobody meanwhile", () => {
    expect(tile({ on: false, known: false, waiting: true })).toMatch(/aria-busy="true" aria-disabled="true"[^>]*data-unread="true"/);
    expect(tile({ on: false, coming: true })).toMatch(/aria-busy="true" aria-disabled="true"[^>]*data-coming="true"/);
    // Not read yet, but kept from the last visit: shown as it was left, its field waiting.
    expect(tile({ waiting: true })).toMatch(/<input type="time"[^>]* disabled=""/);
  });

  it("never says that it is on where this device can have no reminders", () => {
    expect(tile({ on: false, disabled: true })).toMatch(/<button[^>]* disabled=""/);
  });
});

describe("a row that is a switch", () => {
  const row = (o: Partial<ComponentProps<typeof SwitchRow>> = {}) => renderToStaticMarkup(h(SwitchRow, { name: "Shop", line: "New pieces", on: false, onTurn: () => {}, ...o }));

  it("is one thing to press, named by its name and told by its line", () => {
    const html = row({ on: true });
    expect(count(html, /role="switch"/g)).toBe(1);
    expect(count(html, /<button/g)).toBe(1);
    const [, name, line] = /aria-labelledby="([^"]+)" aria-describedby="([^"]+)"/.exec(html) ?? [];
    expect(html).toContain(`<span id="${name}">Shop</span>`);
    expect(html).toContain(`<small id="${line}">New pieces</small>`);
    expect(html).toMatch(/<span aria-hidden="true" class="ui-switch" data-on="true"><\/span>/);
  });

  it("says why a tap did not take in place of its line", () => {
    const html = row({ said: "Try again" });
    expect(html).toMatch(/<small id="[^"]+" class="text-red">Try again<\/small>/);
    expect(html).not.toContain("New pieces");
  });
});

describe("when none of them can be turned on", () => {
  it("gives a phone's reader the way to its settings, and a browser's the place to look", () => {
    const phone = renderToStaticMarkup(h(Blocked, { why: "denied", native: true }));
    expect(phone).toMatch(/>notices\.blocked<\/p>.*>notices\.allow<\/p>.*<button[^>]*>notices\.openSettings<\/button>/);
    const web = renderToStaticMarkup(h(Blocked, { why: "denied", native: false }));
    expect(web).toMatch(/>notices\.blockedBrowser<\/p>.*>notices\.allowBrowser<\/p>/);
    expect(web).not.toContain("<button");
    // In the device's words where it can have none at all.
    expect(renderToStaticMarkup(h(Blocked, { why: "unsupported", native: true }))).toContain("onboard.reminders.unsupported");
    expect(renderToStaticMarkup(h(Blocked, { why: "unsupported", native: false }))).toContain("ui.yourBrowserDoesNotSupport");
  });

  it("says the same short in the row that was tapped, and any other line as it is", () => {
    expect(rowLine("onboard.reminders.blockedPhone")).toBe("notices.blocked");
    expect(rowLine("ui.notificationsAreBlockedAtThe")).toBe("notices.blockedBrowser");
    expect(rowLine("profile.followFailed")).toBe("profile.followFailed");
  });

  it("opens the phone's own page: an iPhone by its address, Android by our bridge, a browser nothing", async () => {
    const place = { href: "" };
    vi.stubGlobal("window", { location: place });
    await openPhoneSettings();
    expect([place.href, shell.opened]).toEqual(["", []]);
    shell.native = true;
    await openPhoneSettings();
    expect([place.href, shell.opened]).toEqual(["", ["android"]]);
    shell.ios = true;
    await openPhoneSettings();
    expect([place.href, shell.opened]).toEqual(["app-settings:", ["android"]]);
    vi.unstubAllGlobals();
  });

  it("finds the page of notifications on Android 8 and newer, and the app's own before it", () => {
    const java = read("android/app/src/main/java/net/purifyapp/purify/widget/WidgetBridgePlugin.java");
    const way = java.slice(java.indexOf("public void openNotificationSettings(PluginCall call)"));
    expect(java).toMatch(/@PluginMethod\s*public void openNotificationSettings\(PluginCall call\)/);
    expect(way).toMatch(/SDK_INT >= Build\.VERSION_CODES\.O\) \{\s*settings = new Intent\(Settings\.ACTION_APP_NOTIFICATION_SETTINGS\);\s*settings\.putExtra\(Settings\.EXTRA_APP_PACKAGE, context\.getPackageName\(\)\);/);
    expect(way).toMatch(/\} else \{\s*settings = new Intent\(Settings\.ACTION_APPLICATION_DETAILS_SETTINGS\);/);
    expect(read("lib/widget/bridge.ts")).toContain("await (await loadPlugin())?.api.openNotificationSettings();");
  });
});

describe("Feasts and fasts", () => {
  const row = read("components/notifications/ChurchDays.tsx");

  it("stands in a test build alone until his priest has read the words, in the app's start as on the page", () => {
    expect(row).toContain("return CHURCH_DAYS_HERE ? <Days {...props} /> : null;");
    expect(read("lib/notifications/churchDaysKept.ts")).toContain("export const CHURCH_DAYS_HERE: boolean = TEST_BUILD;");
    // A build without them starts it for one thing alone: to take back what a test build laid (lib/push/__tests__/churchDays.test.ts).
    expect(read("components/native/NativeBridge.tsx")).toContain('if (TEST_BUILD || churchDaysKept()) void import("@/lib/push/churchDays").then((m) => m.startChurchDays()).catch(() => {});');
    expect(read("lib/push/churchDays.ts")).toContain("if (!CHURCH_DAYS_HERE) return takeBack();");
  });

  it("promises what the phone does: the day before, at the hour it is laid for", () => {
    expect(row).toContain('{endsOnce(t("notices.daysWhen", { time: clockLine(`${SAID_AT}:00`, locale) }))}');
    for (const { code } of LOCALES) {
      const words = JSON.parse(read(`lib/i18n/messages/${code}.json`)) as Record<string, string>;
      expect(words["notices.daysWhen"], code).toMatch(/\{time\}/);
      expect(words["notices.daysNext"], code).toMatch(/\{name\}/);
      expect(words["notices.daysWhen"], code).not.toMatch(/\d/);
    }
  });
});

describe("the page's own stylesheet", () => {
  const css = read("components/notifications/notifications.css").replace(/\/\*[\s\S]*?\*\//g, "");

  it("takes each color from the look, by its role", () => {
    for (const [, value] of css.matchAll(/(?:^|[;{\s])(?:background|color|border-color|outline)\s*:\s*([^;]+);/g)) {
      expect(value.trim(), value).toMatch(/^(none|(2px solid )?var\(--(ink|quiet|accent|card|fill|ground)\))$/);
    }
    // Black stands in the masks alone, where it is no color: how much of the drawing is seen.
    expect(css.replace(/(-webkit-)?mask-image:[^;]+;/g, "")).not.toMatch(/#[0-9a-f]{3,8}\b|rgb|hsl|oklch/i);
  });

  it("moves by opacity and place alone, from the reader's first tap, and not with motion off", () => {
    for (const [, what] of css.matchAll(/transition:\s*([^;]+);/g)) expect(what).toMatch(/^(none|(opacity|transform) 320ms var\(--ease-house\)(, (opacity|transform) 320ms var\(--ease-house\))?)$/);
    for (const [, selector] of css.matchAll(/([^{}]+)\{[^{}]*transition:/g)) expect(selector, selector).toContain("[data-live]");
    expect(css).toMatch(/:where\(\[data-motion="reduce"\]\) \.hour-pair\[data-live\]/);
  });
});
