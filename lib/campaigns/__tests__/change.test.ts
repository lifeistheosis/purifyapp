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
  const page = read("components/community/pray/PrayerPage.tsx");
  const menu = read("components/community/pray/PrayerMenu.tsx");
  const sheet = read("components/campaigns/CampaignChangeSheet.tsx");

  it("offer the change to its creator whenever the server says it can be edited", () => {
    const row = /\{campaign\.editable \|\| campaign\.changeable \? <ButtonRow [^\n]*/.exec(menu)?.[0] ?? "";
    expect(row).toContain('label={t("prayNew.edit")}');
    expect(row).toContain("onClick={onChange}");
    // In its creator's half of the menu, and nowhere else in it.
    expect(menu.indexOf("{mine ? (")).toBeLessThan(menu.indexOf("campaign.editable"));
    expect(menu.indexOf("campaign.editable")).toBeLessThan(menu.indexOf("onClick={onReport}"));
    expect(menu).toContain("const mine = campaign.mine === true;");
    expect(page).toContain('onChange={() => setSheet("change")}');
    expect(page.match(/setSheet\("change"\)/g)).toHaveLength(1);
    // The sheet itself is mounted for its creator alone, whatever the campaign's state: only the row above opens it.
    expect(page).toMatch(/\{campaign\.mine \? \(\s*<>\s*<CampaignChangeSheet\s+open=\{sheet === "change"\}/);
  });

  it("reach the same menu on a computer, where the phone's top bar is not drawn", () => {
    // On the website at 768px and wider the top bar with its three dots is hidden (MobileTopBar, md:hidden), and
    // until 2.0 no creator on a computer could reach Edit, End or anything of the menu, nor a reader Report.
    const button = page.split("\n").find((line) => line.includes('data-pray-menu=""')) ?? "";
    expect(button).toContain('onClick={() => setSheet("menu")}');
    expect(button).toContain('aria-label={t("bible.moreActions")}');
    // Off a phone's page and out of the apps, where the bar has the three dots: each thing once on a screen.
    const name = /\bpray-[\w-]*more\b/.exec(button)?.[0];
    const css = read("components/community/pray/pray.css").replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ");
    expect(css).toMatch(new RegExp(`\\.${name} \\{ display: none; \\}`));
    expect(css).toMatch(new RegExp(`@media \\(min-width: 768px\\) \\{ html:not\\(\\.is-native\\) [^{}]*\\.${name} \\{ display: flex; \\}`));
  });

  it("read the campaign again once it is saved, so the page shows what the server holds", () => {
    expect(page).toMatch(/onDone=\{\(said\) => \{\s*setSheet\(null\);\s*say\(said\);\s*reread\(\);\s*\}\}/);
    const reread = /reread: \(\) => \{[\s\S]*?\n    \},/.exec(read("components/community/pray/usePrayer.ts"))?.[0] ?? "";
    expect(reread).toContain("void fetchCampaign(id).then(");
  });

  it("begin from the campaign as it stands each time the sheet opens", () => {
    expect(sheet).toMatch(/<Sheet open=\{open\}[^>]*>\s*<ChangeForm campaign=\{campaign\} onDone=\{onDone\} onLate=\{onLate\} \/>\s*<\/Sheet>/);
    expect(sheet).toContain('const [words, setWords] = useState(campaign.details ?? "");');
    expect(sheet).toContain("const [picture, setPicture] = useState(wearing);");
  });

  it("show who it is for, never as a field, and say that it stays", () => {
    expect(sheet).toContain('data-campaign-title-locked=""');
    expect(sheet).toContain("{calledFor(campaign.subject_name, campaign.title, t)}");
    expect(sheet).toContain('{t("campaigns.edit.titleStays")}');
    expect(sheet).not.toMatch(/id="campaign-change-(title|name)"/);
    expect(sheet).not.toMatch(/\btitle:\s|\bname:\s/);
  });

  it("offer the prayer book's icons in the journal's own picker, the chosen one edged, and send its need's own as none", () => {
    expect(sheet).toContain('<div role="radiogroup" aria-labelledby="campaign-change-icon"');
    // The prayer book's, and the need's own before them where it is not one of those (lib/campaigns/need.ts; need.test.ts).
    expect(sheet).toContain("const icons = needChoices(need);");
    expect(sheet).toContain("{icons.map((icon) => (");
    expect(sheet).toContain("aria-checked={picture === icon}");
    expect(sheet).toContain('picture === icon ? "border-ink" : "border-transparent"');
    expect(sheet).toContain("const banner = picture === iconOfNeed(need) ? null : picture;");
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
    expect(page).toMatch(/onLate=\{\(\) => \{\s*late\.current = true;\s*\}\}/);
    expect(page).toMatch(/onClose=\{\(\) => \{\s*setSheet\(null\);\s*if \(late\.current\) reread\(\);\s*late\.current = false;\s*\}\}/);
  });

  it("take the writer's own direction in its words, held to a campaign's own length", () => {
    const area = /<textarea\s+dir="auto"\s+id="campaign-change-words"[\s\S]*?\/>/.exec(sheet)?.[0] ?? "";
    expect(area).toContain("maxLength={WORDS_MAX}");
  });

  it("say where the name is given that it stays as it was asked", () => {
    const start = read("components/community/pray/AskPage.tsx");
    expect(start).toMatch(/<Field part="name" id="ask-name" [^>]*hint=\{t\("prayNew\.nameHint"\)\}/);
    const field = /<input\s+dir="auto"\s+id="ask-name"[\s\S]*?\/>/.exec(start)?.[0] ?? "";
    expect(field).toContain('aria-describedby="ask-name-hint"');
    expect(start).toMatch(/<p id=\{`\$\{id\}-hint`\}[^>]*>\s*\{hint\}/);
  });

  it("draw the icon its creator chose wherever somebody who is asked for stands", () => {
    // One rule for every place: the icon that was chosen, or its need's (lib/campaigns/need.ts).
    expect(page).toContain("const need = { forWhom: campaign.for_whom, kind: campaign.intention, banner: campaign.banner ?? null };");
    expect(page).toContain("const icon = needWhole(needIcon(need));");
    const list = read("lib/campaigns/boardList.ts");
    expect(list).toContain("icon: needIcon({ forWhom: c.for_whom, kind: c.intention, banner: c.banner }),");
    expect(list).toContain("banner: page ? page.banner : c.banner })");
    expect(read("components/community/pray/PersonRow.tsx")).toContain("src={needRow(person.icon)}");
    // The name carried takes the icon and the need its page now shows.
    expect(page).toContain("updateCarried((list) => withBanner(list, id, banner, intention))");
  });

  it("have their words in the catalog, with no em dash", () => {
    const words = en as Record<string, string>;
    for (const key of ["prayNew.edit", "prayNew.editNote", "prayNew.nameHint", "prayNew.late", "campaigns.edit.titleStays", "campaigns.edit.icon", "campaigns.edit.saved", "campaigns.change.saved"]) {
      expect(words[key], key).toBeTruthy();
      expect(words[key], key).not.toMatch(/[–—]/);
    }
    expect(words["prayNew.nameHint"]).toMatch(/can't be changed/);
  });
});
