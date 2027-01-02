"use client";

import { useRef, type ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SwitchRow } from "@/components/notifications/SwitchRow";
import { keepPlainWords, usePlainWords } from "@/lib/clarity/level";
import { haptic } from "@/lib/ui/motion";
import { movePage, partsAfter } from "@/lib/ui/inPageMove";

import "./clarity.css";

/**
 * How much a page explains (2.1, N39): one row, "In plain words". On, what it holds is let down under it, the short answer
 * before the long account, and the page's hard words open a note (HardWords.tsx). Off, it is one line, and the page is the
 * account alone. Who begins with it on, and that it is one choice for every section: lib/clarity/level.ts.
 */
export function PlainWords({ line, children }: { /** What stands under its name where the page has no hard words to tap: what it tells. */ line?: string; children?: ReactNode }) {
  const { t } = useTranslate();
  const on = usePlainWords();
  const room = useRef<HTMLDivElement>(null);
  const turn = () => {
    haptic("light");
    movePage(() => keepPlainWords(!on), { grows: [room.current], glides: partsAfter(room.current) });
  };
  return (
    <section data-plain-words={on ? "on" : "off"} className="plain-words">
      <div className="ui-group">
        <SwitchRow name={t("clarity.name")} line={t(line ?? (on ? "clarity.tap" : children ? "clarity.answers" : "clarity.notes"))} on={on} onTurn={turn} />
      </div>
      <div ref={room}>{on ? children : null}</div>
    </section>
  );
}
