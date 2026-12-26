// The fifty, 31 (his yes of 2026-12-14): a profile showed only the badges held, so nobody knew what else
// there was. On a reader's own profile, the badges their practice can still earn stand after the held ones,
// quiet, each saying what earns it; the team's and the standing badges are never offered.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { EARNED_BADGES } from "../badges";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("the badges still to earn", () => {
  const medals = read("components/community/profile/ProfileBadges.tsx");

  it("offers the earnable ones alone, after the held ones, on the reader's own profile", () => {
    expect(EARNED_BADGES).toContain("streak_7");
    expect(EARNED_BADGES).not.toContain("team");
    expect(medals).toContain("const badges: EarnedBadge[] = toEarn ? [...held0, ...EARNED_BADGES.filter((id) => !earned.has(id)).map((id) => ({ id, since: null }))] : held0;");
    expect(read("components/community/profile/ProfileViewer.tsx")).toContain("<MedalCase badges={profile.badges} toEarn={mine} />");
    expect(read("components/community/profile/SharedProfile.tsx")).toContain("<MedalCase badges={profile.badges} />");
  });

  it("draws them quiet, and says what earns each and that it is not yet earned", () => {
    expect(medals).toContain('lit={on && !notYet(b.id)} className={notYet(b.id) ? "opacity-40" : undefined}');
    expect(medals).toContain('notYet(b.id) ? "text-paper/60" : "text-paper/90"');
    expect(medals).toContain('{notYet(b.id) ? <span className="mt-0.5 block font-sans text-caption text-paper/60">{t("profile.badgeToEarn")}</span> : null}');
    const en = JSON.parse(read("lib/i18n/messages/en.json")) as Record<string, string>;
    expect(en["profile.badgeToEarn"]).toBe("Not yet earned");
    expect(en["profile.badgeAbout.streak_7"]).toMatch(/seven days in a row/);
  });
});
