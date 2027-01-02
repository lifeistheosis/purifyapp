"use client";

import { PersonRow } from "@/components/community/pray/PersonRow";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { needIcon } from "@/lib/campaigns/need";
import { needSaid } from "@/lib/campaigns/personWords";
import { useCampaignsOpen } from "@/lib/campaigns/useCampaignsOpen";
import { standingLabel } from "@/lib/campaigns/words";
import type { PostCampaign } from "@/lib/community/types";

/**
 * Somebody its writer asks prayers for, on their own post (2.0; his word,
 * 2026-11-29: "allow a user to attach their prayer campaign into their own
 * community post"): the board's own row (components/community/pray/PersonRow.tsx),
 * one tap to their page. Only for a reader Pray together is open to; anyone
 * else reads the post on its own words. A tap on it is its own, never the
 * post's.
 */
export function PostCampaignCard({ campaign }: { campaign: PostCampaign }) {
  const { t } = useTranslate();
  const open = useCampaignsOpen();
  if (!open) return null;
  const { id, title, for_whom: forWhom, banner, status, intention: kind = null } = campaign;
  const closed = status === "active" ? null : standingLabel(status);
  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- keeps the row's own tap from the post under it; its link is the control
    <div data-post-campaign="" className="ui-group mt-3" onClick={(e) => e.stopPropagation()}>
      <PersonRow
        person={{ id, title, name: null, forWhom, kind, icon: needIcon({ forWhom, kind, banner }), standing: "asked", until: null, closed: null, circle: null, prayed: null }}
        facts={[t("community.prayTogether"), closed ? t(closed) : needSaid(forWhom, kind, t)]}
      />
    </div>
  );
}
