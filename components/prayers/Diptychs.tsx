"use client";

// Those you pray for (/prayers/names): the two lists every Orthodox Christian eventually keeps, the living, prayed for by
// name, and the reposed, commemorated on the anniversary of their falling-asleep. A reader's rule can take them in as one
// of its steps, "Those I pray for", and the prayers chosen in the page's first row remember them before the dismissal.
//
// Local-first: writes go straight to localStorage. The opt-in sync bridge (lib/prayers/sync.ts, installPrayerSyncBridge)
// pushes the lists up to Supabase whenever a signed-in user changes them.
//
// 2.1 (N25; his word for the whole Prayers section: "i want a full redesign"): a page of its own, where it stood under Your
// rule. Its icon is St John the Forerunner, whole, as he prays to Christ for the world in the Deesis. Then In which prayers,
// and the lists, each a group of rows drawn as every list of the app is: Add first, where a long list does not push it
// away, then the names, each with its first letter and one line of what it is. Until 2.1 they were rows of round
// medallions, a name cut short under each.
//
// The names a reader brought from the prayer wall stand after the two lists, each with the day it leaves (1.8, note 73),
// and the prayer campaigns they carry after those (components/campaigns/CampaignNames.tsx, 1.9). A tap opens a name, to
// change it or to remove it: it goes at once, and Undo stands over the page for five seconds.

import { useState } from "react";

import { CampaignNames } from "@/components/campaigns/CampaignNames";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { RememberedIn } from "@/components/prayers/mine/RememberedIn";
import { formatMmDd, NameForm } from "@/components/prayers/NameForm";
import { PlaceChips } from "@/components/prayers/PlaceChips";
import { StageIcon } from "@/components/prayers/StageIcon";
import { SearchField } from "@/components/search/SearchField";
import { Sheet } from "@/components/ui/Sheet";
import { UndoBar } from "@/components/ui/UndoBar";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Plus } from "@/components/ui/icons/Plus";
import type { PrayPlace } from "@/lib/prayers/commemoration";
import { headIcon } from "@/lib/prayers/headIcon";
import { normalize } from "@/lib/search/match";
import {
  deleteIntention,
  reposeDateText,
  restoreIntention,
  upsertIntention,
  useIntentions,
  type Intention,
  type IntentionKind,
} from "@/lib/prayers/storage";
import { updateWallNames, useWallNames } from "@/lib/prayers/useWallNames";
import { markWallPrayed, setWallPlaces, unmarkWallPrayed, waitingWallNames, wallLeavesText, type WallName } from "@/lib/prayers/wallNames";
import { useUndo } from "@/lib/ui/useUndo";

/** A name's first letter, as its language writes a capital: what stands in the row's disc. */
function initialOf(name: string, locale: string): string {
  const first = Array.from(name.trim())[0] ?? "";
  try {
    return first.toLocaleUpperCase(locale);
  } catch {
    return first.toUpperCase();
  }
}

/** What is open in the sheet: a name of a list (null to add one), or one from the wall. */
type Opened = { kind: IntentionKind; entry: Intention | null } | { kind: "wall"; entry: WallName };

