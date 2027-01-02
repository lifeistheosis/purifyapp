"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { PlainRow } from "@/components/plain/PlainRow";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import type { WalkPart } from "@/lib/start/walk";

/** Ten short answers, all seen at once: what a visitor asks before going. Each opens for more where it stands (2.1, N27). */
export function WalkShort({ part, children }: { part: WalkPart; children: ReactNode }) {
  const { t } = useTranslate();
  return (
    <div className="walk-one">
      <header>
        <h1 id="walk-title" className="prayer-name">
          {t(part.title)}
        </h1>
        <p className="prayer-line">{t(part.lead!)}</p>
      </header>
      <div className="ui-group">
        {part.items.map((item) => (
          <PlainRow key={item.id} name={t(item.title)} answer={t(item.short!)}>
            <p className="ui-text">{t(item.body)}</p>
            {item.door ? (
              <Link href={item.door.href} className="ui-quiet ui-small hit-44">
                {t(item.door.label)}
                <ChevronRight size={14} className="rtl:-scale-x-100" />
              </Link>
            ) : null}
          </PlainRow>
        ))}
      </div>
      {children}
    </div>
  );
}
