// Settings, Notifications in Settings' own lit panels (build 105 note 1, his word of 2026-12-05:
// "design could really be worked on"; his yes to the drawing about 19:55 UTC: "yes for all"). The
// drawing and each choice's reason are docs/plans/v2.0/notifications-redesign/. Every test here
// fails on the code before it, which drew three plain boxes with a grey caption over a paragraph.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

const read = (f: string) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const push = read("components/profile/PushOptIn.tsx");
const community = read("components/profile/CommunityPushSwitch.tsx");
const email = read("components/profile/EmailPreferences.tsx");

describe("the page is made of Settings' material", () => {
  it("draws each card as a lit panel of rows, never the old box", () => {
    for (const [name, src] of [["PushOptIn", push], ["CommunityPushSwitch", community], ["EmailPreferences", email]] as const) {
      expect(src, name).toMatch(/import \{ Row, Section(, Switch( as LitSwitch)?)? \} from "@\/components\/settings\/LitPanel";/);
      expect(src, name).not.toContain("rounded-md border border-paper/12 bg-paper/[0.03] p-5");
    }
  });

  it("asks every yes the same way: a switch, the reminders too", () => {
    // Each prayer is a row of its own, led by the sun and the evening lamp, with its switch, and its time while it is on.
    expect(push).toContain('{row("morning", <Sun size={18} />)}');
    expect(push).toContain('{row("evening", <Lampada size={18} />)}');
    expect(push).toContain('on={view.kind === "subscribed" && view.times[which] !== null}');
    expect(push).toContain("onChange={(next) => void turn(which, next)}");
    expect(push.match(/<Switch\b/g)).toHaveLength(1);
    expect(push).not.toContain('t("prayers.push.turnOn")');
    expect(push).not.toContain("<button");
    expect(community).toContain('<Row icon={<Bell size={18} />} label={t("profile.pushToggle")} description={t("profile.pushToggleHint")} control={card} sub={line ? t(line) : undefined} />');
  });

  it("leads each email list with a glyph that names it", () => {
    for (const glyph of ["productUpdates: <Church", "monthlyNote: <Book", "shopOffers: <Cart", "communityDigest: <ChatBubble", "releaseNews: <Bells"]) {
      expect(email, glyph).toContain(glyph);
    }
    expect(email).toContain("icon={GLYPH[row.key]}");
  });
});

describe("the line over the email lists is true, in every language", () => {
  it("says only what is so, and the old line (two lists, both off) is gone from every catalog", () => {
    expect(email).toContain('hint={t("email.prefs.hintLists")}');
    const dir = path.join(process.cwd(), "lib/i18n/messages");
    for (const f of fs.readdirSync(dir)) {
      const words = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as Record<string, string>;
      expect(words["email.prefs.hintLists"], f).toBeTruthy();
      expect(words["email.prefs.hintLists"], f).not.toMatch(/—/);
      expect(words["email.prefs.hint"], f).toBeUndefined();
    }
    const en = JSON.parse(read("lib/i18n/messages/en.json")) as Record<string, string>;
    expect(en["email.prefs.hintLists"]).toBe("Choose the emails you want. Each has a one-click unsubscribe. Email about your orders, your membership and your support messages is not affected.");
  });
});
