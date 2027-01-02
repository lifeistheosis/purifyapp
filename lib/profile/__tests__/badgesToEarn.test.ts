// The fifty, 31 (his yes of 2026-12-14): a profile showed only the badges held, so nobody knew what else
// there was. On a reader's own profile, the badges their practice can still earn stand after the held ones,
// quiet, each saying what earns it; the team's and the standing badges are never offered.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { EARNED_BADGES, stillToEarn, type BadgeId } from "../badges";
import { cardOf } from "../myCard";
import type { MyProfile } from "../publicProfile";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("the badges still to earn", () => {
  const medals = read("components/community/profile/ProfileBadges.tsx");

  it("offers the earnable ones alone, after the held ones, on the reader's own profile", () => {
    expect(EARNED_BADGES).toContain("streak_7");
    expect(EARNED_BADGES).not.toContain("team");
    expect(medals).toContain("const badges: EarnedBadge[] = [...held0, ...toEarn.map((id) => ({ id, since: null }))];");
    expect(read("components/community/profile/ProfileViewer.tsx")).toContain("{mine ? <MyMedalCase badges={profile.badges} /> : <MedalCase badges={profile.badges} />}");
    expect(read("components/community/profile/SharedProfile.tsx")).toContain("<MedalCase badges={profile.badges} />");
    expect(stillToEarn([])).toEqual(EARNED_BADGES);
  });

  it("never calls still to earn what the reader holds: a shorter run of days, a badge kept off the profile, a private one's", () => {
    // The website sends the longest run alone: a reader of forty days was told that seven were not yet earned.
    expect(stillToEarn(["streak_40"])).toEqual(["psalter", "gospels", "lent", "first_share", "streak_100"]);
    expect(stillToEarn(["streak_7"])).toEqual(["psalter", "gospels", "lent", "first_share", "streak_40", "streak_100"]);
    expect(stillToEarn(["streak_100", "psalter"])).toEqual(["gospels", "lent", "first_share"]);
    // What they hold is their own card's to say, which every answer about themselves brings.
    const all = [{ id: "verified", since: null }, { id: "psalter", since: "2026-11-02" }, { id: "streak_40", since: null }] as const;
    const card = cardOf({ badges: [all[0]], allBadges: all } as unknown as MyProfile);
    expect(card.holds).toEqual(["verified", "psalter", "streak_40"]);
    expect(cardOf(card).holds).toEqual(card.holds);
    expect(medals).toMatch(/stillToEarn\(\[\.\.\.badges\.map\(\(b\) => b\.id\), \.\.\.holds\]\)/);
    expect(stillToEarn(["verified" as BadgeId, ...(card.holds ?? [])])).toEqual(["gospels", "lent", "first_share", "streak_100"]);
  });

  it("draws them quiet, and says what earns each and that it is not yet earned", () => {
    expect(medals).toContain('lit={on && !notYet(b.id)} className={notYet(b.id) ? "opacity-40" : undefined}');
    expect(medals).toContain('!notYet(b.id) && "text-ink"');
    expect(medals).toContain('{notYet(b.id) ? <span className="ui-caption mt-2 block">{t("profile.badgeToEarn")}</span> : null}');
    const en = JSON.parse(read("lib/i18n/messages/en.json")) as Record<string, string>;
    expect(en["profile.badgeToEarn"]).toBe("Not yet earned");
    expect(en["profile.badgeAbout.streak_7"]).toMatch(/seven days in a row/);
  });
});
