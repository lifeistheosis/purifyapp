"use client";

import { useState } from "react";

import { TickLines } from "@/components/campaigns/TickLines";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ButtonRow, Row, Switch } from "@/components/settings/LitPanel";
import { Bookmark } from "@/components/ui/icons/Bookmark";
import { Close } from "@/components/ui/icons/Close";
import { Erase } from "@/components/ui/icons/Erase";
import { Hourglass } from "@/components/ui/icons/Hourglass";
import { Pen } from "@/components/ui/icons/Pen";
import { Shield } from "@/components/ui/icons/Shield";
import { Sheet } from "@/components/ui/Sheet";
import { CLOSINGS, isRunning, type Closing, type PublicCampaign } from "@/lib/campaigns/model";
import { dayText, setIn } from "@/lib/campaigns/words";

/**
 * Behind the three dots of a prayer's page (2.1, note 46): who asked and when, the reader's own prayers, and then Report and
 * Block; or, for whoever asked, what they can change, in the rows Settings has.
 */
export function PrayerMenu({
  open,
  campaign,
  called,
  carried,
  busy,
  onClose,
  onAdd,
  onReport,
  onBlock,
  onChange,
  onKeep,
  onEnd,
  onTakeDown,
}: {
  open: boolean;
  campaign: PublicCampaign;
  called: string;
  /** The name is in this reader's own prayers. */
  carried: boolean;
  busy: boolean;
  onClose: () => void;
  /** Absent once its days are over. */
  onAdd?: () => void;
  onReport: () => void;
  onBlock: () => void;
  onChange: () => void;
  onKeep: (keep: boolean) => void;
  onEnd: () => void;
  onTakeDown: () => void;
}) {
  const { t, locale } = useTranslate();
  const asker = campaign.creator_name;
  const started = dayText(campaign.starts_on ?? campaign.created_at.slice(0, 10), locale);
  // Deleting after thirty days leaves July's rows, which have no length, alone.
  const kept = campaign.days !== null;
  const mine = campaign.mine === true;
  return (
    <Sheet open={open} onClose={onClose} title={called} desktop openFull>
      <div data-pray-menu-sheet="" className="ui-group">
        {mine || asker ? <Row label={mine ? t("prayNew.yours") : setIn(t("prayNew.askedBy"), { name: asker ?? "" })} description={started} /> : null}
        {onAdd ? <ButtonRow icon={<Bookmark size={22} />} label={t(carried ? "community.wallInMyPrayers" : "community.wallAdd")} onClick={onAdd} opens data-pray-menu-add="" /> : null}
        {mine ? (
          <>
            {campaign.editable || campaign.changeable ? <ButtonRow icon={<Pen size={22} />} label={t("prayNew.edit")} description={t("prayNew.editNote")} onClick={onChange} opens data-pray-change="" /> : null}
            {campaign.for_whom === "departed" && kept ? (
              <Row
                icon={<Hourglass size={22} />}
                label={t("prayNew.keep")}
                description={t("prayNew.keepNote")}
                control={<Switch on={campaign.keep_after_end === true} onChange={onKeep} disabled={busy} label={t("prayNew.keep")} />}
              />
            ) : null}
            {isRunning(campaign) ? <ButtonRow icon={<Hourglass size={22} />} label={t("prayNew.end")} onClick={onEnd} opens data-pray-end="" /> : null}
            <ButtonRow
              icon={<Erase size={22} />}
              label={t("prayNew.takeDown")}
              description={campaign.for_whom === "living" && kept ? t("prayNew.deleted") : undefined}
              onClick={onTakeDown}
              opens
              data-pray-take-down=""
            />
          </>
        ) : (
          <>
            <ButtonRow icon={<Shield size={22} />} label={t("community.report")} onClick={onReport} opens data-pray-report="" />
            {campaign.creator_handle && asker ? <ButtonRow icon={<Close size={22} />} label={setIn(t("community.blockAria"), { name: asker })} onClick={onBlock} opens data-pray-block="" /> : null}
          </>
        )}
      </div>
    </Sheet>
  );
}

/** Ending it before its last day, with one of the two closings. */
export function PrayerEnd({ open, departed, busy, onClose, onEnd }: { open: boolean; departed: boolean; busy: boolean; onClose: () => void; onEnd: (closing: Closing) => void }) {
  const { t } = useTranslate();
  const [closing, setClosing] = useState<Closing>(departed ? "memory_eternal" : "answered");
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={t("prayNew.end")}
      desktop
      openFull
      foot={
        <div className="px-5 pb-5 pt-3">
          <button type="button" onClick={() => onEnd(closing)} disabled={busy} aria-busy={busy} data-pray-end-now="" className="ui-full w-full">
            {t("prayNew.end")}
          </button>
        </div>
      }
    >
      <p id="pray-end-how" className="ui-line mb-4">
        {t("prayNew.endNote")}
      </p>
      <TickLines
        value={closing}
        options={CLOSINGS.map((c) => ({ id: c, label: t(c === "answered" ? "campaigns.closing.answered" : "shop.memoryEternal") }))}
        onChange={setClosing}
        labelledBy="pray-end-how"
      />
    </Sheet>
  );
}
