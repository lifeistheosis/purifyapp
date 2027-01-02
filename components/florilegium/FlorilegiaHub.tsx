"use client";

// The Florilegium's first page (update notes, N12: "better florigelium design and system"). It opens on what the reader
// kept, not on a list of names: a few of their own lines, each beside the face of him who said it, to be gone through with a
// thumb; then their gatherings as covers made of the faces in them; then the whole passages to keep, and where a line is
// gathered from.
//
// What a reader without Plus sees of their own, they see here too, to read and nothing more (`readOnly`,
// ./FlorilegiumGate.tsx).

import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Plus } from "@/components/ui/icons/Plus";
import { useToday } from "@/lib/calendar/useToday";
import { deckLines, type DeckLine } from "@/lib/florilegium/deck";
import { useFlorilegia } from "@/lib/florilegium/florilegium";
import { gatheringHref } from "@/lib/florilegium/href";
import { useFlorilegiaSyncedAt, useMinute } from "@/lib/florilegium/syncedAt";
import { dateLocale } from "@/lib/i18n/deviceDates";
import { writeInGathering } from "@/lib/journal/gatheringActions";
import { lineBlock } from "@/lib/journal/gatherings";
import { useIsNative } from "@/lib/platform/native";
import { useCoversVersion } from "@/lib/readAloud/useCovers";
import { todayKey } from "@/lib/rhythm/dayKey";
import { movePage } from "@/lib/ui/inPageMove";
import { useAfterOpening, useRowsNow } from "@/lib/ui/useRowsNow";
import { useMounted } from "@/lib/useMounted";

import { GatheringTile } from "./GatheringTile";
import { HowToGather } from "./HowToGather";
import { LinePicture } from "./LinePicture";
import { LinesDeck } from "./LinesDeck";
import { LineSheet } from "./LineSheet";
import { NameSheet } from "./NameSheet";
import { NewReader } from "./NewReader";
import { WholePassages } from "./WholePassages";

/** The first tiles stand on the first screen, and their pictures come with the page. */
const AT_ONCE = 4;
/** What a phone shows of the page as it opens is drawn at once; the rest the moment after (lib/ui/useRowsNow.ts). */
const phone = () => typeof window !== "undefined" && window.innerWidth < 700;

export function FlorilegiaHub({ readOnly = false }: { readOnly?: boolean } = {}) {
  const { t } = useTranslate();
  const router = useRouter();
  const native = useIsNative();
  const mounted = useMounted();
  const today = useToday();
  useCoversVersion();
  const { florilegia, create, setItemNote } = useFlorilegia();
  const [naming, setNaming] = useState(false);
  const [open, setOpen] = useState<DeckLine | null>(null);
  const [sharing, setSharing] = useState<DeckLine | null>(null);
  const tiles = useRef<HTMLUListElement>(null);
  const lines = useMemo(() => (today ? deckLines(florilegia, todayKey(today)) : []), [florilegia, today]);
  const drawn = useRowsNow(florilegia.length, phone() ? AT_ONCE : 24);
  const after = useAfterOpening();
  const opened = useMemo(() => (open ? { item: open.item, gathering: { title: open.florilegium.title, href: gatheringHref(open.florilegium.id) } } : null), [open]);

  // The gatherings are on the device: the first drawing of a page opened by its address has none of them yet.
  if (!mounted) return null;
  const empty = florilegia.length === 0;

  return (
    <div data-florilegium-hub="" className="grid gap-8 [&>*]:min-w-0">
      {readOnly ? null : empty ? <NewReader onBegin={() => setNaming(true)} /> : <LinesDeck lines={lines} native={native} onOpen={setOpen} onShare={setSharing} />}

      {empty ? null : (
        <section aria-labelledby="florilegium-yours">
          <div className="flex min-h-11 items-center justify-between gap-3">
            <h2 id="florilegium-yours" className="ui-heading min-w-0">
              {t("study.florilegium.yours")}
            </h2>
            {readOnly ? null : (
              <button type="button" onClick={() => setNaming(true)} aria-label={t("study.florilegium.beginNew")} data-florilegium-begin="" className="ui-quiet ui-small hit-44 tap-press shrink-0">
                <Plus size={16} />
                {t("library.new")}
              </button>
            )}
          </div>
          <ul
            ref={tiles}
            data-florilegium-yours=""
            className="mt-2 grid grid-cols-[repeat(auto-fill,minmax(min(100%,calc(148px*var(--letters,1))),1fr))] gap-3 md:grid-cols-[repeat(auto-fill,minmax(calc(190px*var(--letters,1)),1fr))]"
          >
            {florilegia.slice(0, drawn).map((f, i) => (
              <li key={f.id}>
                <GatheringTile f={f} native={native} lazy={i >= AT_ONCE} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* With nothing gathered yet these stand on the first screen. */}
      {readOnly || !(after || empty || !phone()) ? null : (
        <>
          <WholePassages florilegia={florilegia} native={native} />
          <HowToGather />
          <SyncLine />
          <NameSheet
            open={naming}
            onClose={() => setNaming(false)}
            onName={(name) => movePage(() => void create(name), { grows: [tiles.current] })}
          />
          <LineSheet
            open={opened}
            whole
            onClose={() => setOpen(null)}
            onNote={(item, note) => open && setItemNote(open.florilegium.id, item.id, note)}
            onWrite={(item) => {
              if (open && writeInGathering(open.florilegium.title, lineBlock(item))) router.push("/journal/");
            }}
            onShare={() => setSharing(open)}
          />
          <LinePicture item={sharing?.item ?? null} onClose={() => setSharing(null)} />
        </>
      )}
    </div>
  );
}

/** When this device and the reader's others last had the same gatherings: one small line, and only when there is something to say. */
function SyncLine() {
  const { t, locale } = useTranslate();
  const at = useFlorilegiaSyncedAt();
  const minute = useMinute();
  if (!at || minute === 0) return null;
  const ago = Math.max(0, minute - Math.floor(Date.parse(at) / 60_000));
  const rtf = new Intl.RelativeTimeFormat(dateLocale(locale), { numeric: "auto" });
  const when = ago < 60 ? rtf.format(-ago, "minute") : ago < 1440 ? rtf.format(-Math.round(ago / 60), "hour") : rtf.format(-Math.round(ago / 1440), "day");
  return (
    <p className="ui-caption" data-florilegium-synced="">
      {t("ui.lastSynced")} {when}
    </p>
  );
}
