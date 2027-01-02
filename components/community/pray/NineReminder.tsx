"use client";

import { useEffect, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Bell } from "@/components/ui/icons/Bell";
import { Check } from "@/components/ui/icons/Check";
import { nineKept } from "@/lib/campaigns/nine";
import { isNativeClient } from "@/lib/platform/native";
import { onDeviceChange } from "@/lib/push/onDeviceChange";
import { haptic } from "@/lib/ui/motion";

/**
 * "Remind me daily" under tonight's prayer (2.1, note 46): the phone says it by itself at nine, and nobody is told that it does
 * (lib/push/nine.ts). In the apps alone, since a browser cannot remind by itself. Where the phone lets nothing of Purify
 * through, the button stays off and a line says where that is changed.
 *
 * Drawn on the device alone, as the whole board is, so what the phone holds is read in the first frame.
 */
export function NineReminder() {
  const { t } = useTranslate();
  const [here] = useState(isNativeClient);
  const [on, setOn] = useState(nineKept);
  const [busy, setBusy] = useState(false);
  const [shut, setShut] = useState(false);

  // The phone's own settings may have been changed meanwhile: what it lets through now is what the button says.
  useEffect(() => {
    if (!here || !(on || shut)) return;
    const read = () =>
      void import("@/lib/push/nine")
        .then((m) => m.nineAllowed())
        .then((allowed) => {
          if (allowed !== null) setShut(!allowed);
        })
        .catch(() => {});
    read();
    return onDeviceChange(read);
  }, [here, on, shut]);

  if (!here) return null;

  const lit = on && !shut;
  async function turn() {
    if (busy) return;
    setBusy(true);
    haptic("light");
    const to = !lit;
    const turned = await import("@/lib/push/nine").then((m) => m.turnNine(to)).catch(() => "failed" as const);
    setBusy(false);
    setShut(turned === "shut");
    if (turned === "ok") setOn(to);
  }

  return (
    <>
      <button type="button" aria-pressed={lit} onClick={() => void turn()} data-nine-remind="" className="ui-quiet tap-press pray-nine-remind">
        {lit ? <Check size={18} /> : <Bell size={18} />}
        {t(lit ? "campaigns.reminderOn" : "campaigns.remindMe")}
      </button>
      {shut ? (
        <p role="status" className="ui-caption pray-nine-shut">
          {t("prayNew.remindOff")}
        </p>
      ) : null}
    </>
  );
}
