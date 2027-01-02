// Prayer campaigns launch in 1.9 without pictures.
//
// His word, 2026-11-11 at about 14:43 UTC: "So this is the plan. We're gonna
// fully launch campaign in version 1.9. In version 1.9.1, we'll include those
// extra legal additions." So campaigns open to every reader in 1.9 with no
// picture anywhere, and pictures come in 1.9.1 with what they wait for
// (docs/1.9-build/OWNER-STEPS.md: P1 the automatic check's key, P2 NCMEC,
// P4 PhotoDNA, P5 the first real picture). A planned feature of 1.9.1, by
// his word, and not a fault of 1.9.
//
// P2 is asked of him now all the same, beside P3 (the arbiter, 2026-11-11
// about 15:28 UTC): the registration is about pictures readers add, and
// readers already add a profile picture, a banner and a Kitchen photo.
//
// What a reader would notice if this broke: a way to add a picture in 1.9; a
// store build with the pictures' controls asleep in it; or a line that
// speaks of a picture no 1.9 campaign can have. A creator taking a campaign
// down was told "The picture is deleted with it" until that day.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { PICTURES_IN_STORE_BUILDS, julyCampaignRoutes } from "@/lib/campaigns/flags";
import { CAMPAIGN_PARTS } from "@/lib/campaigns/parts";
import en from "@/lib/i18n/messages/en.json";
import { CAMPAIGNS_FREE_KEY, FREE_KEYS } from "@/lib/premium/planWords";
import { CURRENT_VERSION } from "@/lib/whatsNew/version";

import { waitingParts } from "../../../scripts/lib/waiting-words.mjs";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");
/** Every file of the screens that a reader is shown campaigns on. */
const SCREENS = ["components/campaigns", "components/community/pray"].flatMap((dir) => readdirSync(join(process.cwd(), dir)).filter((f) => /\.tsx?$/.test(f)).map((f) => `${dir}/${f}`));
const words = en as Record<string, string>;
const PICTURE = /picture|photo|image/i;

