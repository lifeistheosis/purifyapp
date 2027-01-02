"use client";

import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Sheet } from "@/components/ui/Sheet";
import { changeCampaignWords } from "@/lib/campaigns/client";
import { WORDS_MAX, type PublicCampaign } from "@/lib/campaigns/model";
import { iconOfNeed, needChoices, needIcon, needName, needWhole } from "@/lib/campaigns/need";
import { calledFor } from "@/lib/campaigns/personWords";
import { cn } from "@/lib/cn";

/**
 * Changing what one asked, whenever they open it (2.0; his word,
 * 2026-11-28: "allow me to edit my prayer campaign whenever i open it on pc
 * and mobile. allow me to change the photos and banner (photo and banner
 * only) (and description) (but not title)"). Its icon, one of the prayer
 * book's own (lib/campaigns/banner.ts), and what it asks prayers for. Who it
 * is for is shown and never a field: it stays as it was asked.
 *
 * One still waiting for its first read is read by the moderator as it now
 * is; one already read stays up as changed, and the moderators are told
 * (lib/campaigns/server.ts, changeCampaign). The same refusals as starting
 * one: no link, and the writer is asked first about a word the filter will
 * mask. In 1.9 this sheet changed a waiting campaign's title, name and words.
 */
export function CampaignChangeSheet({
  open,
  campaign,
  onClose,
  onDone,
  onLate,
}: {
  open: boolean;
  campaign: PublicCampaign;
  onClose: () => void;
  /** Saved: the page reads the campaign again and says so. */
  onDone: (message: string) => void;
  /** Nothing could be kept (one of July's): the page reads it again once the sheet is put away. */
  onLate: () => void;
}) {
  const { t } = useTranslate();
  // The form is the sheet's child, so it is made anew each time the sheet
  // opens and begins from the campaign as it stands then.
  return (
    <Sheet open={open} onClose={onClose} title={t("prayNew.edit")} desktop openFull keyboard>
      <ChangeForm campaign={campaign} onDone={onDone} onLate={onLate} />
    </Sheet>
  );
}

function ChangeForm({ campaign, onDone, onLate }: { campaign: PublicCampaign; onDone: (message: string) => void; onLate: () => void }) {
  const { t } = useTranslate();
  const need = { forWhom: campaign.for_whom, kind: campaign.intention, banner: campaign.banner };
  const wearing = needIcon(need);
  const icons = needChoices(need);
  const [picture, setPicture] = useState(wearing);
  const [words, setWords] = useState(campaign.details ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [askFiltered, setAskFiltered] = useState(false);
  // Nothing could be kept: from then on there is nothing to save from here.
  const [late, setLate] = useState(false);

  const same = words.trim() === (campaign.details ?? "") && picture === wearing;
  const ready = !same && !busy && !late;

  async function save(confirmFiltered = false) {
    if (!ready) return;
    setBusy(true);
    setError(null);
    // The icon of its need chosen again is no choice: the row keeps none, and it goes on wearing its need's.
    const banner = picture === iconOfNeed(need) ? null : picture;
    const res = await changeCampaignWords(campaign.id, { words: words.trim() || null, banner, confirmFiltered });
    setBusy(false);
    setAskFiltered(false);
    if (res.ok) {
      onDone(res.waiting ? t("campaigns.change.saved") : t("campaigns.edit.saved"));
    } else if (res.code === "filtered") {
      setAskFiltered(true);
    } else if (res.code === "campaign_link") {
      setError(t("prayNew.errLink"));
    } else if (res.code === "not_waiting") {
      setError(t("prayNew.late"));
      setLate(true);
      onLate();
    } else {
      setError(t("profile.followFailed"));
    }
  }

  return (
    <>
      <div data-campaign-change="">
        {/* Who it is for, as it was asked: shown, never a field. */}
        <p dir="auto" data-campaign-title-locked="" className="ui-text break-words font-semibold">
          {calledFor(campaign.subject_name, campaign.title, t)}
        </p>
        <p className="ui-line mt-1">{t("campaigns.edit.titleStays")}</p>

        {/* Its icon: the prayer book's own, in the journal's own picker of covers
            (components/journal/WriteSheet.tsx), the chosen one edged. */}
        <p id="campaign-change-icon" className="ui-line mb-2 mt-5">
          {t("campaigns.edit.icon")}
        </p>
        <div role="radiogroup" aria-labelledby="campaign-change-icon" data-campaign-pictures-choice="" className={cn("grid gap-2", icons.length > 8 ? "grid-cols-5" : "grid-cols-4")}>
          {icons.map((icon) => (
            <button
              key={icon}
              type="button"
              role="radio"
              aria-checked={picture === icon}
              aria-label={needName(icon)}
              disabled={late}
              onClick={() => setPicture(icon)}
              className={cn("tap-press aspect-[4/5] overflow-hidden rounded-[14px] border-2", picture === icon ? "border-ink" : "border-transparent")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a file the apps carry */}
              <img src={needWhole(icon).src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover object-[50%_22%]" />
            </button>
          ))}
        </div>

        <label htmlFor="campaign-change-words" className="ui-line mb-2 mt-5 block">
          {t("campaigns.new.words")} ({t("common.optional")})
        </label>
        <textarea
          dir="auto"
          id="campaign-change-words"
          value={words}
          onChange={(e) => setWords(e.target.value)}
          rows={3}
          maxLength={WORDS_MAX}
          readOnly={late}
          className="ui-field field-sizing-content resize-none leading-[1.45]"
        />

        {error ? (
          <p role="alert" data-campaign-change-error="" className="ui-line mt-3 !text-red">
            {error}
          </p>
        ) : null}
        <button type="button" onClick={() => void save()} disabled={!ready} aria-busy={busy} data-campaign-change-save="" className="ui-full mt-5 w-full">
          {t("common.save")}
        </button>
      </div>
      <ConfirmDialog
        open={askFiltered}
        title={t("community.filteredTitle")}
        description={t("prayNew.filtered")}
        confirmLabel={t("campaigns.filteredSend")}
        cancelLabel={t("campaigns.filteredEdit")}
        pending={busy}
        onConfirm={() => void save(true)}
        onCancel={() => setAskFiltered(false)}
      />
    </>
  );
}
