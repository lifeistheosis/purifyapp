"use client";

import { useState, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Grip } from "@/components/ui/icons/Grip";
import { movePage } from "@/lib/ui/inPageMove";

import { DoorOrder, type Door } from "./DoorOrder";
import { DoorTiles, type TileDoor } from "./DoorTiles";

/**
 * Discover's library on a phone (2.1, round 12, item 2): the doors as tiles on one screen, the two
 * doors for a newcomer as quiet rows under them, and Arrange sections.
 *
 * Arrange sections turns the tiles into today's list (./DoorOrder.tsx), the way the owner asked for in
 * 1.9 ("hold down each section ... and they can move each section"): a section is held and moved
 * there, or moved with the arrows of its sheet, and Done turns the list back into the tiles, in the
 * order the reader left. The change moves in the house's motion (lib/ui/inPageMove.ts, movePage) and
 * opens at the top, where Done and the first sections stand. Only the tiles' doors are in the list:
 * the two rows always close the page, so moving one would change nothing on it.
 */
export function DiscoverLibrary({ tiles, doors, rows }: { tiles: TileDoor[]; doors: Door[]; rows: ReactNode }) {
  const { t } = useTranslate();
  const [arranging, setArranging] = useState(false);
  const turn = (to: boolean) =>
    movePage(() => {
      setArranging(to);
      window.scrollTo({ top: 0, behavior: "instant" });
    });

  if (arranging) {
    return (
      <div data-arranging="">
        <div className="mb-2 flex justify-end">
          <button
            type="button"
            data-arrange-done=""
            onClick={() => turn(false)}
            className="tap-press inline-flex min-h-11 items-center rounded-pill px-4 font-sans text-ui font-semibold text-paper"
          >
            {t("common.done")}
          </button>
        </div>
        <DoorOrder doors={doors} />
      </div>
    );
  }

  return (
    <div>
      <DoorTiles doors={tiles} />
      {rows}
      <div className="mt-2 flex justify-center">
        <button
          type="button"
          data-arrange-open=""
          onClick={() => turn(true)}
          className="tap-press inline-flex min-h-11 items-center gap-2 rounded-pill px-4 font-sans text-detail font-medium text-paper/75 hover:text-paper"
        >
          <Grip size={18} className="shrink-0" />
          {t("discover.arrange")}
        </button>
      </div>
    </div>
  );
}
