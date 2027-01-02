"use client";

import { useRef } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Check } from "@/components/ui/icons/Check";
import { Sheet } from "@/components/ui/Sheet";
import { useChantAvailability } from "@/lib/chants/live";
import { formatDuration } from "@/lib/chants/media";
import { traditionKey } from "@/lib/chants/names";
import type { ChantIndexVariant } from "@/lib/chants/types";
import { textDir } from "@/lib/i18n/textDir";

import { availabilityKey } from "./ChantPlay";
import { WhenGone } from "./WhenGone";

/**
 * A chant's versions, as the list its language opens (2.2, N49; until then a part of the page of its own, behind a third
 * door): each by its name in its own script, who sings it in full ("Performer not known" where nobody is known: a
 * performer is never invented), and what it is with its length, or why it cannot play now.
 *
 * One press chooses. The sheet goes, and then the page shows that version's words, and sings it if the chant was being
 * sung (ChantPage.tsx, choose).
 */
export function ChantVersions({
  open,
  onClose,
  slug,
  variants,
  selected,
  onChoose,
}: {
  open: boolean;
  onClose: () => void;
  slug: string;
  variants: readonly ChantIndexVariant[];
  /** The version the page shows. */
  selected: string;
  onChoose: (id: string) => void;
}) {
  const { t } = useTranslate();
  const availabilityFor = useChantAvailability();
  const picked = useRef<string | null>(null);
  const gone = () => {
    const id = picked.current;
    picked.current = null;
    if (id) onChoose(id);
  };
  return (
    <Sheet open={open} onClose={onClose} title={t("chants.tab.versions")} desktop openFull>
      <div role="group" aria-label={t("chants.tab.versions")} className="ui-group">
        {variants.map((v) => {
          const why = availabilityKey(availabilityFor(slug, v));
          const on = v.id === selected;
          return (
            <button
              key={v.id}
              type="button"
              aria-pressed={on}
              data-active={on ? "" : undefined}
              onClick={() => {
                picked.current = on ? null : v.id;
                onClose();
              }}
              className="ui-row"
            >
              <span className="ui-words">
                <span>
                  <bdi lang={v.language} dir={textDir(v.language)}>
                    {v.label}
                  </bdi>
                </span>
                <small>{v.performer ? t("chants.sungBy", { name: v.performer }) : t("chants.performerUnknown")}</small>
                <small>{why ? t(why) : [v.setting ?? t(traditionKey(v.tradition)), formatDuration(v.audio.durationSec)].join(" · ")}</small>
              </span>
              {on ? (
                <span className="text-ink">
                  <Check size={20} />
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
      <WhenGone then={gone} />
    </Sheet>
  );
}
