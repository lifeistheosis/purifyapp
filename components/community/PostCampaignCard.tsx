"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { CampaignCard } from "@/components/community/CampaignCard";
import { campaignHref } from "@/components/campaigns/CampaignRow";
import { useCampaignsOpen } from "@/lib/campaigns/useCampaignsOpen";
import { campaignPicture, forWhomLabel } from "@/lib/campaigns/words";
import type { PostCampaign } from "@/lib/community/types";
import { getPrayerIcon } from "@/lib/prayers/icons";

/**
 * A prayer campaign its writer attached to their own post (2.0; his word,
 * 2026-11-29: "allow a user to attach their prayer campaign into their own
 * community post"): the overview's own card (components/community/CampaignCard.tsx),
 * brief and one tap to the campaign's page. Only for a reader campaigns are open
 * to; anyone else reads the post on its own words. A tap on the card is the
 * card's, never the post's.
 */
export function PostCampaignCard({ campaign }: { campaign: PostCampaign }) {
  const { t } = useTranslate();
  const open = useCampaignsOpen();
  if (!open) return null;
  const icon = getPrayerIcon(campaignPicture(campaign.for_whom, campaign.banner));
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- keeps the card's own tap from the post under it; the card's link is the control
    <div data-post-campaign="" className="mt-3" onClick={(e) => e.stopPropagation()}>
      <CampaignCard
        campaign={{
          id: campaign.id,
          title: campaign.title,
          eyebrow: t(forWhomLabel(campaign.for_whom)),
          picture: { src: icon?.src ?? "", alt: icon?.alt ?? "" },
          href: campaignHref(campaign.id),
        }}
      />
    </div>
  );
}
