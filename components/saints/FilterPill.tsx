"use client";

import { cn } from "@/lib/cn";

export function FilterPill({
  label,
  count,
  active,
  onClick,
}: {
  label: string;
  count?: number;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="ui-chip"
      aria-pressed={active}
    >
      <span>{label}</span>
      {count !== undefined && (
        <span
          className={cn(
            "text-eyebrow tabular-nums",
            !active && "text-quiet",
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}
