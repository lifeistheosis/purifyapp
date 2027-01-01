"use client";

import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Sheet } from "@/components/ui/Sheet";
import { BANNER_ICONS } from "@/lib/campaigns/banner";
import { changeCampaignWords } from "@/lib/campaigns/client";
import { WORDS_MAX, type PublicCampaign } from "@/lib/campaigns/model";
import { campaignIcon, campaignPicture } from "@/lib/campaigns/words";
import { cn } from "@/lib/cn";
import { getPrayerIcon } from "@/lib/prayers/icons";

const LABEL = "block font-sans text-detail font-semibold text-paper/80";
const FIELD = "mt-2 block min-h-11 w-full rounded-[12px] bg-paper/[0.06] px-3 py-2.5 font-sans text-[16px] leading-[24px] text-paper focus:outline-none";

/**
 * Editing a campaign, as its creator, whenever they open it (2.0; his word,
 * 2026-11-28: "allow me to edit my prayer campaign whenever i open it on pc
 * and mobile. allow me to change the photos and banner (photo and banner
 * only) (and description) (but not title)"). Its picture, one of the prayer
 * book's own icons (lib/campaigns/banner.ts), and what it asks prayers for.
 * Its title is shown and never a field: it stays as it was started. Its own
 * photographs are the page's (CampaignPictures), once the pictures' locks
 * are open (lib/campaigns/parts.ts).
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
    <Sheet open={open} onClose={onClose} title={t("campaigns.edit")} desktop openFull keyboard>
      <ChangeForm campaign={campaign} onDone={onDone} onLate={onLate} />
    </Sheet>
  );
}

function ChangeForm({ campaign, onDone, onLate }: { campaign: PublicCampaign; onDone: (message: string) => void; onLate: () => void }) {
  const { t } = useTranslate();
  const wearing = campaignPicture(campaign.for_whom, campaign.banner);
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
    // Its kind's own icon chosen again is no choice: the row keeps none, and it wears its kind's.
    const banner = picture === campaignIcon(campaign.for_whom) ? null : picture;
    const res = await changeCampaignWords(campaign.id, { words: words.trim() || null, banner, confirmFiltered });
    setBusy(false);
    setAskFiltered(false);
    if (res.ok) {
      onDone(res.waiting ? t("campaigns.change.saved") : t("campaigns.edit.saved"));
    } else if (res.code === "filtered") {
      setAskFiltered(true);
    } else if (res.code === "campaign_link") {
      setError(t("campaigns.err.link"));
    } else if (res.code === "not_waiting") {
      setError(t("campaigns.change.late"));
      setLate(true);
      onLate();
    } else {
      setError(t("campaigns.err.failed"));
    }
  }

  return (
    <>
      <div className="pb-1 pt-1" data-campaign-change="">
        <p className="font-sans text-caption leading-relaxed text-paper/70">{t("campaigns.edit.note")}</p>

        {/* Its title, as it was started: shown, never a field. */}
        <p className={`${LABEL} mt-4`}>{t("journal.page.title")}</p>
        <p dir="auto" data-campaign-title-locked="" className="mt-1.5 break-words font-heading text-[19px] font-semibold leading-[26px] text-paper">
          {campaign.title}
        </p>
        <p className="mt-1 font-sans text-caption leading-relaxed text-paper/70">{t("campaigns.edit.titleStays")}</p>

        {/* Its icon: the prayer book's own, in the journal's own picker of covers
            (components/journal/WriteSheet.tsx), the chosen one edged. */}
        <p id="campaign-change-icon" className={`${LABEL} mt-5`}>
          {t("campaigns.edit.icon")}
        </p>
        <div role="radiogroup" aria-labelledby="campaign-change-icon" data-campaign-pictures-choice="" className="mt-2 grid grid-cols-4 gap-2">
          {BANNER_ICONS.map((slug) => {
            const icon = getPrayerIcon(slug);
            if (!icon) return null;
            return (
              <button
                key={slug}
                type="button"
                role="radio"
                aria-checked={picture === slug}
                aria-label={icon.title}
                disabled={late}
                onClick={() => setPicture(slug)}
                className={cn("tap-press aspect-[4/5] overflow-hidden rounded-[14px] border-2", picture === slug ? "border-paper" : "border-transparent")}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- a file the apps carry */}
                <img src={icon.src} alt="" loading="lazy" className="h-full w-full object-cover object-[50%_22%]" />
              </button>
            );
          })}
        </div>

        <label htmlFor="campaign-change-words" className={`${LABEL} mt-5`}>
          {t("campaigns.new.words")} <span className="font-normal text-paper/70">({t("common.optional")})</span>
        </label>
        <textarea
          dir="auto"
          id="campaign-change-words"
          value={words}
          onChange={(e) => setWords(e.target.value)}
          rows={3}
          maxLength={WORDS_MAX}
          readOnly={late}
          className={`${FIELD} resize-none field-sizing-content`}
        />

        {error ? (
          <p role="alert" data-campaign-change-error="" className="mt-3 font-sans text-detail text-crimson-soft">
            {error}
          </p>
        ) : null}
        <div className="mt-5">
          <button
            type="button"
            onClick={() => void save()}
            disabled={!ready}
            className="inline-flex min-h-11 items-center rounded-pill bg-paper px-5 font-sans text-detail font-semibold text-night transition-colors hover:bg-paper/90 disabled:opacity-40"
          >
            {busy ? t("community.replySending") : t("common.save")}
          </button>
        </div>
      </div>
      <ConfirmDialog
        open={askFiltered}
        title={t("community.filteredTitle")}
        description={t("campaigns.filteredBody")}
        confirmLabel={t("campaigns.filteredSend")}
        cancelLabel={t("campaigns.filteredEdit")}
        pending={busy}
        onConfirm={() => void save(true)}
        onCancel={() => setAskFiltered(false)}
      />
    </>
  );
}
