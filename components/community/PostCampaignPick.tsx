"use client";

import { useState } from "react";

import { PersonInside } from "@/components/community/pray/PersonRow";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Plus } from "@/components/ui/icons/Plus";
import { personOf } from "@/lib/campaigns/boardList";
import { fetchMine } from "@/lib/campaigns/client";
import { isRunning, type PublicCampaign } from "@/lib/campaigns/model";

/** Open to every reader: read by a moderator, not kept to a circle, not one of July's (as the server holds it, lib/community/attachedCampaign.ts). */
function openToAll(c: PublicCampaign): boolean {
  return c.status !== "held" && !c.circle && c.days !== null;
}

/** As a row says it: what it is for and until when, or how it closed. */
const asRow = (c: PublicCampaign) => personOf(c, isRunning(c) ? "asked" : "over");

/**
 * Somebody the writer asked prayers for, to go with their post (2.0; his word, 2026-11-29: "allow a user to attach their
 * prayer campaign into their own community post"). A row under the words opens, under itself, those whom every reader can
 * see; the one chosen stands as its own row (2.1, note 46), with Remove. The server proves it is theirs again when the post is
 * sent.
 */
export function PostCampaignPick({ picked, onPick }: { picked: PublicCampaign | null; onPick: (c: PublicCampaign | null) => void }) {
  const { t } = useTranslate();
  const [open, setOpen] = useState(false);
  const [mine, setMine] = useState<PublicCampaign[] | null>(null);

  function choose() {
    setOpen((was) => !was);
    if (mine === null) void fetchMine().then((r) => setMine(r.state === "ok" ? r.started.filter(openToAll) : []));
  }

  if (picked) {
    return (
      <div data-compose-campaign="" className="ui-group mt-6">
        <div className="ui-row pray-person">
          <PersonInside person={asRow(picked)} />
          <button type="button" onClick={() => onPick(null)} className="ui-quiet ui-small hit-44">
            {t("common.remove")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="ui-group">
        <button type="button" data-compose-add-campaign="" onClick={choose} aria-expanded={open} aria-controls="compose-campaigns" className="ui-row">
          <Plus size={20} />
          <span className="ui-words">
            {t("prayNew.addOne")}
            <small>{t("prayNew.addOneHint")}</small>
          </span>
        </button>
      </div>
      {/* Under its row, in the page: the composer is laid over everything, and a sheet opened from it stood behind it. */}
      {open ? (
        <div id="compose-campaigns" data-compose-campaigns="" className="mt-3">
          {mine === null ? (
            <p className="ui-line">{t("common.loading")}</p>
          ) : mine.length === 0 ? (
            <p className="ui-line">{t("prayNew.addNone")}</p>
          ) : (
            <div className="ui-group" role="group" aria-label={t("prayNew.requests")}>
              {mine.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    onPick(c);
                    setOpen(false);
                  }}
                  className="ui-row pray-person"
                >
                  <PersonInside person={asRow(c)} />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