describe("pictures are off everywhere in 1.9", () => {
  it("both switches are off for as long as the app's version is 1.9 or 2.0: the server's, and the store builds' own", () => {
    // 1.9.1 was to turn them on by his word, with its own steps and its own
    // test. That word has not come, and 2.0 keeps them off: whether pictures
    // come in 2.0 or after is his call (docs/plans/v2.0/SCOPE.md, D6). A
    // release that turns them on says so here, with its own test.
    const off = (["1.9", "2.0"] as string[]).includes(CURRENT_VERSION);
    expect(off ? CAMPAIGN_PARTS.pictures : false).toBe(false);
    expect(off ? PICTURES_IN_STORE_BUILDS : false).toBe(false);
  });

  it("off is off on the server: each of the pictures' routes answers 404 before it reads anything, and no picture can be reported", () => {
    const route = read("app/api/campaigns/[id]/pictures/route.ts");
    expect(route.match(/if \(!campaignPart\("pictures"\)\) return NOT_FOUND\(\);/g)).toHaveLength(3);
    expect(read("app/api/campaigns/[id]/report/route.ts")).toContain('if (picture && !campaignPart("pictures"))');
  });

  it("July's own way to send a campaign's picture is closed with the rest of July's routes", () => {
    expect(julyCampaignRoutes()).toBe(false);
    expect(read("app/api/campaigns/image/route.ts")).toMatch(/async function handlePOST\(req: Request\) \{\s*if \(!julyCampaignRoutes\(\)\) \{\s*return NextResponse\.json\(\{ error: "Not found\." \}, \{ status: 404 \}\);/);
  });

  it("the screens draw nothing of pictures, and ask for none", () => {
    // Since 2.1 a request stands under its icon alone (his Yes of 2026-12-26): what drew its pictures is mounted by no screen.
    expect(SCREENS.filter((file) => !file.endsWith("/CampaignPictures.tsx") && /<CampaignPictures\b|useCampaignPictures\(/.test(read(file)))).toEqual([]);
    // The rule about pictures stands among the rules only while pictures are on.
    const rules = read("components/campaigns/CampaignRules.tsx");
    expect(rules).toContain('const pictures = useCampaignPart("pictures");');
    expect(rules).toMatch(/pictures \? \[\.\.\.RULES\.slice\(0, PICTURES_RULE_AFTER\), PICTURES_RULE, /);
  });
});

describe("no line a reader is shown in 1.9 speaks of a campaign's picture", () => {
  // The pictures' own lines: drawn only by the pictures' part, its sheet, its report and its rule,
  // each of which stands only while the server says pictures are on; and July's take-down line,
  // kept for a campaign that has a picture.
  const OWN = [/^campaigns\.pictures?[A-Z]?/, /^campaigns\.err\.picture/, /^campaigns\.report\.picture/, /^campaigns\.rules\.pictures$/, /^campaigns\.takeDownConfirm$/];

  it("every campaign line that names a picture is one of the pictures' own", () => {
    const naming = Object.keys(words).filter((k) => /^(?:campaigns|prayNew)\./.test(k) && PICTURE.test(words[k]));
    const stray = naming.filter((k) => !OWN.some((own) => own.test(k)));
    expect(stray).toEqual([]);
    // And the pictures' own lines are in the pictures' own files: no other campaign screen says one.
    for (const file of SCREENS) {
      if (["CampaignPictures.tsx", "CampaignRules.tsx", "CampaignReportSheet.tsx", "CampaignModeration.tsx"].some((own) => file.endsWith(`/${own}`))) continue;
      const source = read(file);
      for (const key of naming) expect(source, `${file} says ${key}`).not.toContain(`"${key}"`);
    }
  });

  // Before 2026-11-11 July's line was said to every creator: "The picture is deleted with it".
  it("taking a request down: whoever asked is asked in words that name none", () => {
    const page = read("components/community/pray/PrayerPage.tsx");
    const asked = page.slice(page.indexOf('open={confirm === "takeDown"}'));
    expect(asked.slice(0, asked.indexOf("/>"))).toContain('description={t("prayNew.takeDownNote")}');
    expect(words["prayNew.takeDownNote"]).toBe("It is deleted for good, and those who pray for it no longer see it.");
    for (const key of ["prayNew.takeDown", "prayNew.takeDownNote"]) expect(words[key], key).not.toMatch(PICTURE);
    // July's line is said by no screen: a request has no picture any more.
    expect(SCREENS.filter((file) => read(file).includes("campaigns.takeDownConfirm"))).toEqual([]);
  });

  it("that line is in every language the app has, once its words have come", () => {
    const dir = join(process.cwd(), "lib/i18n/messages");
    const catalogs = readdirSync(dir).filter((f) => f.endsWith(".json"));
    expect(catalogs).toHaveLength(21);
    if (waitingParts().includes("prayNew")) return;
    for (const file of catalogs.filter((f) => f !== "en.json")) {
      const note = (JSON.parse(readFileSync(join(dir, file), "utf8")) as Record<string, string>)["prayNew.takeDownNote"];
      expect(note, file).toBeTruthy();
      expect(note, file).not.toBe(words["prayNew.takeDownNote"]);
    }
  });
});

describe("the free plan's line and the Discover row read true with campaigns open and no pictures", () => {
  it("each names praying together and nothing else, and stands only where that is open to every reader", () => {
    expect(words[CAMPAIGNS_FREE_KEY]).toBe("Prayer Campaigns, prayed together");
    expect(words["community.prayTogether"]).toBe("Pray together");
    expect((FREE_KEYS as readonly string[]).includes(CAMPAIGNS_FREE_KEY)).toBe(true);
    expect(read("lib/premium/planWords.ts")).toContain("return FREE_KEYS.filter((k) => k !== CAMPAIGNS_FREE_KEY || campaignsEnabled());");
    expect(read("components/nav/DiscoverDropdown.tsx")).toContain('...(campaignsEnabled() ? [{ key: "campaigns", href: "/campaigns", label: "community.prayTogether" }] : []),');
    const plans = read("lib/premium/plans.ts");
    expect(plans).toContain('en: "Prayer Campaigns, prayed together",');
    expect(plans).toContain('de: "Gebetsaktionen, gemeinsam gebetet",');
  });
});

describe("his steps say the same", () => {
  const steps = read("docs/1.9-build/OWNER-STEPS.md");
  const pictures = steps.slice(steps.indexOf("### Pictures. For 1.9.1"), steps.indexOf("### 23. "));

  it("the pictures' own steps are for 1.9.1; the two that are not about campaigns alone are for now; nothing in 1.9 waits on the rest", () => {
    expect(pictures).toContain("fully launch campaign in version 1.9. In version 1.9.1, we'll include those\nextra legal additions.");
    expect(pictures.replace(/\s+/g, " ")).toContain("**Nothing in 1.9 waits on P1, P4 or P5.**");
    for (const step of ["P1", "P4", "P5"]) expect(pictures, step).toContain(`**${step} (for 1.9.1). `);
    expect(pictures).toContain("**P2 (now, when the arbiter says). NCMEC's CyberTipline");
    expect(pictures).toContain("**P3 (now, when the arbiter says). The Copyright Office");
    expect(pictures).not.toMatch(/\*\*P[1-5]\. /);
    // Why P2 is for now, in the steps' own words: readers already add pictures others see.
    expect(pictures.replace(/\s+/g, " ")).toContain("a profile picture, a profile banner (with Purify Plus) and a photo with a Kitchen review or recipe");
  });
});
