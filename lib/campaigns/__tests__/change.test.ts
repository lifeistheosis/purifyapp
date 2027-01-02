import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import en from "@/lib/i18n/messages/en.json";

/**
 * Editing a campaign, as its creator, whenever they open it (2.0). His word,
 * 2026-11-28: "allow me to edit my prayer campaign whenever i open it on pc
 * and mobile. allow me to change the photos and banner (photo and banner
 * only) (and description) (but not title) (the title stays locked when you
 * create the campaigna and ensure that is mentioned whenever you put in the
 * name of youer campaign)", and of an edit after a moderator's read: "stays
 * up updated but notification gets sent to mods anyways". In 1.9 (the notes,
 * section 33) only a waiting campaign's title, name and words could change.
 *
 * The rule itself, and everything the server holds, is in routes.test.ts
 * ("editing a campaign, as its creator, whenever they open it"). This file
 * holds the screens to the same rule, and the words.
 *
 * What would go wrong if this broke: a title changed after readers joined
 * it; a creator who cannot mend what they ask for; a sheet that opens with
 * the words of an hour ago and saves them over what stands now; or a
 * changed campaign the moderators never hear of.
 */

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8");

describe("the server's rule", () => {
  const server = read("lib/campaigns/server.ts");
  const fn = /export async function changeCampaign[\s\S]*?\n}\n/.exec(server)?.[0] ?? "";

  it("is its creator's at any time, on any campaign of theirs but one taken down or one of July's", () => {
    expect(server).toContain('return row.status !== "removed" && !isJulyRow(row);');
    expect(fn).toContain("if (!mayEdit(row)) return READ_ALREADY;");
  });

  it("never writes a title or who it prays for: they stay as they were started", () => {
    expect(fn).toContain('if (input.title !== undefined && input.title.trim() !== String(row.title ?? "")) return TITLE_LOCKED;');
    expect(fn).toContain('if (input.name !== undefined && input.name.trim() !== String(row.subject_name ?? "")) return NAME_LOCKED;');
    const written = [...new Set([...fn.matchAll(/update\.(\w+) =/g)].map((m) => m[1]))].sort();
    expect(written).toEqual(["details", "held_reason", "image_url", "updated_at"]);
  });

  it("asks again in the write itself while it waits, and a moderator who read it a moment ago is told of the change", () => {
    expect(fn).toContain('write = waiting ? write.eq("status", "held").like("held_reason", "new%") : write.neq("status", "removed");');
    expect(fn).toContain("if (!written || written.length === 0) return waiting && !again ? changeCampaign(admin, user, id, input, true) : NOT_THERE;");
  });

  it("tells the moderators of words changed after their read, with no reader behind the note", () => {
    expect(fn).toMatch(/if \(wordsChanged && !waiting\) \{\s*const \{ error: told \} = await admin\.from\("prayer_campaign_reports"\)\.insert\(\{\s*campaign_id: id,\s*reporter_id: null,/);
  });

  it("holds an account to a number of changes an hour", () => {
    expect(fn).toContain("if (!again && (await rateLimited(`campaign-change-user:${user.id}`, 3600, CHANGES_AN_HOUR))) {");
    expect(server).toMatch(/export const CHANGES_AN_HOUR = 20;/);
  });

  it("tells its creator alone that it can be edited, and the 1.9 apps' sheet where it waits", () => {
    expect(server).toContain("...(mine && mayEdit(row) ? { editable: true } : {}),");
    expect(server).toContain("...(mine && mayChange(row) ? { changeable: true } : {}),");
  });
});

describe("the screens", () => {
  const page = read("components/campaigns/CampaignPage.tsx");
  const sheet = read("components/campaigns/CampaignChangeSheet.tsx");

  it("offer Edit to its creator whenever the server says it can be edited", () => {
    expect(page).toContain('{campaign.editable || campaign.changeable ? <ButtonRow icon={<Pen size={17} />} label={t("campaigns.edit")} onClick={() => setSheet("change")} /> : null}');
    // The sheet itself is its creator's, mounted whatever the campaign's state: only the row above opens it.
    expect(page).toContain('{mine ? <CampaignChangeSheet open={sheet === "change"} campaign={campaign} onClose={closeChange} onDone={changed} onLate={heardLate} /> : null}');
    expect(page.match(/setSheet\("change"\)/g)).toHaveLength(1);
  });

  it("reach the same menu on a computer, where the phone's top bar is not drawn", () => {
    // On the website at 768px and wider the top bar with its ••• is hidden (MobileTopBar, md:hidden), and
    // until 2.0 no creator on a computer could reach Edit, End or anything of the menu, nor a reader Report.
    expect(page).toMatch(/<div data-campaign-menu-desktop="" className="pointer-events-auto absolute end-4 top-4 hidden md:block native-md-hidden">\s*<CampaignMenuButton \/>/);
  });

  it("read the campaign again once it is saved, so the page shows what the server holds", () => {
    const changed = /function changed\(message: string\) \{[\s\S]*?\n  \}/.exec(page)?.[0] ?? "";
    expect(changed).toContain("void fetchCampaign(campaign.id).then(");
    expect(changed).toContain("setCampaign(again.campaign)");
  });

  it("begin from the campaign as it stands each time the sheet opens", () => {
    expect(sheet).toMatch(/<Sheet open=\{open\}[^>]*>\s*<ChangeForm campaign=\{campaign\} onDone=\{onDone\} onLate=\{onLate\} \/>\s*<\/Sheet>/);
    expect(sheet).toContain('const [words, setWords] = useState(campaign.details ?? "");');
    expect(sheet).toContain("const [picture, setPicture] = useState(wearing);");
  });

  it("show its title, never as a field, and say that it stays", () => {
    expect(sheet).toContain('data-campaign-title-locked=""');
    expect(sheet).toContain('{t("campaigns.edit.titleStays")}');
    expect(sheet).not.toMatch(/id="campaign-change-(title|name)"/);
    expect(sheet).not.toMatch(/\btitle:\s|\bname:\s/);
  });

  it("offer the prayer book's icons in the journal's own picker, the chosen one edged, and send its kind's own as none", () => {
    expect(sheet).toContain('<div role="radiogroup" aria-labelledby="campaign-change-icon"');
    expect(sheet).toContain("{BANNER_ICONS.map((slug) => {");
    expect(sheet).toContain("aria-checked={picture === slug}");
    expect(sheet).toContain('picture === slug ? "border-ink" : "border-transparent"');
    expect(sheet).toContain("const banner = picture === campaignIcon(campaign.for_whom) ? null : picture;");
  });

  it("send nothing when nothing was changed", () => {
    expect(sheet).toContain('const same = words.trim() === (campaign.details ?? "") && picture === wearing;');
    expect(sheet).toContain("const ready = !same && !busy && !late;");
    expect(sheet).toContain("if (!ready) return;");
  });

  it("say which it was: read again as it is, while it waits, or shown at once", () => {
    expect(sheet).toContain('onDone(res.waiting ? t("campaigns.change.saved") : t("campaigns.edit.saved"));');
    expect(sheet).toMatch(/res\.code === "filtered"\) \{\s*setAskFiltered\(true\);/);
    expect(sheet).toContain("onConfirm={() => void save(true)}");
  });

  it("read the campaign again once a refused sheet is put away, and not while its line is being read", () => {
    const heard = /function heardLate\(\) \{[\s\S]*?\n  \}/.exec(page)?.[0] ?? "";
    expect(heard).toContain("readAgain.current = true;");
    expect(heard).not.toMatch(/fetchCampaign|setCampaign|setSheet/);
    const close = /function closeChange\(\) \{[\s\S]*?\n  \}/.exec(page)?.[0] ?? "";
    expect(close).toMatch(/setSheet\(null\);\s*if \(!readAgain\.current\) return;\s*readAgain\.current = false;\s*void fetchCampaign\(campaign\.id\)\.then\(/);
  });

  it("take the writer's own direction in its words, held to a campaign's own length", () => {
    const area = /<textarea\s+dir="auto"\s+id="campaign-change-words"[\s\S]*?\/>/.exec(sheet)?.[0] ?? "";
    expect(area).toContain("maxLength={WORDS_MAX}");
  });

  it("say where a campaign is named that its name stays as it was started", () => {
    const start = read("components/campaigns/StartCampaign.tsx");
    const field = /<input\s+dir="auto"\s+id="campaign-title-field"[\s\S]*?\/>/.exec(start)?.[0] ?? "";
    expect(field).toContain('aria-describedby="campaign-title-hint"');
    expect(start).toMatch(/<p id="campaign-title-hint"[^>]*>\s*\{t\("campaigns\.new\.titleLocked"\)\}/);
  });

  it("draw the icon its creator chose wherever a campaign's picture stands", () => {
    expect(page).toContain("getPrayerIcon(campaignPicture(campaign.for_whom, campaign.banner))");
    expect(read("components/campaigns/CampaignRow.tsx")).toContain("getPrayerIcon(campaignPicture(forWhom, banner))");
    expect(read("components/campaigns/PrayTogetherCampaigns.tsx")).toContain("getPrayerIcon(campaignPicture(c.forWhom, c.banner))");
    // The name carried takes the icon its page now shows.
    expect(page).toContain("updateCarried((list) => withBanner(list, campaign.id, campaign.banner ?? null))");
  });

  it("have their words in the catalog, with no em dash", () => {
    const words = en as Record<string, string>;
    for (const key of ["campaigns.edit", "campaigns.edit.note", "campaigns.edit.titleStays", "campaigns.edit.icon", "campaigns.edit.saved", "campaigns.new.titleLocked", "campaigns.change.saved", "campaigns.change.late"]) {
      expect(words[key], key).toBeTruthy();
      expect(words[key], key).not.toMatch(/[–—]/);
    }
    expect(words["campaigns.new.titleLocked"]).toMatch(/can't be changed/);
  });
});
