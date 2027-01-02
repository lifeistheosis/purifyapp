"use client";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChipScroller } from "@/components/ui/ChipScroller";
import { FilterChip } from "@/components/ui/FilterChip";
import { FEED_FILTER_KEYS, type FeedFilter } from "@/lib/community/halves";
import { movePage } from "@/lib/ui/inPageMove";

/**
 * What is shown of Talk together, as one row of chips (2.1, note 44; the one
 * design: "Talk together, and the filter: A choice, and chips"). All, Ask a
 * Priest and Discussion were three words with a line under one, and Following,
 * Scripture and the Fathers a menu behind a button at the end of them: two
 * controls for one question, and half the answers out of sight.
 *
 * One is on at a time, and a tap on the one that is on goes back to All. The
 * posts under it change places in the app's own move (lib/ui/inPageMove.ts),
 * and at once with motion off.
 */
export function FeedChips({ filters, filter, onFilter }: { filters: readonly FeedFilter[]; filter: FeedFilter; onFilter: (next: FeedFilter) => void }) {
  const { t } = useTranslate();
  return (
    <ChipScroller label={t("community.filterLabel")} gap="gap-2" bleed="phone">
      {filters.map((id) => (
        <FilterChip
          key={id}
          active={id === filter}
          onClick={() => {
            const next = id === filter ? filters[0] : id;
            if (next !== filter) movePage(() => onFilter(next));
          }}
        >
          {t(FEED_FILTER_KEYS[id])}
        </FilterChip>
      ))}
    </ChipScroller>
  );
}
