// "Come with me on Sunday": an invitation to a first Liturgy, sent to a friend as a picture and a link (2.1). What he
// would notice if this broke: an invitation to a Sunday that has passed, a picture with its words cut, or a link that
// opens nothing on the friend's phone.

import fs from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import en from "@/lib/i18n/messages/en.json";
import { LOCALES } from "@/lib/i18n/locales";
import { shareLink } from "@/lib/site";
import { INVITE_LOOK, INVITE_STYLE, invitation, inviteSunday } from "@/lib/parishes/invite";
import { DEFAULT_STYLE, SHAPE_ORDER, lookOf, planPicture, type Measure } from "@/lib/share/verseCard";

const ROOT = process.cwd();
const read = (f: string) => fs.readFileSync(path.join(ROOT, f), "utf8");
const messages = (code: string) => JSON.parse(read(`lib/i18n/messages/${code}.json`)) as Record<string, string>;
const CODES = LOCALES.map((l) => l.code);

describe("the Sunday a friend is invited to", () => {
  it("is the one coming, and on a Sunday the next, never one that has passed", () => {
    expect(inviteSunday("2026-12-24")).toBe("2026-12-27");
    expect(inviteSunday("2026-12-26")).toBe("2026-12-27");
    expect(inviteSunday("2026-12-27")).toBe("2027-01-03");
    expect(inviteSunday("2026-12-28")).toBe("2027-01-03");
  });
});

describe("the invitation", () => {
  it("names the day and the Liturgy, and carries the guide's own promise and its address", () => {
    const { words, caption } = invitation((k) => (en as Record<string, string>)[k], "en", "2026-12-24");
    expect(words).toEqual({ text: "Come with me on Sunday", reference: "Sunday, December 27", note: "The Divine Liturgy", lang: "en" });
    expect(caption).toBe(`Come with me on Sunday\n${en["start.liturgy.intro.calm"]}\n${shareLink("/start/first-liturgy")}`);
    expect(caption).toMatch(/\nhttps?:\/\/\S+\/start\/first-liturgy$/);
  });

  // Every letter taken at 0.62 of its size, wider than the app's sans is on average.
  const measure: Measure = (text, size) => [...text].length * size * 0.62;
  it.each(CODES)("is whole in every size, in %s, and says all of it in that language", (code) => {
    const t = (k: string) => messages(code)[k];
    const { words, caption } = invitation(t, code, "2026-12-24");
    for (const line of [words.text, words.reference, words.note]) expect(line, code).toBeTruthy();
    if (code !== "en") for (const k of ["invite.title", "invite.body", "invite.what"]) expect(t(k), `${code} ${k}`).not.toBe((en as Record<string, string>)[k]);
    expect(caption).not.toContain("undefined");
    for (const shape of SHAPE_ORDER) {
      const plan = planPicture(words, { ...DEFAULT_STYLE, ...INVITE_STYLE, look: INVITE_LOOK.id, shape }, { words: measure, reference: measure, note: measure });
      expect(plan, `${code} ${shape}`).not.toBeNull();
    }
  });

  it("opens over the church of Find a parish, whole above the words", () => {
    expect(lookOf(INVITE_LOOK.id)).toEqual(INVITE_LOOK);
    if (INVITE_LOOK.kind !== "icon") throw new Error("the invitation opens over a picture that stands whole");
    expect(fs.existsSync(path.join(ROOT, "public", INVITE_LOOK.src))).toBe(true);
  });

  it("stands on Find a parish, under the guide's own card, and its sheet is loaded on the tap", () => {
    const page = read("components/parishes/ParishFinderList.tsx");
    expect(page.indexOf('data-parish-guide=""')).toBeLessThan(page.indexOf("<InviteFriend />"));
    const card = read("components/parishes/InviteFriend.tsx");
    expect(card).toContain('openedByTap(() => import("@/components/share/PictureSheet")');
    expect(card).toContain("invitation(t, locale, dayOf(new Date()))");
    // A computer's browser can only save the picture: the message, with the guide's address, goes to the clipboard.
    expect(card).toMatch(/\n\s+carriesLink\n/);
    expect(read("components/share/PictureSheet.tsx")).toContain("const copied = carriesLink && (await putOnClipboard(caption).catch(() => false));");
  });
});
