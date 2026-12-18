"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode, type TextareaHTMLAttributes } from "react";

import { Head } from "../money/Head";

/**
 * The product editor's parts, in the admin's calm design (docs/plans/v2.0/admin-calm.md; docs/plans/shop/product-editor.md;
 * his word, 2026-12-18: "make sure the UI and UX experience is high quality and everything's just kept together"):
 * fields are lines, not boxes; every section opens with one short heading and at most one quiet line; labels are short
 * nouns; a figure carries its unit beside it ($, cm, days) instead of in its label. The same lines and labels as the
 * release notes' editor (components/admin/releases/notes.tsx), whose own copy its test holds in place.
 */

/** A field drawn as a line under its words: no box, a fine edge that darkens while it is written in. */
export const LINE =
  "block min-h-11 w-full min-w-0 resize-none border-b bg-transparent px-0 pb-1.5 pt-1 font-sans text-[15px] transition-colors " +
  "border-[color:var(--adm-line-strong)] text-[color:var(--adm-ink)] placeholder:text-[color:var(--adm-ink-3)] " +
  "focus:outline-none focus:border-[color:var(--adm-ink-2)] pointer-fine:min-h-10";

/** The same line, as wide as its figure (a count of days): its width is the caller's. */
export const LINE_SHORT = LINE.replace("w-full ", "");

/** A field's label: a short noun in the third ink. */
export const LABEL = "block font-sans text-[12px] text-[color:var(--adm-ink-3)]";

/** A figure's field without the browser's little arrows: a figure is typed, and the arrows crowd its unit. */
export const NO_SPIN = "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

/** The bare input inside an Affixed line: the line is the wrapper's. */
const BARE =
  "min-h-11 min-w-0 flex-1 bg-transparent px-0 pb-1.5 pt-1 font-sans text-[15px] tabular-nums pointer-fine:min-h-10 text-[color:var(--adm-ink)] placeholder:text-[color:var(--adm-ink-3)] " +
  "focus:outline-none focus:bg-transparent " +
  NO_SPIN;

export const BARE_INPUT = BARE;

/** A section: one heading, at most one quiet line, an action at its end, then what it holds. */
export function Section({
  title,
  desc,
  action,
  className = "",
  children,
  ...rest
}: {
  title: string;
  desc?: ReactNode;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
} & Record<`data-${string}`, string>) {
  return (
    <section className={`min-w-0 ${className}`} {...rest}>
      <Head title={title} desc={desc} action={action} />
      {children}
    </section>
  );
}

/** A label over its field, and a quiet line under it when the field has one to say (a price's margin). */
export function Field({ label, hint, className = "", children }: { label: string; hint?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className={LABEL}>{label}</span>
      {children}
      {hint ? <span className="mt-1 block font-sans text-[12px] tabular-nums text-[color:var(--adm-ink-3)]">{hint}</span> : null}
    </label>
  );
}

/** The same for a field that is a button (the panel's Select), which a <label> would click twice. */
export function FieldOf({ id, label, className = "", children }: { id: string; label: string; className?: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <span id={id} className={LABEL}>
        {label}
      </span>
      {children}
    </div>
  );
}

/** A line with its unit beside the figure ($ 55.99, 14 days): the unit in the third ink, the line darkening as it is written in. */
export function Affixed({ before, after, children, className = "" }: { before?: string; after?: string; children: ReactNode; className?: string }) {
  return (
    <span
      className={`flex items-center gap-1 border-b border-[color:var(--adm-line-strong)] transition-colors focus-within:border-[color:var(--adm-ink-2)] ${className}`}
      data-affixed=""
    >
      {before ? <span className="font-sans text-[15px] text-[color:var(--adm-ink-3)]">{before}</span> : null}
      {children}
      {after ? <span className="shrink-0 font-sans text-[13px] text-[color:var(--adm-ink-3)]">{after}</span> : null}
    </span>
  );
}

/** A quiet text button: a section's action, a line's tool. A finger's height on a phone, a mouse's on a computer. */
export function QuietButton({
  children,
  onClick,
  disabled,
  pressed,
  danger,
  ...rest
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  pressed?: boolean;
  danger?: boolean;
} & Record<`aria-${string}` | `data-${string}`, string | boolean | undefined>) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pressed}
      className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-[var(--adm-radius-sm)] px-2.5 font-sans text-[12.5px] font-medium transition-colors hover:bg-[var(--adm-nav-on)] disabled:opacity-40 aria-pressed:bg-[var(--adm-nav-on)] pointer-fine:min-h-8 pointer-fine:min-w-0"
      style={{ color: danger ? "var(--adm-critical)" : pressed ? "var(--adm-ink)" : "var(--adm-ink-2)" }}
      {...rest}
    >
      {children}
    </button>
  );
}

/** Before paint in the browser; nothing on the server, where a page is drawn once and never measured. */
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** A text box as tall as its words: by CSS where the browser can, by its scroll height where it cannot. */
export function Grow(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const { className = "", ...rest } = props;
  useBeforePaint(() => {
    const el = ref.current;
    if (!el || (typeof CSS !== "undefined" && CSS.supports?.("field-sizing", "content"))) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [props.value]);
  return <textarea ref={ref} rows={1} {...rest} className={`field-sizing-content ${className}`} />;
}
