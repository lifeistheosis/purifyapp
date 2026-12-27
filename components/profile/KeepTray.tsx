"use client";

import { ChurchChoice } from "@/components/settings/ChurchRow";
import { PatronSaintPicker } from "@/components/profile/PatronSaintPicker";
import { CHURCH_SETTING_OPEN } from "@/lib/calendar/churches";
import { cn } from "@/lib/cn";

/**
 * The saint who prays for the reader, and the Church they keep the days with: two rows of one tray, each opening the
 * sheet that chooses it. The saint's icon stands at its own size, whole; the note his feast sends is said in the sheet.
 */
export function KeepTray({ className }: { className?: string }) {
  return (
    <div data-profile-keeps="" className={cn("overflow-hidden rounded-[20px] border border-paper/10 bg-paper/[0.03] empty:hidden", className)}>
      <PatronSaintPicker />
      {CHURCH_SETTING_OPEN ? <ChurchChoice /> : null}
    </div>
  );
}
