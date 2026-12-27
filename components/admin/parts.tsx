"use client";

import { useState, type ReactNode } from "react";

import { Minus } from "@/components/ui/icons/Minus";
import { Plus } from "@/components/ui/icons/Plus";

/**
 * The redrawn admin's own parts (docs/plans/v2.1/admin-next/README.md): one row, one way to open a thing, one bar,
 * one figure that leads. Every page is made of these, so a page learned is all of them learned.
 */

export const ink = { color: "var(--adm-ink)" };
export const ink2 = { color: "var(--adm-ink-2)" };
export const ink3 = { color: "var(--adm-ink-3)" };
export const line = "1px solid var(--adm-line)";
export const bare = { "--_bg": "transparent", "--_bg-hover": "transparent" } as React.CSSProperties;

export type RowWords = {
  lead?: ReactNode;
  title: ReactNode;
  /** Which one of it, on a line of its own: a type's name is what he buys by. */
  kind?: ReactNode;
  under?: ReactNode;
  /** It wants his eye: the line under it is said in a stronger ink. */
  calls?: boolean;
  value?: ReactNode;
  note?: ReactNode;
};

function RowBody({ lead, title, kind, under, calls, value, note }: RowWords) {
  return (
    <span className="grid w-full items-center gap-3.5" style={{ gridTemplateColumns: `${lead ? "auto " : ""}minmax(0,1fr) auto` }}>
      {lead}
      <span className="min-w-0">
        {/* Whole, never cut: the row is a control, and a control's name is read whole. */}
        <span className="block font-sans text-[14.5px] font-medium leading-5 [overflow-wrap:anywhere]" style={ink}>
          {title}
        </span>
        {kind ? (
          <span className="mt-0.5 block font-sans text-[13.5px] leading-[18px] [overflow-wrap:anywhere]" style={ink}>
            {kind}
          </span>
        ) : null}
        {under ? (
          <span className="mt-0.5 block font-sans text-[12.5px] leading-[17px]" style={calls ? ink2 : ink3}>
            {under}
          </span>
        ) : null}
      </span>
      <span className="text-end font-sans tabular-nums">
        {value != null ? (
          <span className="block text-[14px] font-medium leading-5" style={ink}>
            {value}
          </span>
        ) : null}
        {note != null ? (
          <span className="mt-0.5 block text-[12.5px] leading-[17px]" style={ink3}>
            {note}
          </span>
        ) : null}
      </span>
    </span>
  );
}

/**
 * A list whose rows open: in their place on a phone, beside the list on a computer. The whole row is the way in, and
 * one is open at a time (docs/plans/v2.0/admin-calm.md, rules 1 and 3).
 */
