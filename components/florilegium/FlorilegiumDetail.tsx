"use client";

// A gathering (update notes, N12): its cover across the head, grown out of the tile it was opened from; its name, and what
// can be done with the whole of it; then its lines, a card each (./LineCard.tsx). The cover is made of the faces of those who
// speak in it (lib/florilegium/pictures.ts), so no gathering is without one.
//
// A line taken out goes with the lines under it gliding up, and comes back at Undo. A reader without Plus reads the whole of
// what they kept here and is given no button that changes it (`readOnly`, ./FlorilegiumGate.tsx).

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { More } from "@/components/ui/icons/More";
import { Pen } from "@/components/ui/icons/Pen";
import { Quill } from "@/components/ui/icons/Quill";
import { Share } from "@/components/ui/icons/Share";
import { Sheet } from "@/components/ui/Sheet";
import { UndoBar } from "@/components/ui/UndoBar";
import { cn } from "@/lib/cn";
import { florilegiumAsText } from "@/lib/florilegium/asText";
import { useFlorilegia, type Florilegium, type FlorilegiumItem } from "@/lib/florilegium/florilegium";
import { hideGathering, showGathering } from "@/lib/florilegium/gatheringNow";
import { groupLines, type Gathered, type VerseItem } from "@/lib/florilegium/groupLines";
import { gatheringPictures, linePicture } from "@/lib/florilegium/pictures";
import { writeInGathering } from "@/lib/journal/gatheringActions";
import { lineBlock } from "@/lib/journal/gatherings";
import { goBack } from "@/lib/nav/goBack";
import { useIsNative } from "@/lib/platform/native";
import { useCoversVersion } from "@/lib/readAloud/useCovers";
import { shareText } from "@/lib/share/shareImage";
import { movePage } from "@/lib/ui/inPageMove";
import { printPart } from "@/lib/ui/printPart";
import { useAfterOpening, useRowsNow } from "@/lib/ui/useRowsNow";
import { useUndo } from "@/lib/ui/useUndo";
import { useMounted } from "@/lib/useMounted";

import { GatheringCover, headShape } from "./Cover";
import { FLOR_TITLE } from "./florStyle";
import { GatheringPages } from "./GatheringPages";
import { gatheringCarry } from "./GatheringTile";
import { HowToGather } from "./HowToGather";
import { LineCard, PassageCard } from "./LineCard";
import { LinePicture } from "./LinePicture";
import { LineSheet, type OpenLine } from "./LineSheet";
import { NameSheet } from "./NameSheet";
import { PassageSheet } from "./PassageSheet";

// Before the browser draws, where there is one: the bar takes the gathering's name in the same frame as the page.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** The cards a phone shows under the head as the page opens, and a tablet. The rest are drawn the moment after (lib/ui/useRowsNow.ts). */
const firstCards = () => (typeof window !== "undefined" && window.innerWidth < 700 ? 2 : 5);

/** Words longer than this take the whole width of their card: beside a face they would stand twelve lines tall. */
const BESIDE_A_FACE = 170;

/** The cards, and for each whether it is the one that shows its voice large: the first of each, when it is short enough. */
function cardsOf(items: readonly FlorilegiumItem[], native: boolean) {
  const seen = new Set<string>();
  return groupLines(items).map((g) => {
    const picture = linePicture(g.kind === "line" ? g.item : g.verses[0], native);
    const large = g.kind === "line" && picture !== null && !seen.has(picture.key) && g.item.text.length <= BESIDE_A_FACE;
    if (picture && large) seen.add(picture.key);
    return { g, picture, large };
  });
}

