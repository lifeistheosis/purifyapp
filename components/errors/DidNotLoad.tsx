"use client";

// "That did not load. Try again in a moment.", in the house's one bar at the foot, when what a tap asked for did not come
// and the page stays as it is (lib/errors/partIsHere.ts). The words stood in the word study already. Over a sheet, since
// some of what fails is asked for from inside one. Renders nothing until then.

import { useEffect } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { UndoBar } from "@/components/ui/UndoBar";
import { onDidNotLoad } from "@/lib/errors/didNotLoad";
import { useUndo } from "@/lib/ui/useUndo";

export function DidNotLoad() {
  const { t } = useTranslate();
  const { entry, offer, undo } = useUndo();
  useEffect(() => onDidNotLoad(() => offer({ label: t("bible.wordStudyFailed"), only: true, restore: () => {} })), [offer, t]);
  return <UndoBar entry={entry} onUndo={undo} overSheet />;
}