export function Diptychs() {
  const { t } = useTranslate();
  const [opened, setOpened] = useState<Opened | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  // Each opening is a fresh sheet: what was typed and not saved is not kept.
  const [openings, setOpenings] = useState(0);
  const { entry, offer, undo } = useUndo();

  function open(next: Opened) {
    setOpened(next);
    setOpenings((n) => n + 1);
    setSheetOpen(true);
  }

  function removeName(kind: IntentionKind, name: Intention, index: number) {
    deleteIntention(kind, name.id);
    setSheetOpen(false);
    offer({ label: t("saved.removed"), restore: () => restoreIntention(kind, name, index) });
  }

  function takeOut({ id }: WallName) {
    updateWallNames((list) => markWallPrayed(list, [id]));
    setSheetOpen(false);
    offer({ label: t("saved.removed"), restore: () => updateWallNames((list) => unmarkWallPrayed(list, [id])) });
  }

  return (
    <section className="prayer-page prayer-page-long bg-page" aria-labelledby="names-title">
      <div className="prayer-two">
        <header className="prayer-two-head">
          <div className="prayer-stage">
            <StageIcon icon={headIcon("names")} data-carry-into="" />
          </div>
          <div className="prayer-two-words">
            <h1 id="names-title" className="prayer-name">
              {t("prayers.mine.namesHeading")}
            </h1>
            <p className="prayer-line">{t("prayers.mine.namesSub")}</p>
          </div>
        </header>

        <div className="prayer-two-rest">
          <RememberedIn />
          <NameList kind="living" heading={t("prayers.diptychs.livingHeading")} onOpen={(name) => open({ kind: "living", entry: name })} />
          <NameList kind="departed" heading={t("prayers.diptychs.reposedHeading")} onOpen={(name) => open({ kind: "departed", entry: name })} />
          <WallList onOpen={(name) => open({ kind: "wall", entry: name })} />
          {/* The campaigns the reader carries (1.9), and "Keep this name?" for one that has ended. Nothing while there are
              none, and none in a build where campaigns are closed. */}
          <CampaignNames Row={NameRow} />
          <p className="ui-caption px-4">{t("prayers.mine.namesNote")}</p>
        </div>
      </div>

      <UndoBar entry={entry} onUndo={undo} />

      {opened && opened.kind === "wall" ? (
        <WallNameSheet key={`${opened.entry.id}:${openings}`} open={sheetOpen} onClose={() => setSheetOpen(false)} entry={opened.entry} onTakeOut={takeOut} />
      ) : opened ? (
        <NameSheet
          key={`${opened.kind}:${opened.entry?.id ?? "new"}:${openings}`}
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          kind={opened.kind}
          entry={opened.entry}
          onRemove={removeName}
        />
      ) : null}
    </section>
  );
}

/** One name: its first letter in a disc, the name, and one line of what it is. */
function NameRow({ name, sub, onOpen }: { name: string; sub?: string | null; onOpen: () => void }) {
  const { locale } = useTranslate();
  return (
    <button type="button" data-name-row="" onClick={onOpen} aria-haspopup="dialog" className="ui-row">
      <span aria-hidden className="ui-face prayer-initial">
        {initialOf(name, locale)}
      </span>
      <span className="ui-words">
        <span className="break-words">
          <bdi>{name}</bdi>
        </span>
        {sub ? <small>{sub}</small> : null}
      </span>
      <ChevronRight size={16} className="rtl:-scale-x-100" />
    </button>
  );
}

/** One of the two lists: Add the first row of it, then its names. */
function NameList({ kind, heading, onOpen }: { kind: IntentionKind; heading: string; onOpen: (entry: Intention | null) => void }) {
  const { t, locale } = useTranslate();
  const items = useIntentions(kind);
  const [query, setQuery] = useState("");
  const q = normalize(query.trim());
  const shown = q ? items.filter((i) => [i.name, i.relationship ?? "", i.note ?? ""].some((s) => normalize(s).includes(q))) : items;
  // One line under a name: what the reader calls them, else the day the list keeps.
  const subOf = (entry: Intention): string | null => {
    if (entry.relationship) return entry.relationship;
    if (kind === "living" && entry.nameday) return `${t("prayers.diptychs.namedayLabel")} ${formatMmDd(entry.nameday, t)}`;
    // Written as the reader's language writes a date, not as typed (note 73).
    if (kind === "departed" && entry.repose) return `${t("prayers.diptychs.reposedLabel")} ${reposeDateText(entry.repose, locale)}`;
    return null;
  };

  return (
    <section aria-labelledby={`diptych-${kind}`} data-names={kind}>
      <h2 id={`diptych-${kind}`} className="ui-heading">
        {heading}
      </h2>
      {items.length > 5 && (
        // The names filter in place, in the app's one field (1.8, r3-12).
        <SearchField value={query} onChange={setQuery} placeholder={t("common.search")} className="mt-3" />
      )}
      <ul className="ui-group mt-3">
        <li>
          <button
            type="button"
            data-name-add=""
            onClick={() => onOpen(null)}
            aria-haspopup="dialog"
            aria-label={`${t("prayers.diptychs.add")}: ${heading}`}
            className="ui-row"
          >
            <span aria-hidden className="ui-face prayer-initial">
              <Plus size={18} />
            </span>
            <span className="ui-words">{t("prayers.diptychs.add")}</span>
          </button>
        </li>
        {shown.map((entry) => (
          <li key={entry.id}>
            <NameRow name={entry.name} sub={subOf(entry)} onOpen={() => onOpen(entry)} />
          </li>
        ))}
        {q && shown.length === 0 ? (
          <li className="ui-row">
            <span className="ui-words text-quiet">{t("bible.noMatches")}</span>
          </li>
        ) : null}
      </ul>
    </section>
  );
}

