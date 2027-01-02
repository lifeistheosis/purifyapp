"use client";

// "Gather into" (1.7), the one way a line is gathered, from a verse and from a Father's passage alike
// (./AddToFlorilegium.tsx). Redrawn with the page (update notes, N12): what is being gathered stands over the list with the
// face of him who said it; a new gathering is the first row, where a reader looks for it; each gathering wears its cover. A
// reader with no gathering yet is asked for a name and nothing else.
//
// One tap keeps the line (his word, build 89). Until then the sheet closed in the same instant, so the reader never saw where
// the line went: now the row takes a check and its count goes up by one, for `SHOWN_MS`, and then the sheet goes.
//
// Words the phone keeps (useFlorilegia), so this works signed out and with no connection. The Plus gate is upstream, where
// the action is offered.

import { useEffect, useRef, useState, type CSSProperties } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { useFolds } from "@/components/theology/useFolds";
import { Check } from "@/components/ui/icons/Check";
import { Plus } from "@/components/ui/icons/Plus";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/cn";
import { itemSource } from "@/lib/florilegium/asText";
import { useFlorilegia, type FlorilegiumItemInput } from "@/lib/florilegium/florilegium";
import { gatheringPictures, linePicture } from "@/lib/florilegium/pictures";
import { useIsNative } from "@/lib/platform/native";
import { useCoversVersion } from "@/lib/readAloud/useCovers";

import { GatheringCover, SourceMark } from "./Cover";
import { wordsSaid } from "./LineBand";

/** How long the sheet shows where the line went before it closes. */
const SHOWN_MS = 750;

type Props = {
  open: boolean;
  /** What is being gathered; the caller's source line, unchanged. */
  item: FlorilegiumItemInput | null;
  onClose: () => void;
  /** A gathering took it: its name, for the button that opened the sheet (./AddToFlorilegium.tsx). */
  onGathered?: (name: string) => void;
};

export function FlorilegiumPickerSheet(props: Props) {
  // A chapter of the Bible holds one of these under every verse: until it is opened it is nothing at all.
  const [opened, setOpened] = useState(props.open);
  if (props.open && !opened) setOpened(true);
  return opened ? <Picker {...props} /> : null;
}

function Picker({ open, item, onClose, onGathered }: Props) {
  const { t, tn } = useTranslate();
  const native = useIsNative();
  useCoversVersion();
  const { florilegia, create, addItem } = useFlorilegia();
  // With no gathering yet there is nothing to choose from: only a name to give.
  const [naming, setNaming] = useState(open && florilegia.length === 0);
  const [title, setTitle] = useState("");
  const [into, setInto] = useState<string | null>(null);
  const closing = useRef<number | null>(null);
  // Open a second time it starts clean: no check left standing on the gathering the last line went to.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setNaming(florilegia.length === 0);
      setTitle("");
      setInto(null);
    }
  }
  useEffect(
    () => () => {
      if (closing.current !== null) window.clearTimeout(closing.current);
    },
    [],
  );

  /** The line is in. The reader is shown where, then the sheet goes. */
  function gathered(id: string, name: string) {
    onGathered?.(name);
    setNaming(false);
    setInto(id);
    if (closing.current !== null) window.clearTimeout(closing.current);
    closing.current = window.setTimeout(() => {
      closing.current = null;
      onClose();
    }, SHOWN_MS);
  }

  function gatherInto(florilegiumId: string, name: string) {
    // A second tap while the first is being shown would gather it twice.
    if (into !== null) return;
    if (item) addItem(florilegiumId, item);
    gathered(florilegiumId, name);
  }

  function createAndGather(e: React.FormEvent) {
    e.preventDefault();
    if (into !== null) return;
    const name = title.trim() || t("study.florilegium.untitled");
    const id = create(name);
    if (item) addItem(id, item);
    setTitle("");
    gathered(id, name);
  }

  return (
    <Sheet open={open} onClose={onClose} title={t(naming ? "study.florilegium.nameNewGathering" : "study.florilegium.gatherInto")} desktop keyboard bodyClassName="pt-1">
      {item ? (
        <TheLine item={item} native={native} />
      ) : null}
      <p className="sr-only" aria-live="polite">
        {into !== null ? t("study.florilegium.gatheredInto", { name: florilegia.find((f) => f.id === into)?.title ?? "" }) : ""}
      </p>
      {naming ? (
        <form onSubmit={createAndGather} className="mt-4" data-florilegium-naming="">
          <input
            dir="auto"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            aria-label={t("study.florilegium.nameNewGathering")}
            placeholder={t("study.florilegium.namePlaceholder")}
            maxLength={80}
            // eslint-disable-next-line jsx-a11y/no-autofocus -- the sheet, or the reader's own tap, asked for a name and nothing else
            autoFocus
            enterKeyHint="done"
            className="ui-field w-full"
          />
          <button type="submit" className="ui-full tap-press mt-3 w-full">
            {t("study.gather")}
          </button>
          {florilegia.length > 0 ? (
            <button type="button" onClick={() => setNaming(false)} className="ui-quiet tap-press mt-3 w-full">
              {t("nav.back")}
            </button>
          ) : null}
        </form>
      ) : (
        <ul className="ui-group mt-3" data-gather-into="">
          <li>
            <button type="button" onClick={() => setNaming(true)} data-florilegium-begin="" className="ui-row">
              <span aria-hidden className="ui-plate grid place-items-center bg-fill text-ink">
                <Plus size={20} />
              </span>
              <span className="flex-1">{t("study.florilegium.beginNew")}</span>
            </button>
          </li>
          {florilegia.map((f) => {
            const here = into === f.id;
            return (
              <li key={f.id}>
                <button type="button" onClick={() => gatherInto(f.id, f.title)} data-gather-row={f.id} data-gathered={here ? "" : undefined} className="ui-row">
                  <GatheringCover pictures={gatheringPictures(f, native, 1)} frame={1} className="ui-plate" mark={20} />
                  <span className="ui-words">
                    <span dir="auto" className="line-clamp-2" data-mock-allow="cut" data-mock-why="a reader's own name for a gathering, after two lines">
                      {f.title}
                    </span>
                    <small className="tabular-nums">{f.items.length > 0 ? tn("study.florilegium.lineCount", f.items.length) : t("florNew.noLines")}</small>
                  </span>
                  <span aria-hidden data-on="" className={cn("ui-check transition-opacity duration-200", here ? "opacity-100" : "opacity-0")}>
                    <Check size={14} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Sheet>
  );
}

/** The line being gathered, over the list: whose it is, and the first of its words. */
function TheLine({ item, native }: { item: FlorilegiumItemInput; native: boolean }) {
  const line = useRef<HTMLElement>(null);
  useFolds(line, item.text);
  return (
    <figure ref={line} className="ui-card flex items-start gap-3 p-3.5" data-gather-line="">
      <SourceMark picture={linePicture(item, native)} book={item.kind === "scripture"} />
      <div className="min-w-0 flex-1">
        {/* Two lines tell which words are being gathered; longer ones fade, as every fold does. */}
        <blockquote {...wordsSaid(item)} data-card-words="" className="post-fold font-serif text-ui text-ink" style={{ lineHeight: 1.5, "--fold-lines": 2, "--fold-lead": 1.5 } as CSSProperties}>
          {item.text}
        </blockquote>
        <figcaption {...(item.kind === "father" ? wordsSaid(item) : { dir: "auto" as const })} className="ui-caption mt-1">
          {itemSource(item)}
        </figcaption>
      </div>
    </figure>
  );
}
