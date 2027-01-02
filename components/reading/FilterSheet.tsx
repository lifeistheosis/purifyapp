"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Check } from "@/components/ui/icons/Check";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/cn";

export type FilterOption = { value: string; label: string; sub?: string; count: number };
export type FilterGroup = { heading?: string; options: FilterOption[] };

/**
 * One filter's choices, in the shared movable sheet (components/ui/Sheet.tsx,
 * the one sheet every picker in the app opens): All first, then each choice
 * with how many works it would leave, grouped where the list has groups (the
 * themes: the passions, the virtues, daily life, the seasons). A choice that
 * would leave nothing is still listed, quieter, and cannot be chosen. Tapping
 * a choice applies it and puts the sheet away.
 */
export function FilterSheet({
  open,
  onClose,
  title,
  groups,
  selected,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  groups: FilterGroup[];
  selected: string | undefined;
  onSelect: (value: string | undefined) => void;
}) {
  const { t } = useTranslate();
  const pick = (value: string | undefined) => {
    onSelect(value);
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title={title} desktop>
      <ul className="ui-group">
        <li>
          <Choice label={t("common.all")} active={selected === undefined} onClick={() => pick(undefined)} />
        </li>
      </ul>
      {groups.map((g, i) => (
        <div key={g.heading ?? i} className={g.heading ? "mt-5" : "mt-3"}>
          {g.heading ? <h3 className="pb-2 font-sans text-ui font-semibold text-ink">{g.heading}</h3> : null}
          <ul className="ui-group">
            {g.options.map((o) => (
              <li key={o.value}>
                <Choice
                  label={o.label}
                  sub={o.sub}
                  count={o.count}
                  active={selected === o.value}
                  disabled={o.count === 0 && selected !== o.value}
                  onClick={() => pick(o.value)}
                />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Sheet>
  );
}

function Choice({
  label,
  sub,
  count,
  active,
  disabled,
  onClick,
}: {
  label: string;
  sub?: string;
  count?: number;
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className="ui-row disabled:opacity-40"
    >
      <span className={cn("ui-words", active && "font-semibold")}>
        {label}
        {sub ? <small>{sub}</small> : null}
      </span>
      {count !== undefined ? <span className="ui-caption shrink-0 tabular-nums">{count}</span> : null}
      <span aria-hidden className="inline-flex w-5 shrink-0 justify-center text-ink">
        {active ? <Check size={18} /> : null}
      </span>
    </button>
  );
}
