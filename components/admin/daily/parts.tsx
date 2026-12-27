"use client";

/**
 * The parts the Daily pages are built from (sheet r3-15, the owner's picks of
 * 2026-10-30): the switch, a card with a quiet title, a figure, an estimate,
 * a row of bars, the lit point, and the small "open" link that makes a row a
 * door. They are drawn the way the sheet drew them, out of the admin's own
 * tokens, so Light is the same parts with the ink and the ground swapped.
 *
 * No data here and no fetch: each page reads its own routes and hands the
 * numbers down.
 */

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";

import { SENSITIVE } from "@/lib/admin/streamer";
import { scrollBehavior, useReducedMotion } from "@/lib/ui/motion";
import { withinRow } from "@/lib/ui/railRange";

/**
 * The switch: a well, the chosen segment solid and lit. For a period (Now,
 * Today, 7 days, 30 days) or a page's views on the phone. `scroll` lets a long
 * set slide on a phone instead of wrapping into a second row.
 */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  scroll = false,
  stretch = false,
  tall = false,
}: {
  options: readonly (readonly [T, string])[];
  value: T;
  onChange: (v: T) => void;
  /** What the switch chooses, for a screen reader. */
  label: string;
  scroll?: boolean;
  /**
   * Fill the width, each segment an equal share (the phone's period switch). "words" gives each its own word's width and
   * shares out what is left: in five equal parts of a phone "This month" ran out of its button, dark on dark.
   */
  stretch?: boolean | "words";
  /**
   * 44px segments on a touch screen, the admin's thumb target: the period switches on a phone, and the phone menu's
   * Operations | Owner (his word, 2026-12-14: "yes make the period buttons 44px"). Set by `adm-seg-tall` in
   * app/admin/admin-theme.css: that sheet is unlayered, so its own heights beat a utility class, and the `min-h-11`
   * this once asked for never applied (the switch measured 38px on a phone, 27px with a mouse).
   */
  tall?: boolean;
}) {
  // A row that scrolls slides to the lit name as it opens and as another is lit: on a phone Traffic's last names stand
  // past the edge, so opened by the search, a link or a reload, Screens and In use were lit out of sight.
  const row = useRef<HTMLDivElement | null>(null);
  const opened = useRef(false);
  useEffect(() => {
    const el = row.current;
    const lit = el?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (el && lit) {
      const at = el.getBoundingClientRect();
      const name = lit.getBoundingClientRect();
      if (name.left < at.left || name.right > at.right) {
        const left = withinRow(el.scrollLeft + name.left + name.width / 2 - (at.left + at.width / 2), el, false);
        el.scrollTo({ left, behavior: opened.current ? scrollBehavior() : ("instant" as ScrollBehavior) });
      }
    }
    opened.current = true;
  }, [value]);
  const group = (
    <div
      role="group"
      aria-label={label}
      className={"adm-seg" + (stretch ? " w-full" : "")}
    >
      {options.map(([id, text]) => (
        <button
          key={id}
          type="button"
          aria-pressed={value === id}
          onClick={() => onChange(id)}
          className={"adm-seg-btn font-sans" + (stretch === "words" ? " flex-auto !px-1.5" : stretch ? " flex-1" : "") + (tall ? " adm-seg-tall" : "")}
        >
          {text}
        </button>
      ))}
    </div>
  );
  return scroll ? <div ref={row} className="adm-seg-scroll -mx-1 px-1">{group}</div> : group;
}

