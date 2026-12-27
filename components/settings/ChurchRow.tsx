"use client";

// The reader's own Church, the first row of Settings' calendar (his word, 2026-12-17: "add all", then "All at once";
// docs/plans/jurisdictions.md, step 2). The row shows the Church by its own name (the calendar is the next row's); a tap
// opens the house's sheet (components/ui/Sheet.tsx) with every Church as a row, as the languages are in theirs
// (components/i18n/LanguageSheetList.tsx): its own name in the reader's language, in the order of that language's
// alphabet, the calendar under it, the reader's own in the house's fill with
// its check and in the middle of the sheet as it opens, each row 44px to the touch. One tap chooses: the sheet
// closes, and the calendar the reader follows, the next row, becomes the Church's own.

import { useCallback, useMemo, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Sheet } from "@/components/ui/Sheet";
import { Check } from "@/components/ui/icons/Check";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Church as ChurchIcon } from "@/components/ui/icons/Church";
import { CHURCH_SETTING_OPEN, CHURCHES, churchById, type Church, type ChurchId } from "@/lib/calendar/churches";
import { useChurch } from "@/lib/calendar/useChurch";
import { cn } from "@/lib/cn";

import { Row } from "./LitPanel";

/**
 * What a Church keeps, in one quiet line: its calendar, a Western Pascha where it keeps one, and where its own books'
 * winter weeks follow no rule the course knows, that its winter readings may differ (his word, 2026-12-17: "do
 * recommended"; lib/calendar/churches.ts, `winter`).
 */
export function Keeps({ church }: { church: Church }) {
  const { t } = useTranslate();
  const parts = [church.calendar === "new" ? t("settings.churchNewCalendar") : t("settings.churchOldCalendar")];
  if (church.pascha === "western") parts.push(t("settings.churchWesternPascha"));
  if (church.winter) parts.push(t("settings.churchWinterDiffers"));
  return <>{parts.join(" · ")}</>;
}

/**
 * A Church's name (its own, in the reader's language: `church.<id>`) and, in the sheet, what it keeps under it; or "No
 * Church chosen". The row in Settings shows the name alone: the calendar the reader follows is the next row's (each
 * thing once).
 */
function Words({ church, keeps = true }: { church: Church | null; keeps?: boolean }) {
  const { t } = useTranslate();
  return (
    <span className="min-w-0 flex-1">
      {church ? (
        <span className="block font-sans text-ui font-semibold leading-snug text-paper">{t(`church.${church.id}`)}</span>
      ) : (
        <span className="block font-sans text-ui font-semibold leading-snug text-paper/80">{t("settings.churchNone")}</span>
      )}
      {church && keeps ? (
        <span className="mt-0.5 block font-sans text-caption leading-snug text-paper/60">
          <Keeps church={church} />
        </span>
      ) : null}
    </span>
  );
}

/** The row, once the setting is open: until every Church has passed its check it is not shown ("All at once"). */
export function ChurchRow() {
  return CHURCH_SETTING_OPEN ? <ChurchChooser /> : null;
}

/** The same choice as a row of a tray: the reader's own page (components/profile/KeepTray.tsx). */
export function ChurchChoice() {
  return <ChurchChooser tray />;
}

function ChurchChooser({ tray = false }: { tray?: boolean }) {
  const { t, locale } = useTranslate();
  const [church, choose] = useChurch();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const chosen = churchById(church);
  // In the order of the alphabet by each Church's own name in the reader's language: the list takes no side.
  const sorted = useMemo(
    () => [...CHURCHES].sort((a, b) => t(`church.${a.id}`).localeCompare(t(`church.${b.id}`), locale)),
    [t, locale],
  );

  const close = useCallback(() => {
    setOpen(false);
    // Back on the row that opened it, for a keyboard; the page stays where it was.
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
  }, []);

  function pick(id: ChurchId | null) {
    if (id !== church) choose(id);
    close();
  }

  // As the sheet opens, the reader's own Church in the middle of what it shows (the sheet's body, the list's parent,
  // is what scrolls; the language sheet places the reader's language the same way).
  const placeList = useCallback((el: HTMLUListElement | null) => {
    const scroller = el?.parentElement;
    const row = el?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!scroller || !row) return;
    const s = scroller.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    scroller.scrollTop = Math.max(0, r.top - s.top + scroller.scrollTop - Math.max(0, (s.height - r.height) / 2));
  }, []);

  const row = (c: Church | null) => {
    const on = (c?.id ?? null) === church;
    return (
      <li key={c?.id ?? "none"} role="option" aria-selected={on}>
        <button
          type="button"
          data-church-row={c?.id ?? ""}
          onClick={() => pick(c?.id ?? null)}
          className={cn(
            "flex min-h-11 w-full items-center gap-3 rounded-md border px-3 py-3 text-start motion-safe:transition-colors",
            on ? "border-gold/45 bg-gold/15" : "border-transparent hover:bg-paper/[0.04] active:bg-paper/[0.04]",
          )}
        >
          <Words church={c} />
          {on ? <Check size={18} aria-hidden className="shrink-0 text-paper" /> : null}
        </button>
      </li>
    );
  };

  const sheet = (
    <Sheet open={open} onClose={close} title={t("settings.church")} desktop openFull>
      <ul ref={placeList} role="listbox" aria-label={t("settings.church")} data-church-sheet="" className="space-y-1">
        {row(null)}
        {sorted.map(row)}
      </ul>
    </Sheet>
  );

  if (tray)
    return (
      <>
        <button
          ref={trigger}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          data-church-choose={church ?? "none"}
          onClick={() => setOpen(true)}
          className="tap-press relative flex min-h-[60px] w-full items-center gap-3 px-4 py-3 text-start hover:bg-paper/[0.03]"
        >
          <span aria-hidden className="absolute inset-x-4 top-0 h-px bg-paper/[0.08]" />
          <span className="min-w-0 flex-1">
            <span className="block font-sans text-caption font-semibold text-paper/55">{t("settings.church")}</span>
            <span className={cn("mt-0.5 block font-sans text-ui font-semibold leading-snug", chosen ? "text-paper" : "text-paper/80")}>
              {chosen ? t(`church.${chosen.id}`) : t("settings.churchNone")}
            </span>
          </span>
          <ChevronRight size={15} aria-hidden className="shrink-0 text-paper/45 rtl:-scale-x-100" />
        </button>
        {sheet}
      </>
    );

  return (
    <Row icon={<ChurchIcon size={18} />} label={t("settings.church")} description={t("settings.churchHint")} tour="/settings/calendar">
      <div data-settings-church="" className="mt-3">
        <button
          ref={trigger}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          data-church-choose={church ?? "none"}
          onClick={() => setOpen(true)}
          className="tap-press flex min-h-11 w-full items-center gap-3 rounded-[14px] border border-paper/10 bg-paper/[0.04] px-3 py-2.5 text-start hover:border-paper/20"
        >
          <Words church={chosen} keeps={false} />
          <ChevronRight size={15} aria-hidden className="shrink-0 text-paper/45 rtl:-scale-x-100" />
        </button>
      </div>
      {sheet}
    </Row>
  );
}
