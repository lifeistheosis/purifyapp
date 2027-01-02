"use client";

// What Settings is made of, and every screen that holds switches as it does (Notifications, a campaign, a name's card).
// From 2.3 (his notes 10, 11 and 40: "settings page full redesign") it is the one design's own pieces and nothing beside
// them (docs/plans/update-notes/system/pieces.md): a group of rows, each led by its plain icon, with its switch or its
// chevron at the end, and a choice under its row. No plate under an icon, no glow, no card inside a card.

import Link from "next/link";
import { createContext, useContext, type ReactNode, type Ref } from "react";

import { NewGlow, NewUntilOpened } from "@/components/library/NewMarks";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { cn } from "@/lib/cn";
import { choiceColumns } from "@/lib/ui/choiceColumns";

/**
 * The name of the page a section stands on, where the page is one of Settings' parts (2.1, round 12, 7): the
 * bar above says it, so the section that bears the same name does not say it again.
 */
export const PageNamed = createContext<string | null>(null);

export function Section({
  id,
  title,
  hint,
  under = false,
  children,
}: {
  /** Lets the app-wide search open this screen at the section: its rows for
   *  settings point at /settings#<id> (lib/search/buildCorpus.ts). */
  id?: string;
  /** Left out for a group whose rows say what they are. */
  title?: ReactNode;
  hint?: ReactNode;
  /** A second group under the same heading. */
  under?: boolean;
  children: ReactNode;
}) {
  const named = useContext(PageNamed);
  const head = title && title !== named ? title : null;
  return (
    // scroll-mt clears the bar fixed to the top of a phone.
    <section id={id} className={cn(under ? "mt-3" : "mt-9", "scroll-mt-24 first:mt-0")}>
      {head ? <h2 className="ui-heading px-1">{head}</h2> : null}
      {hint ? <p className={cn("ui-line px-1", head && "mt-1")}>{hint}</p> : null}
      <div className={cn("ui-group", (head || hint) && "mt-3")}>{children}</div>
    </section>
  );
}

/** What a row says: its name, and a line under it. */
function Words({ label, description }: { label: ReactNode; description?: ReactNode }) {
  return (
    <span className="ui-words">
      <span className="break-words">{label}</span>
      {description ? <small>{description}</small> : null}
    </span>
  );
}

const Forward = () => <ChevronRight size={16} className="rtl:-scale-x-100" />;

/**
 * A row: its icon, its name and a line under it, and what it holds. A switch
 * stands at its end (`control`); a choice, the looks or the pictures stand
 * under it (`children`), and under those what the choice means (`sub`). With
 * `href` the row is also the way to a screen of its own, while what it holds
 * stays here (the reading modes, 1.9).
 */
export function Row({
  icon,
  label,
  description,
  control,
  sub,
  href,
  children,
  rowRef,
  tour,
}: {
  icon?: ReactNode;
  label: ReactNode;
  description?: ReactNode;
  control?: ReactNode;
  sub?: ReactNode;
  href?: string;
  children?: ReactNode;
  /** The row's own box, for a choice in it that changes the row's height (it grows as a change inside the page). */
  rowRef?: Ref<HTMLDivElement>;
  /** The row is what an update's tour lights on this page: the page's own address (lib/whatsNew/tour.ts, tourOfRows). */
  tour?: string;
}) {
  return (
    <div ref={rowRef} data-tour={tour} data-row="">
      {href ? (
        <Link href={href} className="ui-row">
          {icon}
          <Words label={label} description={description} />
          <Forward />
        </Link>
      ) : (
        <div className="ui-row">
          {icon}
          <Words label={label} description={description} />
          {tour ? <NewUntilOpened href={tour} className="font-sans text-ui" /> : null}
          {control}
        </div>
      )}
      {tour ? <NewGlow href={tour} /> : null}
      {children || sub ? (
        <div className="px-4 pb-4 pt-0.5">
          {children}
          {sub ? <p className="ui-line mt-2.5">{sub}</p> : null}
        </div>
      ) : null}
    </div>
  );
}

/** A row that opens a screen of its own. */
export function LinkRow({
  href,
  icon,
  label,
  description,
  external = false,
  children,
}: {
  href: string;
  icon?: ReactNode;
  label: ReactNode;
  description?: ReactNode;
  /** A place outside Purify (the Discord): opened apart, as every outside link of the app is. */
  external?: boolean;
  /** Between the words and the chevron: the mark of what is new. */
  children?: ReactNode;
}) {
  const inside = (
    <>
      {icon}
      <Words label={label} description={description} />
      {children}
      <Forward />
    </>
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="ui-row">
        {inside}
      </a>
    );
  }
  return (
    <Link href={href} className="ui-row">
      {inside}
    </Link>
  );
}

/** A row that does something here, drawn as a LinkRow is. */
export function ButtonRow({
  icon,
  label,
  description,
  onClick,
  disabled = false,
  opens = false,
  expanded,
  buttonRef,
  ...data
}: {
  icon?: ReactNode;
  label: ReactNode;
  description?: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  /** It opens a sheet over the page. */
  opens?: boolean;
  expanded?: boolean;
  buttonRef?: Ref<HTMLButtonElement>;
} & { [data: `data-${string}`]: string | undefined }) {
  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      disabled={disabled}
      {...(opens ? { "aria-haspopup": "dialog" as const, "aria-expanded": expanded } : {})}
      {...data}
      className="ui-row disabled:opacity-45"
    >
      {icon}
      <Words label={label} description={description} />
      <Forward />
    </button>
  );
}

export type TrackOption<T extends string> = {
  value: T;
  label: string;
  /** Drawn in place of the label, which then names it to a screen reader (the faces' "Aa"). */
  face?: ReactNode;
};

/**
 * A choice: one of a few, the chosen one in the accent. Null when never
 * answered: then none is. More than three wrap into rows of `cols`. A part is
 * never narrower than its longest word, and they take a second row only where
 * the words do not stand beside each other (German on a small phone).
 */
export function Track<T extends string>({
  value,
  options,
  onChange,
  label,
  cols,
  faces = false,
}: {
  value: T | null;
  options: readonly TrackOption<T>[];
  onChange: (v: T) => void;
  label: string;
  cols?: number;
  /** The tall track whose choices draw themselves (Reader font). */
  faces?: boolean;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("ui-choice", cols && cols < options.length ? "grid" : "flex-wrap")}
      data-faces={faces ? "" : undefined}
      style={cols && cols < options.length ? { gridTemplateColumns: choiceColumns(cols, options.map((o) => o.label)) } : undefined}
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className="min-w-min"
        >
          {o.face ?? o.label}
        </button>
      ))}
    </div>
  );
}

/** On and off. Named by the row it sits in. */
export function Switch({ on, onChange, label, disabled }: { on: boolean; onChange: (on: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className="ui-switch shrink-0"
    />
  );
}