/** A card: a hairline box with a quiet title, and an optional link at the right of it. */
export function Panel({
  title,
  action,
  children,
  className = "",
  style,
  pad = "px-4 py-3.5",
}: {
  title?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  pad?: string;
}) {
  return (
    <section
      className={`relative min-w-0 rounded-[8px] border ${pad} ${className}`}
      style={{ background: "var(--adm-panel)", borderColor: "var(--adm-line)", ...style }}
    >
      {title || action ? (
        <div className="mb-2.5 flex min-w-0 items-center gap-2">
          {title ? (
            <h2 className="min-w-0 flex-1 truncate font-sans text-[12px] font-normal" style={{ color: "var(--adm-ink-3)" }}>
              {title}
            </h2>
          ) : (
            <span className="flex-1" />
          )}
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

/** The small link at the right of a card's title: "Sources", "Open Goals". */
export function PanelLink({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      // hit-44: the link paints 19px tall; a thumb gets 44 (app/globals.css).
      className="hit-44 shrink-0 rounded-[4px] font-sans text-[12px] underline decoration-[var(--adm-line-strong)] underline-offset-[3px] hover:decoration-[var(--adm-ink-2)]"
      style={{ color: "var(--adm-ink-2)" }}
    >
      {children}
    </button>
  );
}

/** The chevron a door wears at its right edge. */
export function Chevron({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M8 4.5l5.5 5.5L8 15.5" />
    </svg>
  );
}

/** "Orders >": where a row goes, quiet, at its right. */
export function GoLabel({ children }: { children?: ReactNode }) {
  return (
    <span className="ml-auto flex shrink-0 items-center gap-1 font-sans text-[12px]" style={{ color: "var(--adm-ink-3)" }}>
      {children}
      <Chevron />
    </span>
  );
}

/** A reader on the site now, as a mark: the lit point. */
export function LiveDot({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`adm-live-dot ${className}`} />;
}

/**
 * A figure in the words' face, its digits even, never glowing (his word, 2026-12-17: "10, yes");
 * `sensitive` blurs it under streamer mode (money, always).
 */
export function Figure({
  children,
  size = 27,
  sensitive = false,
  className = "",
}: {
  children: ReactNode;
  size?: number;
  sensitive?: boolean;
  className?: string;
}) {
  return (
    <span className={`adm-fig ${sensitive ? SENSITIVE : ""} ${className}`} style={{ fontSize: size }}>
      {children}
    </span>
  );
}

/** An estimate: the figure over a dashed line, and the word "est." beside it. */
export function Est({ children, word = true }: { children: ReactNode; word?: boolean }) {
  return (
    <>
      <span className="adm-est">{children}</span>
      {word ? (
        <span className="ml-1.5 font-sans text-[11px] font-medium tracking-normal" style={{ color: "var(--adm-ink-3)" }}>
          est.
        </span>
      ) : null}
    </>
  );
}

/**
 * One of a page's headline numbers: a quiet label, the figure, one grey line
 * under it, and a lit point in the corner when it counts readers live.
 */
export function FigureCard({
  label,
  value,
  sub,
  live = false,
  sensitive = false,
  unread = false,
  extra,
}: {
  label: string;
  value: ReactNode;
  sub: ReactNode;
  live?: boolean;
  sensitive?: boolean;
  /** The value is a word ("Not measured"), not a number: set it small. */
  unread?: boolean;
  extra?: ReactNode;
}) {
  return (
    <div
      className="relative min-w-0 rounded-[8px] border px-4 pb-3 pt-3.5"
      style={{ background: "var(--adm-panel)", borderColor: "var(--adm-line)" }}
    >
      {live ? <LiveDot className="absolute end-4 top-[18px]" /> : null}
      <p className="truncate font-sans text-[11.5px]" style={{ color: "var(--adm-ink-3)" }}>
        {label}
      </p>
      <p className="mt-2.5 flex min-h-[29px] items-center">
        {unread ? (
          <span className="font-sans text-[13px]" style={{ color: "var(--adm-ink-3)" }}>
            {value}
          </span>
        ) : (
          <Figure sensitive={sensitive}>
            {value}
          </Figure>
        )}
      </p>
      <p className="mt-1.5 truncate font-sans text-[11.5px]" style={{ color: "var(--adm-ink-3)" }}>
        {sub}
      </p>
      {extra ? <div className="mt-2.5">{extra}</div> : null}
    </div>
  );
}

export type BarRow = { key: string; label: ReactNode; value: number; shown?: ReactNode };

/**
 * Rows of bars: a label, a track filled by the value, and the number. The
 * first is lit unless `lit` is false. `max` sets the full track; by default
 * the largest row fills it.
 */
export function Bars({
  rows,
  max,
  labelWidth = 110,
  numberWidth = 46,
  lit = true,
  sensitive = false,
}: {
  rows: BarRow[];
  max?: number;
  labelWidth?: number;
  numberWidth?: number;
  lit?: boolean;
  sensitive?: boolean;
}) {
  const top = Math.max(1, max ?? Math.max(0, ...rows.map((r) => r.value)));
  return (
    <ul className="space-y-0">
      {rows.map((r, i) => (
        <li key={r.key} className="flex h-[27px] items-center gap-2.5 font-sans text-[12.5px]" style={{ color: "var(--adm-ink-2)" }}>
          <span className="shrink-0 truncate" style={{ width: labelWidth }}>
            {r.label}
          </span>
          <span className="adm-hbar-track" aria-hidden>
            <span
              className="adm-hbar-fill"
              data-lit={lit && i === 0 ? true : undefined}
              style={{ width: `${Math.max(0, Math.min(100, (r.value / top) * 100)).toFixed(1)}%` }}
            />
          </span>
          <span
            className={"shrink-0 text-right font-sans tabular-nums text-[12px] font-medium " + (sensitive ? SENSITIVE : "")}
            style={{ width: numberWidth, color: "var(--adm-ink)" }}
          >
            {r.shown ?? r.value.toLocaleString("en-US")}
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Two weeks as a line, under a figure: no axis, the last point lit. `dash` is
 * the period before, dashed, when there is one. Nothing is drawn for fewer
 * than two points, because a line needs two.
 */
export function Spark({
  values,
  dash,
  width = 158,
  height = 26,
  label,
}: {
  values: readonly number[];
  dash?: readonly number[];
  width?: number;
  height?: number;
  /** What the line shows, for a screen reader. */
  label: string;
}) {
  if (values.length < 2) return <div style={{ height }} aria-hidden />;
  const all = dash ? [...values, ...dash] : [...values];
  const max = Math.max(...all);
  const min = Math.min(...all);
  const x = (i: number, n: number) => 2 + (i * (width - 6)) / Math.max(1, n - 1);
  const y = (v: number) => height - 3 - ((v - min) / (max - min || 1)) * (height - 7);
  const path = (a: readonly number[]) => a.map((v, i) => `${i ? "L" : "M"}${x(i, a.length).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const last = values.length - 1;
  return (
    // The line stretches with its card; the last point is drawn over it in
    // HTML so it stays a round point at any width.
    <div className="relative" style={{ height }}>
      <svg
        role="img"
        aria-label={label}
        width="100%"
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="none"
        className="block overflow-visible"
      >
        {dash && dash.length > 1 ? (
          <path d={path(dash)} fill="none" stroke="var(--adm-ink-3)" strokeWidth={1.2} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />
        ) : null}
        <path d={path(values)} fill="none" stroke="var(--adm-ink)" strokeWidth={1.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span
        aria-hidden
        className="absolute h-[5px] w-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          left: `${((x(last, values.length) / width) * 100).toFixed(2)}%`,
          top: y(values[last]),
          background: "var(--adm-ink)",
          boxShadow: "var(--adm-lit-soft)",
        }}
      />
    </div>
  );
}

/**
 * A period as a line over a soft area, the period before it dashed, the last
 * point lit, and three marks under it (its first day, its middle, today).
 * With `median`, a dotted line runs across at that value with its figure on
 * it. With `days`, one label per point, any day can be picked (the owner,
 * 2026-11-02: "ensure you can highlight each single day on the chart"): a
 * mouse over it, a tap or a drag on a phone, or the arrow keys, and a line,
 * the point and a label with its day and figure come up. A mouse leaving
 * lets it go; a tap stays until the next. The line stretches with its card;
 * the marks, the points and the labels are HTML so they keep their size.
 *
 * IT DRAWS ITSELF (the owner, 2026-11-04: "can you add animations to the
 * chart? Because when we revamped the design, they removed it"). The line
 * and its area sweep in from the left when the chart opens and again each
 * time `drawKey` changes (the range, what it counts), and the last point and
 * the median's figure arrive as the sweep ends. A live refresh of the same
 * chart does not replay it. A clip, not a dash: the line keeps its width
 * when the card stretches (non-scaling stroke), which a dash length measured
 * on the path would not match. Off with the panel's Motion switch, read
 * through useReducedMotion, never a media query (admin-theme.css says why).
 */
export function TrendLine({
  values,
  before,
  median,
  days,
  valueText = (v) => v.toLocaleString("en-US"),
  marks,
  height = 150,
  label,
  drawKey = "",
  overlays = [],
  soFar = false,
}: {
  values: readonly number[];
  before?: readonly number[];
  median?: { value: number; text: string } | null;
  days?: readonly string[];
  /** A value as the picked day's label says it. */
  valueText?: (v: number) => string;
  marks: [string, string, string];
  height?: number;
  label: string;
  /** What the chart shows; a change replays the draw. The same chart refreshed keeps its key. */
  drawKey?: string;
  /**
   * More lines on the same days (his pick A on sheet r3-35, switches on one
   * chart: Page views and Signups beside Visitors). Each is drawn to its own
   * height, so a count of ten a day and one of seven thousand both have a
   * shape; the picked day says every figure in words.
   */
  overlays?: readonly { values: readonly number[]; valueText: (v: number) => string; dash: string }[];
  /** The last point is the day still running (his pick A on r3-36): its stretch dashed, its point open. */
  soFar?: boolean;
}) {
  const reduced = useReducedMotion();
  const W = 600;
  // Letters and digits only: the id goes into url(#...), where React's own marks are awkward.
  const gid = `adm-trend-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  // The pick remembers how many points it was made on, so a new range lets it go.
  const [pick, setPick] = useState<{ i: number; of: number } | null>(null);
  if (values.length < 2) return <Quiet className="py-6">Not enough days to draw yet.</Quiet>;
  const max = Math.max(1, ...values, ...(before ?? [])) * 1.12;
  const x = (i: number, n: number) => (i * W) / Math.max(1, n - 1);
  const y = (v: number) => height - (v / max) * height;
  // `of` is how many days the chart holds: a line that stops a day early still stands over its own days.
  const path = (a: readonly number[], of = a.length) => a.map((v, i) => `${i ? "L" : "M"}${x(i, of).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const last = values.length - 1;
  const canPick = Boolean(days && days.length === values.length);
  const picked = canPick && pick && pick.of === values.length ? pick.i : null;
  const pickAt = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
    setPick({ i: Math.round(f * last), of: values.length });
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") return setPick(null);
    const from = picked ?? last;
    const to = e.key === "ArrowLeft" ? from - 1 : e.key === "ArrowRight" ? from + 1 : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (to === null) return;
    e.preventDefault();
    setPick({ i: Math.min(last, Math.max(0, to)), of: values.length });
  };
  const said = (i: number) =>
    [days?.[i] ?? "", valueText(values[i]), ...overlays.map((o) => (o.values[i] === undefined ? "" : o.valueText(o.values[i])))]
      .filter(Boolean)
      .join(", ");
  // An overlay to its own height, on the same days.
  const pathOwn = (a: readonly number[]) => {
    const top = Math.max(1, ...a) * 1.12;
    return a.map((v, i) => `${i ? "L" : "M"}${x(i, a.length).toFixed(1)},${(height - (v / top) * height).toFixed(1)}`).join("");
  };
  const at = picked === null ? 0 : (picked / last) * 100;
  return (
    <div>
      <div
        className="relative"
        style={{ height, touchAction: canPick ? "pan-y" : undefined, cursor: canPick ? "crosshair" : undefined }}
        {...(canPick
          ? {
              role: "slider",
              tabIndex: 0,
              "aria-label": "Pick a day",
              "aria-valuemin": 0,
              "aria-valuemax": last,
              "aria-valuenow": picked ?? last,
              "aria-valuetext": said(picked ?? last),
              onPointerDown: pickAt,
              onPointerMove: pickAt,
              onPointerLeave: (e: PointerEvent<HTMLDivElement>) => {
                if (e.pointerType === "mouse") setPick(null);
              },
              onKeyDown: onKey,
            }
          : {})}
      >
        <svg
          key={`draw:${drawKey}`}
          role="img"
          aria-label={label}
          width="100%"
          height={height}
          viewBox={`0 0 ${W} ${height}`}
          preserveAspectRatio="none"
          className={`block overflow-visible${reduced ? "" : " adm-trend-draw"}`}
        >
          <defs>
            <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="var(--adm-ink)" stopOpacity={0.17} />
              <stop offset="1" stopColor="var(--adm-ink)" stopOpacity={0} />
            </linearGradient>
          </defs>
          {[1, 2, 3].map((k) => (
            <line key={k} x1={0} x2={W} y1={(height * k) / 4} y2={(height * k) / 4} stroke="var(--chart-grid)" vectorEffect="non-scaling-stroke" />
          ))}
          <line x1={0} x2={W} y1={height} y2={height} stroke="var(--adm-line-strong)" vectorEffect="non-scaling-stroke" />
          {before && before.length > 1 ? (
            <path d={path(before)} fill="none" stroke="var(--adm-ink-3)" strokeWidth={1.3} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
          ) : null}
          <path d={`${path(values)}L${x(last, values.length)},${height}L0,${height}Z`} fill={`url(#${gid})`} />
          {overlays.map((o, k) => (
            <path
              key={k}
              d={pathOwn(o.values)}
              fill="none"
              stroke="var(--adm-ink-2)"
              strokeWidth={1.4}
              strokeDasharray={o.dash}
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {soFar ? (
            <>
              <path d={path(values.slice(0, last), values.length)} fill="none" stroke="var(--adm-ink)" strokeWidth={1.8} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
              <path
                d={`M${x(last - 1, values.length).toFixed(1)},${y(values[last - 1]).toFixed(1)}L${x(last, values.length).toFixed(1)},${y(values[last]).toFixed(1)}`}
                fill="none"
                stroke="var(--adm-ink)"
                strokeWidth={1.8}
                strokeDasharray="3 4"
                vectorEffect="non-scaling-stroke"
              />
            </>
          ) : (
            <path d={path(values)} fill="none" stroke="var(--adm-ink)" strokeWidth={1.8} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          )}
          {median ? (
            <line x1={0} x2={W} y1={y(median.value)} y2={y(median.value)} stroke="var(--adm-ink-2)" strokeWidth={1.2} strokeDasharray="2 4" vectorEffect="non-scaling-stroke" />
          ) : null}
        </svg>
        {median ? (
          <span
            key={`median:${drawKey}`}
            aria-hidden
            className={`absolute left-0 -translate-y-full rounded-[4px] px-1 pb-0.5 font-sans tabular-nums text-[10.5px]${reduced ? "" : " adm-trend-late"}`}
            style={{ top: y(median.value), color: "var(--adm-ink-2)", background: "var(--adm-sheet)" }}
          >
            {median.text}
          </span>
        ) : null}
        <span
          key={`last:${drawKey}`}
          aria-hidden
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: "100%", top: y(values[last]) }}
        >
          <span
            className={`block h-[8px] w-[8px] rounded-full${reduced ? "" : " adm-trend-arrive"}`}
            style={
              soFar
                ? { background: "var(--adm-sheet)", border: "1.6px solid var(--adm-ink)" }
                : { background: "var(--adm-ink)", boxShadow: "var(--adm-lit-soft)" }
            }
          />
        </span>
        {picked !== null ? (
          <>
            <span aria-hidden className="pointer-events-none absolute top-0 w-px" style={{ left: `${at}%`, height, background: "var(--chart-hover)" }} />
            <span
              aria-hidden
              className="pointer-events-none absolute h-[9px] w-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2"
              style={{ left: `${at}%`, top: y(values[picked]), background: "var(--adm-ink)", borderColor: "var(--adm-panel)" }}
            />
            <span
              aria-hidden
              // A picked day's count, or its money, is a figure like any other: the eye hides it.
              className={`pointer-events-none absolute top-1 whitespace-nowrap rounded-[var(--adm-radius-sm)] border px-1.5 py-0.5 font-sans text-eyebrow tabular-nums ${SENSITIVE}`}
              style={{
                left: `${at}%`,
                // The label stays inside the card at either end.
                transform: `translateX(${at < 15 ? "0" : at > 85 ? "-100%" : "-50%"})`,
                background: "var(--adm-sheet)",
                borderColor: "var(--adm-line-strong)",
                color: "var(--adm-ink)",
                boxShadow: "var(--adm-shadow-pop)",
              }}
            >
              {days?.[picked]}
              <span style={{ color: "var(--adm-ink-3)" }}> · </span>
              {valueText(values[picked])}
              {overlays.map((o, k) =>
                o.values[picked] === undefined ? null : (
                  <span key={k}>
                    <span style={{ color: "var(--adm-ink-3)" }}> · </span>
                    {o.valueText(o.values[picked])}
                  </span>
                ),
              )}
            </span>
          </>
        ) : null}
      </div>
      <div aria-hidden className="mt-1.5 flex justify-between font-sans tabular-nums text-[10.5px]" style={{ color: "var(--adm-ink-3)" }}>
        {marks.map((m, i) => (
          <span key={i}>{m}</span>
        ))}
      </div>
    </div>
  );
}

/** One series of a StackedColumns chart. */
export type StackSeries = {
  key: string;
  /** Its word in the key, the pick and the table: "Shop", "Refunds". */
  label: string;
  /** Its mark's colour, always a token: "var(--adm-money-shop)". */
  color: string;
  /** Drawn under the line: what went back. */
  below?: boolean;
  /** In the key only when it holds something in the period. */
  optional?: boolean;
};

/** A gap of the card's own ground between two marks that touch (the data-viz rule: a gap, never a border). */
const STACK_GAP = 2;

/**
 * Columns, one a day or a month, each stacked from the line up by series, a
 * colour each, with a `below` series hung under the line (his word,
 * 2026-11-12: everything to do with money on one chart, "a different color"
 * where the chart tells its sources apart and "all white" where it does not).
 * The period before is one dashed line over them, a total a bucket, the same
 * days side by side. `from` washes the buckets before a series began to be
 * known, so one of them does not read as a bucket that held none of it.
 *
 * Any column can be picked, as on TrendLine: a mouse over it, a tap or a
 * drag on a phone, or the arrow keys; the label then gives the day, its net
 * and every series in it. Under the key, each series with its total for the
 * period; for a screen reader, a table of every bucket. The columns grow from
 * the line when the chart opens and when `drawKey` changes, and stand still
 * with the panel's Motion switch off (useReducedMotion).
 *
 * Built in HTML so a column keeps its rounded end and its width at any size;
 * only the dashed line is drawn in SVG, stretched with the card.
 */
export function StackedColumns({
  series,
  values,
  before,
  days,
  valueText,
  marks,
  height = 150,
  label,
  drawKey = "",
  from = null,
  unit = "day",
}: {
  series: readonly StackSeries[];
  /** values[i][k]: bucket i, series k, never below zero. A `below` series is drawn under the line. */
  values: readonly (readonly number[])[];
  /** The period before, one net figure a bucket, dashed over the columns. */
  before?: readonly number[];
  /** One label a bucket ("Nov 3"), for the pick and the table. */
  days: readonly string[];
  /** A value as the chart says it. A `below` series is handed its amount as a negative. */
  valueText: (v: number) => string;
  marks: [string, string, string];
  height?: number;
  label: string;
  drawKey?: string;
  /** The first bucket a later series is known in; the buckets before it are washed. */
  from?: number | null;
  /** What one bucket is, for the pick and the table's head. */
  unit?: "day" | "month";
}) {
  const reduced = useReducedMotion();
  const [pick, setPick] = useState<{ i: number; of: number } | null>(null);
  const n = values.length;
  if (n === 0) return <Quiet className="py-6">Nothing to draw yet.</Quiet>;

  const amount = (col: readonly number[], k: number) => Math.max(0, col[k] ?? 0);
  const up = values.map((col) => series.reduce((a, s, k) => (s.below ? a : a + amount(col, k)), 0));
  const down = values.map((col) => series.reduce((a, s, k) => (s.below ? a + amount(col, k) : a), 0));
  const net = up.map((u, i) => u - down[i]);
  const shownBefore = (before ?? []).slice(0, n);
  const top = Math.max(1, ...up, ...shownBefore) * 1.12;
  const bottom = Math.max(0, ...down, ...shownBefore.map((v) => -v)) * 1.08;
  // The columns under the line hang a gap below it, so it stays a clean line.
  const reserve = bottom > 0 ? STACK_GAP + 1 : 0;
  const px = (height - reserve) / (top + bottom);
  const zero = top * px;
  const totals = series.map((_, k) => values.reduce((a, col) => a + amount(col, k), 0));
  // Money back is said as a minus, and nothing back as a plain zero, never "-$0".
  const said = (v: number, s: StackSeries) => valueText(s.below && v > 0 ? -v : v);

  // Gridlines at round figures, the highest one carrying its figure, so the
  // chart has a scale; none over a period with nothing in it.
  const step = (() => {
    const raw = top / 1.12 / 3;
    const mag = Math.pow(10, Math.floor(Math.log10(Math.max(1, raw))));
    return ([1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? 10 * mag) || 1;
  })();
  const ticks = Math.max(0, ...up, ...shownBefore) > 0 ? [1, 2, 3].map((k) => k * step).filter((v) => v < top) : [];

  const last = n - 1;
  const picked = pick && pick.of === n ? pick.i : null;
  const pickAt = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const f = Math.min(0.9999, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
    setPick({ i: Math.floor(f * n), of: n });
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") return setPick(null);
    const at = picked ?? last;
    const to = e.key === "ArrowLeft" ? at - 1 : e.key === "ArrowRight" ? at + 1 : e.key === "Home" ? 0 : e.key === "End" ? last : null;
    if (to === null) return;
    e.preventDefault();
    setPick({ i: Math.min(last, Math.max(0, to)), of: n });
  };
  const sayBucket = (i: number) =>
    [
      days[i] ?? "",
      `${valueText(net[i])} net`,
      ...series.flatMap((s, k) => (amount(values[i], k) > 0 ? [`${s.label} ${said(amount(values[i], k), s)}`] : [])),
    ]
      .filter(Boolean)
      .join(", ");

  // One column's marks, from the line outwards: a gap between two that touch,
  // the far end of the outermost rounded, the end at the line square.
  const stack = (col: readonly number[], below: boolean) => {
    const ks = series.flatMap((s, k) => (Boolean(s.below) === below && amount(col, k) > 0 ? [k] : []));
    let used = 0;
    return ks.map((k, j) => {
      const h = amount(col, k) * px;
      const gap = j === 0 ? 0 : STACK_GAP;
      const style: CSSProperties = {
        [below ? "top" : "bottom"]: used + gap,
        height: Math.max(1, h - gap),
        background: series[k].color,
      };
      if (j === ks.length - 1) {
        if (below) style.borderRadius = "0 0 4px 4px";
        else style.borderRadius = "4px 4px 0 0";
      }
      used += h;
      return <span key={series[k].key} className="absolute inset-x-0" style={style} />;
    });
  };

  const W = 600;
  const cx = (i: number) => ((i + 0.5) * W) / n;
  const beforePath =
    shownBefore.length > 1
      ? shownBefore.map((v, i) => `${i ? "L" : "M"}${cx(i).toFixed(1)},${(zero - v * px).toFixed(1)}`).join("")
      : null;
  const at = picked === null ? 0 : ((picked + 0.5) / n) * 100;
  const fromAt = from != null && from > 0 && from < n ? (from / n) * 100 : null;

  return (
    <div>
      <div
        className="relative"
        role="slider"
        tabIndex={0}
        aria-label={`Pick a ${unit}`}
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={picked ?? last}
        aria-valuetext={sayBucket(picked ?? last)}
        onPointerDown={pickAt}
        onPointerMove={pickAt}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setPick(null);
        }}
        onKeyDown={onKey}
        style={{ height, touchAction: "pan-y", cursor: "crosshair" }}
      >
        {fromAt !== null ? (
          // The buckets before `from`, washed: what began to be known later is not known there.
          <span aria-hidden className="absolute inset-y-0 left-0" style={{ width: `${fromAt}%`, background: "var(--chart-empty)" }} />
        ) : null}
        {ticks.map((v) => (
          <span key={v} aria-hidden className="absolute inset-x-0 h-px" style={{ top: zero - v * px, background: "var(--chart-grid)" }} />
        ))}
        {ticks.length > 0 ? (
          <span
            aria-hidden
            className="absolute left-0 -translate-y-full rounded-[4px] px-1 pb-0.5 font-sans tabular-nums text-[10.5px]"
            // Its own ground, except over the wash, where a chip of the card's ground would stand out.
            style={{ top: zero - ticks[ticks.length - 1] * px, color: "var(--adm-ink-3)", background: fromAt === null ? "var(--adm-panel)" : "transparent" }}
          >
            {valueText(ticks[ticks.length - 1])}
          </span>
        ) : null}
        <div key={`draw:${drawKey}`} aria-hidden className="absolute inset-0 flex">
          {values.map((col, i) => (
            <div key={i} className="relative h-full min-w-0 flex-1" style={{ opacity: picked === null || picked === i ? 1 : 0.42 }}>
              {up[i] > 0 ? (
                <div
                  className={`absolute inset-x-0 mx-auto${reduced ? "" : " adm-cols-grow"}`}
                  style={{ width: "clamp(2px, 62%, 24px)", top: zero - up[i] * px, height: up[i] * px, transformOrigin: "bottom" }}
                >
                  {stack(col, false)}
                </div>
              ) : null}
              {down[i] > 0 ? (
                <div
                  className={`absolute inset-x-0 mx-auto${reduced ? "" : " adm-cols-grow"}`}
                  style={{ width: "clamp(2px, 62%, 24px)", top: zero + reserve, height: down[i] * px, transformOrigin: "top" }}
                >
                  {stack(col, true)}
                </div>
              ) : null}
            </div>
          ))}
        </div>
        <span aria-hidden className="absolute inset-x-0 h-px" style={{ top: zero, background: "var(--adm-line-strong)" }} />
        {beforePath ? (
          <svg aria-hidden width="100%" height={height} viewBox={`0 0 ${W} ${height}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 block overflow-visible">
            <path d={beforePath} fill="none" stroke="var(--adm-ink-3)" strokeWidth={1.3} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
          </svg>
        ) : null}
        {picked !== null ? (
          <span
            aria-hidden
            className="pointer-events-none absolute top-1 z-[1] whitespace-nowrap rounded-[var(--adm-radius-sm)] border px-2 py-1 font-sans text-eyebrow tabular-nums"
            style={{
              left: `${at}%`,
              // The label stays inside the card at either end.
              transform: `translateX(${at < 15 ? "0" : at > 85 ? "-100%" : "-50%"})`,
              background: "var(--adm-sheet)",
              borderColor: "var(--adm-line-strong)",
              color: "var(--adm-ink)",
              boxShadow: "var(--adm-shadow-pop)",
            }}
          >
            <span className="block">
              {days[picked]}
              <span style={{ color: "var(--adm-ink-3)" }}> · </span>
              {valueText(net[picked])}
              <span style={{ color: "var(--adm-ink-3)" }}> net</span>
            </span>
            {series.map((s, k) =>
              amount(values[picked], k) > 0 ? (
                <span key={s.key} className="mt-0.5 flex items-center gap-1.5">
                  <span className="inline-block h-[2px] w-2.5 shrink-0 rounded-full" style={{ background: s.color }} />
                  {said(amount(values[picked], k), s)}
                  <span style={{ color: "var(--adm-ink-3)" }}>{s.label}</span>
                </span>
              ) : null,
            )}
          </span>
        ) : null}
      </div>
      <div aria-hidden className="mt-1.5 flex justify-between font-sans tabular-nums text-[10.5px]" style={{ color: "var(--adm-ink-3)" }}>
        {marks.map((m, i) => (
          <span key={i}>{m}</span>
        ))}
      </div>
      <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1.5 font-sans text-[12px]" aria-label="Key">
        {series.map((s, k) =>
          s.optional && totals[k] === 0 ? null : (
            <li key={s.key} className="flex items-center gap-1.5">
              <span aria-hidden className="inline-block h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ background: s.color }} />
              <span style={{ color: "var(--adm-ink-2)" }}>{s.label}</span>
              <span className="font-sans tabular-nums text-[11.5px]" style={{ color: "var(--adm-ink)" }}>
                {said(totals[k], s)}
              </span>
            </li>
          ),
        )}
      </ul>
      {/* In a block: a table set sr-only itself still lays out at full width and widens a phone's page. */}
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              <th scope="col">{unit === "month" ? "Month" : "Day"}</th>
              {series.map((s) => (
                <th key={s.key} scope="col">
                  {s.label}
                </th>
              ))}
              <th scope="col">Net</th>
            </tr>
          </thead>
          <tbody>
            {values.map((col, i) => (
              <tr key={i}>
                <th scope="row">{days[i]}</th>
                {series.map((s, k) => (
                  <td key={s.key}>{said(amount(col, k), s)}</td>
                ))}
                <td>{valueText(net[i])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** A quiet line of words, for a panel that has nothing to draw yet or could not read. */
export function Quiet({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`font-sans text-[12.5px] ${className}`} style={{ color: "var(--adm-ink-3)" }}>
      {children}
    </p>
  );
}

/** A share as the panel says it: "31%", "under 1%", never a bare zero for something that happened. */
export function pct(part: number, whole: number): string {
  if (whole <= 0 || part <= 0) return "0%";
  const p = Math.round((part / whole) * 100);
  return p < 1 ? "under 1%" : `${p}%`;
}
