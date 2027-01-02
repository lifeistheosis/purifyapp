"use client";

import { useCallback, useEffect, useState } from "react";

import { dropCampaign, keptCampaign, noteCampaign, readerHere, takeCampaign } from "@/lib/campaigns/answers";
import { fetchCampaign, type OneResult } from "@/lib/campaigns/client";
import { isRunning, type PublicCampaign } from "@/lib/campaigns/model";
import { campaignUpkeep } from "@/lib/campaigns/useCampaignUpkeep";
import { movePage } from "@/lib/ui/inPageMove";

export type PrayerView = {
  campaign: PublicCampaign | null;
  /** Nothing to show: still asked for, not there (any more), or not read. */
  none: "asking" | "gone" | "failed" | null;
  again: () => void;
  /** Read it again, after something of it was changed. */
  reread: () => void;
  /** As the reader has just made it. */
  put: (next: PublicCampaign) => void;
};

/**
 * One person who is asked for, for their own page (lib/campaigns/answers.ts). Drawn in the first frame from the list it was
 * opened from, so that the page comes whole with its icon; what the server says now lands behind it.
 */
export function usePrayer(id: string): PrayerView {
  const who = readerHere();
  const [turn, setTurn] = useState(0);
  const [heard, setHeard] = useState<{ id: string; who: string | null; campaign: PublicCampaign | null; none: "gone" | "failed" | null } | null>(null);
  const now = heard && heard.id === id && heard.who === who ? heard : null;
  const campaign = now ? now.campaign : keptCampaign(id, who);

  const land = useCallback(
    (result: OneResult, shown: PublicCampaign | null) => {
      if (result.state === "ok") {
        noteCampaign(result.campaign, who);
        // One that is over, or gone, leaves the reader's own prayers now and not at the next upkeep.
        if (!isRunning(result.campaign)) void campaignUpkeep(true);
        const put = () => setHeard({ id, who, campaign: result.campaign, none: null });
        if (shown && JSON.stringify(shown) !== JSON.stringify(result.campaign)) movePage(put);
        else put();
      } else if (result.state === "missing") {
        dropCampaign(id);
        void campaignUpkeep(true);
        const away = () => setHeard({ id, who, campaign: null, none: "gone" });
        if (shown) movePage(away);
        else away();
      } else if (!shown) {
        setHeard({ id, who, campaign: null, none: "failed" });
      }
    },
    [id, who],
  );

  useEffect(() => {
    if (!id) return;
    let live = true;
    void takeCampaign(id).then((result) => {
      if (live) land(result, keptCampaign(id, who));
    });
    return () => {
      live = false;
    };
  }, [id, who, turn, land]);

  return {
    campaign,
    none: campaign ? null : !id ? "gone" : (now?.none ?? "asking"),
    again: () => {
      setHeard(null);
      setTurn((n) => n + 1);
    },
    reread: () => {
      void fetchCampaign(id).then((result) => {
        if (result.state === "ok") land(result, campaign);
      });
    },
    put: (next) => {
      noteCampaign(next, who);
      setHeard({ id, who, campaign: next, none: null });
    },
  };
}
