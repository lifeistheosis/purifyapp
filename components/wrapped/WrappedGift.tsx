"use client";

// The end of Purify 2026 Wrapped (N85): the look of 2026 is the reader's, and one tap wears it (lib/reader/marble.ts). It is
// given the moment this stands there. The wall it stands on is the look's own white page, and when the story goes, the app
// under it is the same.

import { useEffect, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { usePalettePick } from "@/components/reader/usePalettePick";
import { Check } from "@/components/ui/icons/Check";
import { giveMarble } from "@/lib/reader/keepsakes";
import { MARBLE } from "@/lib/reader/marble";
import { SWITCH_MS } from "@/lib/reader/themeSwitch";
import { readLocalSessionUser } from "@/lib/supabase/localSession";
import { haptic } from "@/lib/ui/motion";

type Props = {
  /** The days of their year, for the floor; null where there are none of their own. */
  days: readonly string[] | null;
  /** A made-up reader of a test build is given nothing. */
  gives: boolean;
  onWorn: () => void;
};

export function WrappedGift({ days, gives, onWorn }: Props) {
  const { t } = useTranslate();
  const { pick, worn } = usePalettePick();
  const [asked, setAsked] = useState(false);
  useEffect(() => {
    if (gives) void giveMarble(readLocalSessionUser()?.id ?? null, days);
  }, [gives, days]);
  // The app under the wall puts the look on first, and then the wall goes: nobody sees it change.
  useEffect(() => {
    if (!asked || worn !== MARBLE) return;
    const done = window.setTimeout(onWorn, SWITCH_MS);
    return () => window.clearTimeout(done);
  }, [asked, worn, onWorn]);

  if (worn === MARBLE)
    return (
      <p className="wrapped-worn">
        <Check size={18} strokeWidth={2.4} />
        {t("earn.wearing")}
      </p>
    );
  return (
    <button
      type="button"
      className="ui-full"
      onClick={() => {
        pick(MARBLE);
        haptic("medium");
        setAsked(true);
      }}
    >
      {t("earn.wear")}
    </button>
  );
}