/**
 * The names from the prayer wall that wait in the reader's prayers (lib/prayers/wallNames.ts), each with the day it leaves.
 * Nothing is drawn while there are none: they come from the wall, not from here.
 */
function WallList({ onOpen }: { onOpen: (entry: WallName) => void }) {
  const { t, locale } = useTranslate();
  const names = waitingWallNames(useWallNames());
  if (names.length === 0) return null;
  return (
    <section aria-labelledby="diptych-wall" data-names="wall">
      <h2 id="diptych-wall" className="ui-heading">
        {t("prayers.diptychs.wallHeading")}
      </h2>
      <ul className="ui-group mt-3">
        {names.map((name) => (
          <li key={name.id} data-wall-name="">
            <NameRow name={name.name} sub={t("prayers.diptychs.wallUntil", { date: wallLeavesText(name.until, locale) })} onOpen={() => onOpen(name)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A name of the reader's own lists, opened: to change it or remove it, or a new one to add. */
function NameSheet({
  open,
  onClose,
  kind,
  entry,
  onRemove,
}: {
  open: boolean;
  onClose: () => void;
  kind: IntentionKind;
  entry: Intention | null;
  onRemove: (kind: IntentionKind, entry: Intention, index: number) => void;
}) {
  const { t } = useTranslate();
  const items = useIntentions(kind);
  const heading = kind === "living" ? t("prayers.diptychs.livingHeading") : t("prayers.diptychs.reposedHeading");
  return (
    <Sheet open={open} onClose={onClose} title={entry ? entry.name : heading} desktop keyboard>
      {entry ? null : (
        // What the list keeps, said where a name is added to it.
        <p className="ui-line">{kind === "living" ? t("prayers.diptychs.livingIntro") : t("prayers.diptychs.reposedIntro")}</p>
      )}
      <NameForm
        kind={kind}
        initial={entry ?? undefined}
        focusFirst={!entry}
        onSave={(next) => {
          upsertIntention(kind, next);
          onClose();
        }}
      />
      {entry ? (
        <button
          type="button"
          data-name-remove=""
          onClick={() => onRemove(kind, entry, items.findIndex((i) => i.id === entry.id))}
          className="ui-quiet tap-press mt-3 w-full"
        >
          {t("prayers.diptychs.remove")}
        </button>
      ) : null}
    </Sheet>
  );
}

/**
 * A name from the prayer wall, opened: the words it asked with, the day it leaves, the prayers it waits in (to change), and
 * Take out of my prayers, as on the wall's own sheet (components/community/AddToPrayersSheet.tsx).
 */
function WallNameSheet({ open, onClose, entry, onTakeOut }: { open: boolean; onClose: () => void; entry: WallName; onTakeOut: (entry: WallName) => void }) {
  const { t, locale } = useTranslate();
  const [choice, setChoice] = useState<PrayPlace[] | null>(null);
  const chosen = choice ?? entry.places;
  return (
    <Sheet open={open} onClose={onClose} title={entry.name} desktop openFull>
      {entry.intention ? (
        <p dir="auto" className="ui-text break-words">
          {entry.intention}
        </p>
      ) : null}
      <p data-wall-leaves="" className="ui-caption mt-1">
        {t("prayers.diptychs.wallUntil", { date: wallLeavesText(entry.until, locale) })}
      </p>
      <p id="wall-name-when" className="ui-line mt-5">
        {t("community.wallAddWhen")}
      </p>
      <div className="mt-2">
        <PlaceChips value={chosen} onChange={setChoice} labelledBy="wall-name-when" />
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={chosen.length === 0}
          onClick={() => {
            updateWallNames((list) => setWallPlaces(list, entry.id, chosen));
            onClose();
          }}
          className="ui-quiet ui-on"
        >
          {t("common.save")}
        </button>
        <button type="button" data-wall-take-out="" onClick={() => onTakeOut(entry)} className="ui-quiet">
          {t("community.wallTakeOut")}
        </button>
      </div>
    </Sheet>
  );
}
