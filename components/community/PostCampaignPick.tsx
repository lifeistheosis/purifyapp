"use client";

import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { CampaignCard } from "@/components/community/CampaignCard";
import { campaignHref } from "@/components/campaigns/CampaignRow";
import { WayPicture } from "@/components/prayers/mine/WayRow";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { Plus } from "@/components/ui/icons/Plus";
import { fetchMine } from "@/lib/campaigns/client";
import type { PublicCampaign } from "@/lib/campaigns/model";
import { campaignPicture, forWhomLabel } from "@/lib/campaigns/words";
import { getPrayerIcon } from "@/lib/prayers/icons";

/** Open to every reader: read by a moderator, not kept to a circle, not one of July's (as the server holds it, lib/community/attachedCampaign.ts). */
function openToAll(c: PublicCampaign): boolean {
  return c.status !== "held" && !c.circle && c.days !== null;
}

/**
 * The writer's own prayer campaign, to go with their post as the overview's
 * card (2.0; his word, 2026-11-29: "allow a user to attach their prayer
 * campaign into their own community post"). A row under the words opens,
 * under itself, the campaigns they started that every reader can open, in
 * Settings' own rows; the one chosen stands as its card, with Remove. The server proves it is
 * theirs again when the post is sent.
 */
export function PostCampaignPick({ picked, onPick }: { picked: PublicCampaign | null; onPick: (c: PublicCampaign | null) => void }) {
  const { t } = useTranslate();
  const [open, setOpen] = useState(false);
  const [mine, setMine] = useState<PublicCampaign[] | null>(null);

  function choose() {
    setOpen(true);
    if (mine === null) void fetchMine().then((r) => setMine(r.state === "ok" ? r.started.filter(openToAll) : []));
  }

  if (picked) {
    const icon = getPrayerIcon(campaignPicture(picked.for_whom, picked.banner));
    return (
      <div data-compose-campaign="" className="mt-6">
        <CampaignCard
          campaign={{
            id: picked.id,
            title: picked.title,
            eyebrow: t(forWhomLabel(picked.for_whom)),
            picture: { src: icon?.src ?? "", alt: icon?.alt ?? "" },
            href: campaignHref(picked.id),
          }}
        />
        <button
          type="button"
          onClick={() => onPick(null)}
          className="hit-44 mt-2 inline-flex min-h-11 items-center font-sans text-detail font-semibold text-paper/80 underline decoration-paper/30 underline-offset-4 hover:text-paper"
        >
          {t("common.remove")}
        </button>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        data-compose-add-campaign=""
        onClick={choose}
        aria-expanded={open}
        aria-controls="compose-campaigns"
        className="set-link rule-way flex w-full items-center gap-3 text-start"
      >
        <span aria-hidden className="set-plate rule-way-plate">
          <Plus size={18} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="set-label">{t("community.compose.addCampaign")}</span>
          <span className="set-desc">{t("community.compose.campaignsHint")}</span>
        </span>
        <ChevronDown size={15} className={`set-chev motion-safe:transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {/* Under its row, in the page: the composer is laid over everything, and a sheet opened from it stood behind it. */}
      {open ? (
        <div id="compose-campaigns" data-compose-campaigns="" className="mt-2">
          {mine === null ? (
            <p className="px-1 font-sans text-detail text-paper/70">{t("common.loading")}</p>
          ) : mine.length === 0 ? (
            <p className="px-1 font-sans text-detail leading-relaxed text-paper/70">{t("community.compose.noCampaigns")}</p>
          ) : (
            <div className="set-panel" role="group" aria-label={t("campaigns.mine.title")}>
              {mine.map((c) => {
                const icon = getPrayerIcon(campaignPicture(c.for_whom, c.banner));
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onPick(c);
                      setOpen(false);
                    }}
                    className="set-link rule-way flex w-full items-center gap-3 text-start"
                  >
                    {icon ? <WayPicture src={icon.src} focus="50% 22%" /> : null}
                    <span className="min-w-0 flex-1">
                      <span dir="auto" className="set-label break-words">
                        {c.title}
                      </span>
                      <span className="set-desc">{t(forWhomLabel(c.for_whom))}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
