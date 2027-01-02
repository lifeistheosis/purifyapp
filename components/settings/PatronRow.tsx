"use client";

// The patron saint in Settings (build 89, note 17). The owner looked for the
// choice among the settings when the My saint widget asked for a saint, and
// found none: it lived only on the reader's own page under You. Here it is a
// row of the calendar, whose reckoning a name day follows: the same picker
// (components/profile/PatronSaintPicker.tsx), the same saving, and the widget
// told at once. It stands from the first draw with what the device knows, so
// the rows under it never move; a reader signed out has no patron to keep.

import { PatronSelect, patronShown, usePatronChoice } from "@/components/profile/PatronSaintPicker";
import { HaloedHead } from "@/components/ui/icons/HaloedHead";
import { useMyCard } from "@/lib/profile/myCard";

export function PatronRow({ signedIn }: { signedIn: boolean }) {
  const choice = usePatronChoice();
  const card = useMyCard();
  if (!signedIn || choice.state === "signed-out") return null;
  return (
    <div data-settings-patron="">
      <PatronSelect choice={patronShown(choice, card?.patronSaint ?? null)} waiting={choice.state !== "ready"} icon={<HaloedHead size={20} />} />
    </div>
  );
}
