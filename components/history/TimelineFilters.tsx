"use client";

// The timeline's filters, one logic everywhere, two places: the Filter sheet
// (a phone, a tablet) and the computer's side column. Every word is the
// reader's language (lib/history/labels.ts).
//
// Each choice is a row in a list, not a pill (2.0; his word of 2026-11-30 on
// the computer's column, a wall of outlined pills: "maybe a redesign on this
// part specifically. i dont really like that pill design"). A row is a button
// with a pressed state, 44px tall: on, it takes a fine fill, its words their
// full ink and weight, and a check at its end, so it is never told by colour
// alone. Two columns on a phone and a tablet, one in the computer's narrow
// column. The computer's column already lists the eras right above (the Eras
// list that takes the reader to each), so there the Era group is left out:
// each thing once on a screen (his word, 2026-11-22). Drawn for his yes:
// docs/plans/v2.0/history-filters/.

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Check } from "@/components/ui/icons/Check";
import { Close } from "@/components/ui/icons/Close";
import { cn } from "@/lib/cn";
import {
  CERTAINTY_LEVELS,
  EVENT_CATEGORIES,
  HISTORY_ERAS,
  type Certainty,
  type Era,
  type EventCategory,
} from "@/lib/history/events";
import type { TimelineFilterState } from "@/lib/history/filter";
import {
  categoryDescription,
  categoryLabel,
  centuryName,
  certaintyGloss,
  certaintyLabel,
  eraShort,
} from "@/lib/history/labels";

function Choice({
  active,
  onClick,
  children,
  title,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      title={title}
      className={cn(
        "tap-press flex min-h-11 w-full items-center justify-between gap-2 rounded-[10px] px-3 text-start font-sans text-detail motion-safe:transition-colors",
        active ? "bg-paper/[0.09] font-semibold text-paper" : "text-paper/75 hover:bg-paper/[0.05] hover:text-paper",
      )}
    >
      <span className="min-w-0">{children}</span>
      {active ? <Check size={16} className="shrink-0" aria-hidden /> : null}
    </button>
  );
}

/** A group's choices: two columns where there is room, one in the computer's narrow column. */
const CHOICES = "mt-2 grid grid-cols-2 gap-x-2 gap-y-0.5 xl:grid-cols-1";

function GroupLabel({ children }: { children: React.ReactNode }) {
  return <p className="font-sans text-caption font-semibold text-paper/60">{children}</p>;
}

export function TimelineFilters({
  value,
  onChange,
  eras = true,
}: {
  value: TimelineFilterState;
  onChange: (next: TimelineFilterState) => void;
  /** The Era group; left out where the eras are already listed beside it (the computer's column). */
  eras?: boolean;
}) {
  const { t } = useTranslate();
  const toggleEra = (era: Era) => onChange({ ...value, era: value.era === era ? undefined : era });
  const toggleCategory = (cat: EventCategory) =>
    onChange({
      ...value,
      categories: value.categories.includes(cat)
        ? value.categories.filter((c) => c !== cat)
        : [...value.categories, cat],
    });
  const toggleCertainty = (cert: Certainty) =>
    onChange({ ...value, certainty: value.certainty === cert ? undefined : cert });

  return (
    <div className="space-y-6">
      {eras ? (
        <div>
          <GroupLabel>{t("study.era")}</GroupLabel>
          <div className={CHOICES}>
            {HISTORY_ERAS.map((e) => (
              <Choice key={e.id} active={value.era === e.id} onClick={() => toggleEra(e.id)}>
                {eraShort(t, e.id)}
              </Choice>
            ))}
          </div>
        </div>
      ) : null}
      <div>
        <GroupLabel>{t("study.category")}</GroupLabel>
        <div className={CHOICES}>
          {EVENT_CATEGORIES.map((c) => (
            <Choice
              key={c.id}
              active={value.categories.includes(c.id)}
              onClick={() => toggleCategory(c.id)}
              title={categoryDescription(t, c.id)}
            >
              {categoryLabel(t, c.id)}
            </Choice>
          ))}
        </div>
      </div>
      <div>
        <GroupLabel>{t("study.history.historicalCertainty")}</GroupLabel>
        {/* Longer names: one column everywhere. */}
        <div className="mt-2 grid grid-cols-1 gap-y-0.5">
          {CERTAINTY_LEVELS.map((c) => (
            <Choice
              key={c.id}
              active={value.certainty === c.id}
              onClick={() => toggleCertainty(c.id)}
              title={certaintyGloss(t, c.id)}
            >
              {certaintyLabel(t, c.id)}
            </Choice>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The filters in force, above the line; each removes itself on a tap, and Clear all resets them. */
export function ActiveFilterChips({
  value,
  onChange,
  className,
}: {
  value: TimelineFilterState;
  onChange: (next: TimelineFilterState) => void;
  className?: string;
}) {
  const { t, locale } = useTranslate();
  const chips: { key: string; label: string; remove: () => void }[] = [];
  if (value.era) {
    chips.push({
      key: "era",
      label: eraShort(t, value.era),
      remove: () => onChange({ ...value, era: undefined }),
    });
  }
  for (const c of value.categories) {
    chips.push({
      key: `cat-${c}`,
      label: categoryLabel(t, c),
      remove: () => onChange({ ...value, categories: value.categories.filter((x) => x !== c) }),
    });
  }
  if (value.certainty) {
    chips.push({
      key: "cert",
      label: certaintyLabel(t, value.certainty),
      remove: () => onChange({ ...value, certainty: undefined }),
    });
  }
  if (value.century) {
    chips.push({
      key: "century",
      label: centuryName(value.century, locale),
      remove: () => onChange({ ...value, century: undefined }),
    });
  }
  if (!chips.length) return null;
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          onClick={c.remove}
          className="tap-press inline-flex min-h-11 items-center gap-1.5 rounded-pill border border-paper/25 px-3.5 font-sans text-detail font-semibold text-paper"
        >
          {c.label}
          <Close size={11} className="text-paper/60" aria-hidden />
          <span className="sr-only">{t("study.removeFilter")}</span>
        </button>
      ))}
      <button
        type="button"
        onClick={() => onChange({ ...value, era: undefined, categories: [], certainty: undefined, century: undefined })}
        className="tap-press min-h-11 rounded-pill px-3 font-sans text-detail text-paper/60 underline underline-offset-4 hover:text-paper"
      >
        {t("study.history.clearAll")}
      </button>
    </div>
  );
}
