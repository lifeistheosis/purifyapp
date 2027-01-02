"use client";

import { PersonRow } from "@/components/community/pray/PersonRow";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { personOf } from "@/lib/campaigns/boardList";
import type { PublicCampaign } from "@/lib/campaigns/model";

/**
 * Whom a reader asks prayers for, on their profile (1.9, phase 4; the notes,
 * 2.10 and section 35): as anyone may see them, in the rows the board has
 * (components/community/pray/PersonRow.tsx). Never a count of anyone.
 *
 * What is on a profile is the server's to say (lib/campaigns/server.ts,
 * listByCreator): those that run, for everyone in Community, and one for the
 * reposed its asker chose to keep. This draws what it is handed and nothing
 * when it is handed none, so the part is never an empty box.
 *
 * `onOpen`: the profile's card steps aside as the page of one opens.
 */
export function ProfileCampaigns({ campaigns, onOpen }: { campaigns: readonly PublicCampaign[]; onOpen?: () => void }) {
  const { t } = useTranslate();
  if (campaigns.length === 0) return null;
  return (
    <div data-profile-campaigns="" role="group" aria-label={t("prayNew.requests")} className="ui-group">
      {campaigns.map((c) => (
        <PersonRow key={c.id} person={personOf(c)} onOpen={onOpen} />
      ))}
    </div>
  );
}
