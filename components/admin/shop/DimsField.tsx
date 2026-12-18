"use client";

import { useState } from "react";

import { LABEL, LINE_SHORT, NO_SPIN, QuietButton } from "./editorParts";
import { formatDims, parseDims, type DimUnit, type Dims } from "@/lib/shop/presets";

/**
 * A listing's dimensions as fields with units (his word, 2026-12-18, relayed by the overseer: "Dimensions entered as
 * fields with units, not typed as text"): width × height × depth, cm or in, a common size one tap away. Written into
 * the listing's one line in the house form (lib/shop/presets.ts, formatDims), read back from it when it can be; a line
 * that holds no size (a weight typed there) is shown as it is until the fields replace it.
 */
export function DimsField({
  value,
  onChange,
  sizes,
}: {
  value: string | null;
  onChange: (line: string | null) => void;
  /** The common sizes for this kind of piece (lib/shop/presets.ts, presetsFor). */
  sizes: Dims[];
}) {
  const [dims, setDims] = useState<Dims>(() => parseDims(value) ?? { w: "", h: "", d: "", unit: "cm" });
  // A line the fields could not read, kept until a size is typed.
  const [unread] = useState(() => (value && !parseDims(value) ? value : null));
  const [replaced, setReplaced] = useState(false);

  function put(next: Dims) {
    setDims(next);
    setReplaced(true);
    onChange(formatDims(next));
  }

  const box = (key: "w" | "h" | "d", label: string) => (
    <input
      type="number"
      min={0}
      step="0.1"
      inputMode="decimal"
      aria-label={`${label} (${dims.unit})`}
      placeholder={label}
      value={dims[key]}
      onChange={(e) => put({ ...dims, [key]: e.target.value })}
      className={`${LINE_SHORT} ${NO_SPIN} w-[4.5rem] text-center tabular-nums`}
    />
  );

  return (
    <div className="min-w-0" data-dims="">
      <span className={LABEL}>Dimensions</span>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-[13px] text-[color:var(--adm-ink-3)]">
        {box("w", "Width")}
        <span aria-hidden>×</span>
        {box("h", "Height")}
        <span aria-hidden>×</span>
        {box("d", "Depth")}
        <span className="ms-1 inline-flex" role="group" aria-label="Unit">
          {(["cm", "in"] as DimUnit[]).map((u) => (
            <QuietButton key={u} pressed={dims.unit === u} onClick={() => put({ ...dims, unit: u })}>
              {u}
            </QuietButton>
          ))}
        </span>
      </div>
      {unread && !replaced ? (
        <p className="mt-1 font-sans text-[12px] text-[color:var(--adm-ink-3)]">Now: {unread} · a size typed above takes its place</p>
      ) : null}
      {sizes.length > 0 ? (
        <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Common sizes">
          {sizes.map((s) => {
            const words = `${[s.w, s.h, s.d].filter(Boolean).join(" × ")} ${s.unit}`;
            return (
              <Preset key={words} on={formatDims(s) === formatDims(dims)} onClick={() => put(s)}>
                {words}
              </Preset>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/** A preset, one tap: a small choice that fills a field, so a small pill (his rule on pills, 2026-11-10). */
export function Preset({ on, onClick, children }: { on?: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className="inline-flex min-h-11 items-center rounded-full border px-3 font-sans text-[12px] transition-colors hover:bg-[var(--adm-nav-on)] pointer-fine:min-h-7"
      style={{ borderColor: on ? "var(--adm-ink-2)" : "var(--adm-line)", color: on ? "var(--adm-ink)" : "var(--adm-ink-2)" }}
    >
      {children}
    </button>
  );
}
