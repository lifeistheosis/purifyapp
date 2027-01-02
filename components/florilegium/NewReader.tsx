"use client";

// The first page for a reader who has gathered nothing yet (update notes, N12): one line in the form theirs will have, and a
// button that gathers it. It was an empty tray that said there was nothing in it.

import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { FIRST_LINE } from "@/lib/florilegium/example";
import { linePicture } from "@/lib/florilegium/pictures";
import { useIsNative } from "@/lib/platform/native";

import { FlorilegiumPickerSheet } from "./FlorilegiumPickerSheet";
import { LineBand } from "./LineBand";

/** That line on its card, as it is for a reader without Plus too (./PlusGate.tsx). */
export function FirstLine() {
  const native = useIsNative();
  return (
    <article className="ui-card today-band relative isolate grid grid-cols-1 p-0" data-florilegium-first="">
      <LineBand item={FIRST_LINE} picture={linePicture(FIRST_LINE, native)} tools={() => null} />
    </article>
  );
}

export function NewReader({ onBegin }: { onBegin: () => void }) {
  const { t } = useTranslate();
  const [gathering, setGathering] = useState(false);
  return (
    <section data-florilegium-new="">
      <FirstLine />
      <button type="button" aria-haspopup="dialog" onClick={() => setGathering(true)} data-gather="" className="ui-full tap-press mt-4 w-full">
        {t("florNew.gatherThis")}
      </button>
      <button type="button" aria-haspopup="dialog" onClick={onBegin} data-florilegium-begin="" className="ui-quiet tap-press mt-3 w-full">
        {t("study.florilegium.beginNew")}
      </button>
      <p className="ui-caption mt-4" data-florilegium-note="">
        {t("study.keepTheLinesThatStrike")}
      </p>
      <FlorilegiumPickerSheet open={gathering} item={FIRST_LINE} onClose={() => setGathering(false)} />
    </section>
  );
}
