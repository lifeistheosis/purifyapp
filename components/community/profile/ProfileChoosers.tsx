"use client";

// Build 103 notes 1, 2 and 4 (the owner, 2026-12-05), drawn for his yes: the
// profile editor's two lists in the house's own chooser, the one the patron
// saint's row above them already opens (components/profile/PatronChooser.tsx,
// build 95 note 17): a row in the form that opens the house's sheet, the
// chosen one lit with its check, one tap to choose. The Favorite verse's book
// list was the generic dropdown the patron's chooser left in build 95 (note 1:
// "super unoptimized and laggy"), and the link's platform was Android's own
// grey list for a select (note 2).

import { useCallback, useMemo, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SearchField } from "@/components/search/SearchField";
import { SocialLinkIcon } from "@/components/community/profile/SocialLinkIcon";
import { Check } from "@/components/ui/icons/Check";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { Sheet } from "@/components/ui/Sheet";
import { BOOKS } from "@/lib/bible/books";
import { cn } from "@/lib/cn";
import { SOCIAL_NETWORKS, networkName, type SocialNetwork } from "@/lib/profile/socialLinks";

/** The patron chooser's row: lit with its check when it is the one chosen. */
export const CHOICE_ROW = "flex min-h-12 w-full items-center gap-3 rounded-md border px-3 py-2 text-start motion-safe:transition-colors";
export const CHOICE_LIT = "border-gold/45 bg-gold/15";
export const CHOICE_QUIET = "border-transparent hover:bg-paper/[0.04] active:bg-paper/[0.04]";

/** The form's field, as a row that opens a sheet: its words, and the chevron that says it opens. */
const TRIGGER =
  "tap-press flex h-11 w-full min-w-0 items-center justify-between gap-2 rounded-lg border border-paper/15 bg-night px-3.5 text-start font-sans text-ui text-paper";

export function ChoiceRow({ on, onClick, children, ...rest }: { on: boolean; onClick: () => void; children: React.ReactNode } & Record<`data-${string}`, string>) {
  return (
    <li>
      <button type="button" aria-current={on ? "true" : undefined} onClick={onClick} className={cn(CHOICE_ROW, on ? CHOICE_LIT : CHOICE_QUIET)} {...rest}>
        {children}
        {on ? <Check size={18} aria-hidden className="ms-auto shrink-0 text-paper" /> : null}
      </button>
    </li>
  );
}

/** The Favorite verse's book: a row of the form, and the house's sheet of the books in the Church's order. */
export function BookChooser({ value, onChoose }: { value: string; onChoose: (slug: string) => void }) {
  const { t } = useTranslate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const chosen = BOOKS.find((b) => b.slug === value) ?? null;
  const found = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? BOOKS.filter((b) => b.name.toLowerCase().includes(q)) : BOOKS;
  }, [query]);
  // As the sheet opens, the chosen book in the middle of what it shows, as the
  // patron chooser places the reader's saint (its body, the list's parent, scrolls).
  const placeList = useCallback((el: HTMLDivElement | null) => {
    const scroller = el?.parentElement;
    const row = el?.querySelector<HTMLElement>('[aria-current="true"]');
    if (!scroller || !row) return;
    const s = scroller.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    scroller.scrollTop = Math.max(0, r.top - s.top + scroller.scrollTop - Math.max(0, (s.height - r.height) / 2));
  }, []);
  const pick = (slug: string) => {
    if (slug !== value) onChoose(slug);
    setOpen(false);
    setQuery("");
  };
  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-expanded={open} aria-label={t("profile.verseBook")} data-book-choose={value || "none"} onClick={() => setOpen(true)} className={TRIGGER}>
        <span className={cn("min-w-0 truncate", chosen ? "text-paper" : "text-paper/55")}>{chosen ? chosen.name : t("profile.verseBook")}</span>
        <ChevronDown size={15} aria-hidden className="shrink-0 text-paper/55" />
      </button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={t("profile.verseBook")}
        fill
        desktop
        lead={
          <div className="pb-3 pt-1">
            <SearchField value={query} onChange={setQuery} placeholder={t("profile.verseSearch")} inputRef={field} />
          </div>
        }
      >
        {found.length ? (
          <div ref={query ? undefined : placeList}>
          <ul aria-label={t("profile.verseBook")} className="space-y-0.5" data-book-list="">
            {query ? null : (
              <ChoiceRow on={!value} onClick={() => pick("")}>
                <span className="min-w-0 flex-1 font-sans text-ui text-paper/70">{t("profile.verseNone")}</span>
              </ChoiceRow>
            )}
            {found.map((b) => (
              <ChoiceRow key={b.slug} on={b.slug === value} onClick={() => pick(b.slug)}>
                <span className="min-w-0 flex-1 font-sans text-ui font-semibold text-paper">{b.name}</span>
              </ChoiceRow>
            ))}
          </ul>
          </div>
        ) : (
          <p aria-live="polite" className="px-2 py-6 font-sans text-detail text-paper/60">
            {t("profile.verseNoMatch")}
          </p>
        )}
      </Sheet>
    </>
  );
}

/** A link's platform: the pill in the form, and the house's sheet of the eight, each with its mark. */
export function PlatformChooser({ value, onChoose }: { value: SocialNetwork; onChoose: (k: SocialNetwork) => void }) {
  const { t } = useTranslate();
  const [open, setOpen] = useState(false);
  const name = (n: SocialNetwork) => (n === "website" ? t("profile.linkWebsite") : networkName(n));
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${t("profile.linkNetwork")}: ${name(value)}`}
        data-platform-choose={value}
        onClick={() => setOpen(true)}
        className="tap-press inline-flex h-11 items-center gap-1.5 rounded-lg border border-paper/15 bg-night pe-2 ps-3 font-sans text-detail text-paper"
      >
        <SocialLinkIcon kind={value} size={15} />
        <span>{name(value)}</span>
        <ChevronDown size={14} aria-hidden className="shrink-0 text-paper/55" />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t("profile.sectionLinks")} desktop>
        <ul aria-label={t("profile.sectionLinks")} className="space-y-0.5 pb-2" data-platform-list="">
          {SOCIAL_NETWORKS.map((n) => (
            <ChoiceRow
              key={n}
              on={n === value}
              onClick={() => {
                if (n !== value) onChoose(n);
                setOpen(false);
              }}
            >
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-paper/[0.06] text-paper">
                <SocialLinkIcon kind={n} size={16} />
              </span>
              <span className="min-w-0 flex-1 font-sans text-ui font-semibold text-paper">{name(n)}</span>
            </ChoiceRow>
          ))}
        </ul>
      </Sheet>
    </>
  );
}
