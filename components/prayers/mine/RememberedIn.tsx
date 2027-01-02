"use client";

import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PlaceChips } from "@/components/prayers/PlaceChips";
import { Sheet } from "@/components/ui/Sheet";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Orans } from "@/components/ui/icons/Orans";
import { PLACE_LABEL } from "@/lib/prayers/commemoration";
import { useRememberedPlaces, writeRememberedPlaces } from "@/lib/prayers/useCommemoration";

/**
 * Which prayers carry "Those I pray for" (1.7.1, lib/prayers/commemoration.ts): the reader's own names, living and departed,
 * and anyone they add from the prayer wall, remembered before the dismissal of each prayer chosen here. One row at the top
 * of Those you pray for, saying the prayers chosen, that opens a sheet of them to tick (./PlaceChips). Kept on this device.
 */
export function RememberedIn() {
  const { t, locale } = useTranslate();
  const places = useRememberedPlaces();
  const [open, setOpen] = useState(false);
  const names = places.map((p) => t(PLACE_LABEL[p]));
  let chosen = t("prayers.commemorate.nowhere");
  if (names.length) {
    try {
      chosen = new Intl.ListFormat(locale, { style: "short", type: "unit" }).format(names);
    } catch {
      chosen = names.join(", ");
    }
  }
  return (
    <>
      <button type="button" data-remembered-in="" onClick={() => setOpen(true)} aria-haspopup="dialog" className="ui-card ui-row press-card">
        <Orans size={20} />
        <span className="ui-words">
          {t("community.wallAddWhen")}
          <small>{chosen}</small>
        </span>
        <ChevronRight size={16} className="rtl:-scale-x-100" />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t("community.wallAddWhen")} desktop>
        <p id="remembered-in" className="ui-line">
          {t("prayers.commemorate.whereHint")}
        </p>
        <div className="mt-3">
          <PlaceChips value={places} onChange={writeRememberedPlaces} labelledBy="remembered-in" />
        </div>
      </Sheet>
    </>
  );
}
