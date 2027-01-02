"use client";

// What a reader without Plus meets on the Florilegium's pages (redrawn with them: update notes, N12): one line as it stands
// there, beside the face of him who said it, so what is offered is seen and not only told; what it is, in a sentence; and the
// one button, which opens the same window every door to Plus opens. Nothing about a price or a term is said here.

import { useUpgradeModal, type UpgradeFeature } from "@/components/billing/UpgradeModal";
import { useTranslate } from "@/components/i18n/MessagesProvider";

import { FirstLine } from "./NewReader";

export function PlusGate({ titleKey, blurbKey, modalFeature = "general" }: { titleKey: string; blurbKey: string; modalFeature?: UpgradeFeature }) {
  const { t } = useTranslate();
  const upgrade = useUpgradeModal();
  return (
    <section data-plus-gate="">
      <FirstLine />
      <h2 className="ui-heading mt-6 text-balance">{t(titleKey)}</h2>
      <p className="ui-text mt-2 text-quiet">{t(blurbKey)}</p>
      <button type="button" aria-haspopup="dialog" onClick={() => upgrade.open(modalFeature)} className="ui-full tap-press mt-5 w-full">
        {t("study.seePurifyPlus")}
      </button>
      <p className="ui-caption mt-3 text-center">{t("study.everythingYouHaveAlreadyGathered")}</p>
    </section>
  );
}
