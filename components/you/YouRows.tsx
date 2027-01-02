"use client";

// The quiet rows at the foot of the You tab: Your rule and Settings, and the
// reader's own rows between them (the EIKON Box, the campaigns they pray
// with). Since 1.8 (note 71, the owner's pick A of r3-25, "the Ladder, then
// the day") they are the lightest thing on the page: a faint list on the
// page's own ground. They were the iOS-style SettingsList, a card as heavy
// as every other part of the tab; the desktop account dashboard keeps that
// list (components/profile/AccountSettingsLinks.tsx).
//
// Each row is the house's row (round 1 of the fifteen screens, the rule he
// approved: "a name, one line, the chevron, a hairline between, in one tray;
// no icon tile; a picture only when it is the thing itself"). Until round 3
// each was led by a glyph on the lit plate Settings is made of: fresh eyes,
// of this list, "puts an icon tile on every row". None of these rows has a
// picture that is the thing itself, so none has anything before its name.

import Link from "next/link";
import type { ReactNode } from "react";

import { ChevronRight } from "@/components/ui/icons/ChevronRight";

/**
 * One row: where it goes, its name and a line under it. `mark` is
 * the Plus mark on a row whose page is Plus's and not yet this reader's
 * (components/billing/PlusMark.tsx): shown, never hidden, and never promised.
 */
/**
 * A row of the reader's own: a page it opens (`href`), or, for the one row whose way in is a sheet on this screen
 * (Learn by heart, round 12 item 19), what a tap does (`onSelect`). Both are drawn alike.
 */
export type YouRow = { label: string; hint?: string; mark?: ReactNode } & ({ href: string; onSelect?: never } | { onSelect: () => void; href?: never });

const ROW = "ui-row";

function RowInside({ it }: { it: YouRow }) {
  return (
    <>
      <span className="ui-words">
        {it.label}
        {it.hint ? <small>{it.hint}</small> : null}
      </span>
      {it.mark ?? null}
      <ChevronRight size={16} aria-hidden className="rtl:-scale-x-100" />
    </>
  );
}

export function YouRows({ items }: { items: readonly YouRow[] }) {
  return (
    <ul className="ui-group">
      {items.map((it) => (
        <li key={it.href ?? it.label}>
          {it.href !== undefined ? (
            <Link href={it.href} className={ROW}>
              <RowInside it={it} />
            </Link>
          ) : (
            <button type="button" onClick={it.onSelect} className={ROW}>
              <RowInside it={it} />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