export function FlorilegiumDetail({ id, readOnly = false }: { id: string; readOnly?: boolean }) {
  const { t, tn } = useTranslate();
  const native = useIsNative();
  const router = useRouter();
  const mounted = useMounted();
  const { florilegia, remove, rename, removeItems, putBack, setItemNote } = useFlorilegia();
  // A gathering just deleted stays drawn while the page goes back, so the reader never sees it say it is gone.
  const [deleted, setDeleted] = useState<Florilegium | undefined>(undefined);
  const f = useMemo(() => florilegia.find((x) => x.id === id) ?? deleted, [florilegia, id, deleted]);
  // Not kept between draws: the books' covers can change while the page is open.
  useCoversVersion();
  const cards = f ? cardsOf(f.items, native) : [];
  const faces = f ? gatheringPictures(f, native) : [];
  const head = headShape(faces.length);
  const list = useRef<HTMLUListElement>(null);
  const drawn = useRowsNow(cards.length, firstCards());
  const opened = useAfterOpening();
  const undo = useUndo();
  const [line, setLine] = useState<OpenLine | null>(null);
  const [passage, setPassage] = useState<readonly VerseItem[] | null>(null);
  const [sharing, setSharing] = useState<FlorilegiumItem | null>(null);
  const [more, setMore] = useState(false);
  const [naming, setNaming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const openId = f?.id;
  const openTitle = f?.title;
  useIsoLayoutEffect(() => {
    if (openId === undefined || openTitle === undefined) return;
    showGathering(openId, openTitle);
    return () => hideGathering(openId);
  }, [openId, openTitle]);

  if (!f) {
    // On the server, and before the device's own gatherings are read, there is nothing to say yet.
    if (!mounted) return null;
    return (
      <div className="pt-6 text-center" data-gathering-gone="">
        <h1 className="sr-only">{t("study.florilegium.title")}</h1>
        <p className="ui-text text-quiet">{t("study.florilegium.gone")}</p>
        <Link href="/florilegium" className="ui-quiet tap-press mt-5">
          {t("study.florilegium.backToYours")}
        </Link>
      </div>
    );
  }

  const takeOut = (ids: readonly string[]) => {
    const was = f.items;
    const card = list.current?.querySelector(`[data-card="${CSS.escape(ids[0])}"]`) ?? list.current;
    movePage(() => removeItems(f.id, ids), { grows: [card] });
    undo.offer({ label: t("saved.removed"), restore: () => movePage(() => putBack(f.id, was), { grows: [list.current] }) });
  };
  const write = (item: FlorilegiumItem | null) => {
    if (writeInGathering(f.title, item ? lineBlock(item) : null)) router.push("/journal/");
  };
  const tools = readOnly ? null : { more: setLine, note: (item: FlorilegiumItem) => setLine({ item, note: true }) };

  const card = ({ g, picture, large }: { g: Gathered; picture: ReturnType<typeof linePicture>; large: boolean }) =>
    g.kind === "line" ? (
      <LineCard item={g.item} picture={picture} large={large} onMore={tools ? () => tools.more({ item: g.item }) : undefined} onNote={tools ? () => tools.note(g.item) : undefined} />
    ) : (
      <PassageCard
        verses={g.verses}
        picture={picture}
        onMore={tools ? () => setPassage(g.verses) : undefined}
        onVerse={tools ? (item) => tools.more({ item }) : undefined}
        onNote={tools ? tools.note : undefined}
      />
    );

  return (
    <div data-gathering-page={f.id}>
      <p className="mb-6 hidden md:block native-md-hidden">
        <Link href="/florilegium" className="inline-flex items-center gap-1.5 text-ui font-semibold text-quiet transition-colors hover:text-ink">
          <ChevronLeft size={16} className="shrink-0 rtl:-scale-x-100" />
          {t("study.florilegium.backToYours")}
        </Link>
      </p>

      <div data-print-part="">
        <header>
          <span data-carry-into={gatheringCarry(f.id)} className={cn("relative block overflow-hidden rounded-[22px] print:hidden", head.className)}>
            <GatheringCover pictures={faces} frame={head.frame} className="absolute inset-0" mark={56} />
          </span>
          <h1 id={FLOR_TITLE} className="mt-5 text-balance break-words text-title leading-[1.12] text-ink">
            <bdi>{f.title}</bdi>
          </h1>
          <p className="ui-line mt-1">
            {f.description ? (
              <>
                <bdi>{f.description}</bdi> ·{" "}
              </>
            ) : null}
            <span className="tabular-nums">{f.items.length > 0 ? tn("study.florilegium.lineCount", f.items.length) : t("florNew.noLines")}</span>
          </p>
          {readOnly ? null : (
            <div className="mt-4 flex flex-wrap items-center gap-2" data-gathering-tools="" data-print-hide="">
              <button type="button" onClick={() => write(null)} data-gathering-write="" className="ui-quiet tap-press px-4">
                <Quill size={18} />
                {t("study.florilegium.writePage")}
              </button>
              {/* These two go together: where the row has no room, More never stands on one of its own. */}
              <span className="flex items-center gap-2">
                {f.items.length > 0 ? (
                  <button type="button" onClick={native ? () => void shareText(f.title, florilegiumAsText(f)) : printPart} data-gathering-share="" className="ui-quiet tap-press px-4">
                    {native ? <Share size={18} /> : null}
                    {t(native ? "common.share" : "journal.print")}
                  </button>
                ) : null}
                <button type="button" aria-haspopup="dialog" aria-label={`${t("journal.page.more")}: ${f.title}`} onClick={() => setMore(true)} data-gathering-more="" className="ui-icon tap-press bg-fill">
                  <More size={20} />
                </button>
              </span>
            </div>
          )}
        </header>

        {cards.length > 0 ? (
          <ul ref={list} className="mt-6 grid gap-3" data-gathering-lines="">
            {cards.slice(0, drawn).map((c) => (
              <li key={c.g.key} data-card={c.g.key} className="min-w-0">
                {card(c)}
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {cards.length === 0 && !readOnly ? (
        <div className="mt-8">
          <HowToGather />
        </div>
      ) : null}

      {opened ? <GatheringPages title={f.title} /> : null}

      {/* Nothing is asked for before the page has opened: the sheets come with the rest of it. */}
      {readOnly || !opened ? null : (
        <>
          <LineSheet
            open={line}
            onClose={() => setLine(null)}
            onNote={(item, note) => movePage(() => setItemNote(f.id, item.id, note), { grows: [list.current?.querySelector(`[data-card="${CSS.escape(item.id)}"]`)] })}
            onWrite={write}
            onShare={setSharing}
            onRemove={(item) => takeOut([item.id])}
          />
          <PassageSheet verses={passage} onClose={() => setPassage(null)} onRemove={(verses) => takeOut(verses.map((v) => v.id))} />
          <LinePicture item={sharing} onClose={() => setSharing(null)} />
          <Sheet open={more} onClose={() => setMore(false)} title={f.title} desktop bodyClassName="pt-1">
            <ul className="ui-group">
              <li>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  data-gathering-rename=""
                  onClick={() => {
                    setMore(false);
                    setNaming(true);
                  }}
                  className="ui-row"
                >
                  <Pen size={20} />
                  <span className="flex-1">{t("florNew.rename")}</span>
                </button>
              </li>
            </ul>
            <button
              type="button"
              aria-haspopup="dialog"
              data-gathering-delete=""
              onClick={() => {
                setMore(false);
                setDeleting(true);
              }}
              className="ui-quiet tap-press mt-3 w-full text-red"
            >
              {t("study.florilegium.deleteThis")}
            </button>
          </Sheet>
          <NameSheet open={naming} was={f.title} onClose={() => setNaming(false)} onName={(name) => rename(f.id, name, f.description)} />
          <ConfirmDialog
            open={deleting}
            title={t("study.florilegium.deleteConfirm")}
            description={t("study.florilegium.deleteDescription")}
            confirmLabel={t("common.delete")}
            cancelLabel={t("study.florilegium.keepIt")}
            destructive
            onCancel={() => setDeleting(false)}
            onConfirm={() => {
              setDeleting(false);
              setDeleted(f);
              remove(f.id);
              goBack(router, "/florilegium");
            }}
          />
          <UndoBar entry={undo.entry} onUndo={undo.undo} />
        </>
      )}
    </div>
  );
}
