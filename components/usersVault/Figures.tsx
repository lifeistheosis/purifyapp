"use client";

// A reader's figures, in their Vault (N86): only what there is, and only what nothing above them has said. None is of prayer.

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useCompletionCount } from "@/lib/catechism/useCompletionCount";
import { cn } from "@/lib/cn";
import { INTERVALS } from "@/lib/remember/schedule";
import { useRememberStore } from "@/lib/remember/useLearning";
import { useSavedHighlights } from "@/lib/saved/highlights";

export function Figures({ best, className }: { best: number; className?: string }) {
  const { tn } = useTranslate();
  const { entries } = useRememberStore();
  const marked = useSavedHighlights().length;
  const catechisms = useCompletionCount();
  const byHeart = Object.values(entries).filter((e) => e.box > INTERVALS.length).length;
  const figures = [
    { key: "run", n: best > 1 ? best : 0 },
    { key: "heart", n: byHeart },
    { key: "catechisms", n: catechisms },
    { key: "marked", n: marked },
  ].filter((f) => f.n > 0);
  if (!figures.length) return null;
  // One alone is a line; two and more stand side by side, each over its own words.
  const alone = figures.length === 1;
  return (
    <dl data-vault-figures="" className={cn("ui-card gap-x-4 gap-y-5", alone ? "block" : "grid grid-cols-2", className)}>
      {figures.map(({ key, n }) => (
        <div key={key} className={cn("flex min-w-0", alone ? "flex-row-reverse items-baseline justify-end gap-2.5" : "flex-col-reverse justify-end")}>
          <dt className="ui-line">{tn(`vaultNew.figure.${key}`, n)}</dt>
          <dd className="text-title font-semibold leading-[1.15] tabular-nums text-ink">{n}</dd>
        </div>
      ))}
    </dl>
  );
}