export function OpenList<T>({
  items,
  keyOf,
  row,
  panel,
  head,
  foot,
  empty = "Nothing here.",
}: {
  items: readonly T[];
  keyOf: (t: T) => string;
  row: (t: T) => RowWords;
  /** `full`: beside the list, where the row's own words are not above it. */
  panel: (t: T, full: boolean) => ReactNode;
  head?: ReactNode;
  foot?: ReactNode;
  empty?: string;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const shown = items.find((t) => keyOf(t) === open) ?? items[0];
  return (
    <TwoSides
      side={shown ? <div key={keyOf(shown)} className="adm-panel-enter">{panel(shown, true)}</div> : null}
      list={
        <>
          {head}
          {items.length ? (
            <ul>
              {items.map((t) => {
                const k = keyOf(t);
                const on = open === k;
                return (
                  <OpenRow key={k} words={row(t)} open={on} shown={shown !== undefined && keyOf(shown) === k} onToggle={() => setOpen(on ? null : k)}>
                    {panel(t, false)}
                  </OpenRow>
                );
              })}
            </ul>
          ) : (
            <Empty>{empty}</Empty>
          )}
          {foot}
        </>
      }
    />
  );
}

/** `always`: the row opens in its own place on a computer too, where no panel stands beside the list. */
export function OpenRow({ words, open, shown, always = false, onToggle, children }: { words: RowWords; open: boolean; shown: boolean; always?: boolean; onToggle: () => void; children: ReactNode }) {
  return (
    <li
      data-shown={shown}
      style={{ borderTop: line }}
      className="lg:-mx-3 lg:px-3 lg:data-[shown=true]:rounded-[10px] lg:data-[shown=true]:!border-t-transparent lg:data-[shown=true]:bg-[var(--adm-panel-2)] lg:[&[data-shown=true]+li]:!border-t-transparent"
    >
      <button type="button" aria-expanded={open} onClick={onToggle} className="adm-control flex min-h-[64px] w-full items-center py-3 text-start" style={bare}>
        <RowBody {...words} />
      </button>
      {open ? <div className={`adm-panel-enter pb-6 pt-1 ${always ? "" : "lg:hidden"}`}>{children}</div> : null}
    </li>
  );
}

/** Rows that only say something, or that lead to another page. */
export function PlainList({ rows }: { rows: readonly (RowWords & { id: string; onOpen?: () => void })[] }) {
  return (
    <ul>
      {rows.map(({ id, onOpen, ...words }) => (
        <li key={id} style={{ borderTop: line }}>
          {onOpen ? (
            <button type="button" onClick={onOpen} className="adm-control flex min-h-14 w-full items-center py-3 text-start" style={bare}>
              <RowBody {...words} />
            </button>
          ) : (
            <div className="flex min-h-14 items-center py-3">
              <RowBody {...words} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export function TwoSides({ list, side, className = "" }: { list: ReactNode; side: ReactNode; className?: string }) {
  return (
    <div className={`${className} lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-14`}>
      <div className="min-w-0">{list}</div>
      {side ? <aside className="hidden self-start lg:sticky lg:top-6 lg:-mx-3 lg:block lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto lg:px-3">{side}</aside> : null}
    </div>
  );
}

export const Empty = ({ children }: { children: ReactNode }) => (
  <p className="py-4 font-sans text-[13.5px]" style={{ ...ink3, borderTop: line }}>
    {children}
  </p>
);

/** The title of what is open, where the row that opened it is not above it. */
export function PanelHead({ title, kind, under }: { title: ReactNode; kind?: ReactNode; under?: ReactNode }) {
  return (
    <div className="mb-4">
      <h2 className="text-balance font-sans text-[17px] font-[650] leading-6 tracking-[-0.01em]" style={ink}>
        {title}
      </h2>
      {kind ? (
        <p className="mt-0.5 text-balance font-sans text-[14.5px] leading-5" style={ink}>
          {kind}
        </p>
      ) : null}
      {under ? (
        <p className="mt-0.5 font-sans text-[13px] leading-[18px]" style={ink3}>
          {under}
        </p>
      ) : null}
    </div>
  );
}

export function Fact({ name, sub, children, action }: { name: string; sub?: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex min-h-11 items-center gap-3 py-2" style={{ borderTop: line }}>
      <span className="min-w-0 flex-1 font-sans text-[13.5px] leading-[18px]" style={ink2}>
        {name}
        {sub ? (
          <span className="block text-[12px] leading-4" style={ink3}>
            {sub}
          </span>
        ) : null}
      </span>
      {action}
      {children != null ? (
        <span className="min-w-6 text-end font-sans text-[14px] font-medium tabular-nums" style={ink}>
          {children}
        </span>
      ) : null}
    </div>
  );
}

export function Quiet({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="adm-control -mx-2 -my-2 min-h-11 shrink-0 justify-self-start px-2 font-sans text-[12.5px] underline underline-offset-4" style={{ ...bare, ...ink2 }}>
      {children}
    </button>
  );
}

/** A choice of what the list shows: words, the chosen one in the ink. */
export function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="-mx-3 flex flex-wrap" role="group" aria-label={label}>
      {options.map(([id, name]) => {
        const on = id === value;
        return (
          <button key={id} type="button" aria-pressed={on} onClick={() => onChange(id)} className="adm-control min-h-11 min-w-11 px-3 font-sans text-[13.5px] tabular-nums" style={{ ...bare, ...(on ? { ...ink, fontWeight: 600 } : ink3) }}>
            {name}
          </button>
        );
      })}
    </div>
  );
}

/** The one figure a page or a part leads with. */
export function Lead({ value, words, share, line: said }: { value: ReactNode; words?: ReactNode; share?: number; line?: ReactNode }) {
  return (
    <div>
      <p className="flex flex-wrap items-baseline gap-x-2.5 font-sans">
        <span className="text-[40px] font-[650] leading-[44px] tracking-[-0.03em] tabular-nums" style={ink}>
          {value}
        </span>
        {words ? (
          <span className="text-[14px]" style={ink2}>
            {words}
          </span>
        ) : null}
      </p>
      {share == null ? null : <Bar share={share} className="mt-3" />}
      {said ? (
        <p className="mt-2.5 font-sans text-[13px] leading-[18px]" style={ink3}>
          {said}
        </p>
      ) : null}
    </div>
  );
}

export function Bar({ share, className = "" }: { share: number; className?: string }) {
  return (
    <span className={`block h-1 overflow-hidden rounded-full ${className}`} style={{ background: "var(--adm-line-strong)" }}>
      <span className="block h-full rounded-full" style={{ width: `${Math.max(0, Math.min(100, share))}%`, background: "var(--adm-accent)" }} />
    </span>
  );
}

/** One measure across a few things, each value said beside its bar. */
export function Bars({ rows, say = (n) => n.toLocaleString("en-US") }: { rows: readonly { name: string; n: number; note?: string; under?: string }[]; say?: (n: number) => string }) {
  const most = Math.max(...rows.map((r) => r.n), 1);
  return (
    <ul className="grid gap-3.5 pt-1">
      {rows.map((r) => (
        <li key={r.name}>
          <span className="flex items-baseline justify-between gap-3 font-sans text-[13.5px] leading-5">
            <span style={ink2}>{r.name}</span>
            <span className="tabular-nums" style={ink}>
              {say(r.n)}
              {r.note ? (
                <span className="ps-2 text-[12.5px]" style={ink3}>
                  {r.note}
                </span>
              ) : null}
            </span>
          </span>
          <Bar share={(r.n / most) * 100} className="mt-1.5" />
          {r.under ? (
            <span className="mt-1.5 block font-sans text-[12.5px] leading-[17px]" style={ink3}>
              {r.under}
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

/** How far each thing has come: its words, then its bar. Nothing opens, for the row says it all. */
export function BarList({ rows }: { rows: readonly { name: string; under?: string; value: ReactNode; share: number }[] }) {
  return (
    <ul>
      {rows.map((r) => (
        <li key={r.name} className="py-3" style={{ borderTop: line }}>
          <RowBody title={r.name} under={r.under} value={r.value} />
          <Bar share={r.share} className="mt-2.5" />
        </li>
      ))}
    </ul>
  );
}

/** A few days or weeks in a row, each with its value over it; the last one is now. */
export function Columns({ values, labels, say = String, label }: { values: readonly number[]; labels: readonly string[]; say?: (n: number) => string; label: string }) {
  const most = Math.max(...values, 1);
  return (
    <div role="img" aria-label={`${label}: ${values.map((v, i) => `${labels[i]} ${say(v)}`).join(", ")}`} className="grid items-end gap-1.5" style={{ gridTemplateColumns: `repeat(${values.length}, minmax(0, 1fr))` }}>
      {values.map((v, i) => {
        const now = i === values.length - 1;
        return (
          <span key={i} className="grid justify-items-center gap-1.5 font-sans text-[12px] leading-4 tabular-nums" style={now ? ink : ink3}>
            <span>{say(v)}</span>
            <span className="w-full rounded-[4px]" style={{ height: 8 + (v / most) * 64, background: now ? "var(--adm-accent)" : "var(--adm-line-strong)" }} />
            <span>{labels[i]}</span>
          </span>
        );
      })}
    </div>
  );
}

export function Stepper({ label, value, onChange, min = 0 }: { label: string; value: number; onChange: (n: number) => void; min?: number }) {
  const side = "adm-control grid size-11 place-items-center rounded-[10px] disabled:opacity-40";
  return (
    <span className="inline-grid grid-cols-[44px_44px_44px] items-center rounded-[10px]" style={{ boxShadow: "inset 0 0 0 1px var(--adm-line-strong)" }}>
      <button type="button" aria-label={`One fewer ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)} className={side} style={{ ...bare, ...ink }}>
        <Minus size={16} />
      </button>
      <output className="text-center font-sans text-[15px] font-medium tabular-nums" style={ink}>
        {value}
      </output>
      <button type="button" aria-label={`One more ${label}`} onClick={() => onChange(value + 1)} className={side} style={{ ...bare, ...ink }}>
        <Plus size={16} />
      </button>
    </span>
  );
}

/** A quiet raised place, for the one thing that is being written or sent. */
export const Tray = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`grid gap-3 rounded-[12px] p-3.5 ${className}`} style={{ background: "var(--adm-sheet)", boxShadow: "inset 0 0 0 1px var(--adm-line-strong)" }}>
    {children}
  </div>
);

/** Several facts at once, two across. */
export function Figures({ rows }: { rows: readonly { name: string; value: ReactNode; onOpen?: () => void }[] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-8 sm:grid-cols-4 sm:gap-x-6">
      {rows.map((r) => (
        <div key={r.name} className="py-2.5" style={{ borderTop: line }}>
          <dt className="font-sans text-[12.5px] leading-4" style={ink3}>
            {r.name}
          </dt>
          <dd className="mt-1 font-sans text-[18px] font-medium leading-6 tabular-nums" style={ink}>
            {r.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Space between a page's parts. */
export const Part = ({ children, className = "" }: { children: ReactNode; className?: string }) => <section className={`mt-11 ${className}`}>{children}</section>;
