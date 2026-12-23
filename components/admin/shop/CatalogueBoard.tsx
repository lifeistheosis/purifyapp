"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { PiecePanel, type ShelfActions } from "./pieces";
import { Head } from "../money/Head";
import { Thumb } from "../needed/parts";
import { Choice, Empty, OpenRow, TwoSides, bare, ink, ink3, line } from "../parts";
import { SearchInput, ToolbarButton } from "../primitives";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { keepBar } from "@/lib/admin/catalogue";
import { dollars } from "@/lib/eikonBox/costs";
import type { StockLine, StockOrder } from "@/lib/shop/stockPlan";

/**
 * The Catalogue as a list (docs/plans/v2.1/admin-next/README.md; his yes, 2026-12-23: "do all of it"): each piece with
 * its whole photo, its price and what he keeps, the ones that want his eye first. A row opens in its place on a phone,
 * and beside the list on a computer.
 */
export type Listing = {
  id: string;
  title: string;
  photo: string | null;
  priceCents: number;
  costCents: number | null;
  /** How it stands, in a few words. */
  under: string;
  /** Why it wants his eye, or null (lib/admin/catalogue.ts needsLook). */
  look: string | null;
  lines: readonly StockLine[];
  coming: readonly StockOrder[];
};

export function CatalogueBoard<V extends string>({
  listings,
  views,
  view,
  onView,
  query,
  onQuery,
  act,
  onEdit,
  onLink,
  onHand,
  onRestore,
  empty,
  above,
  also,
  foot,
}: {
  listings: readonly Listing[];
  views: readonly (readonly [V, string])[];
  view: V;
  onView: (v: V) => void;
  query: string;
  onQuery: (q: string) => void;
  act: ShelfActions;
  onEdit: (id: string) => void;
  /** The two ways a piece is made: from the supplier's page, or by hand. */
  onLink: () => void;
  onHand: () => void;
  /** Set while the list is the deleted pieces: the panel puts one back. */
  onRestore?: (id: string) => void;
  empty: string;
  /** What waits to be finished, over the list. */
  above?: ReactNode;
  /** The shop's other pages, as rows at the foot. */
  also: readonly { name: string; line: string; onOpen: () => void }[];
  foot?: ReactNode;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const look = listings.filter((l) => l.look);
  const rest = listings.filter((l) => !l.look);
  const shown = listings.find((l) => l.id === open) ?? look[0] ?? rest[0];

  const panel = (l: Listing, full: boolean) =>
    onRestore ? (
      <div key={`${l.id}-${full}`}>
        <p className="font-sans text-[13.5px] leading-5" style={ink3}>
          {l.title} is out of the shop. Put back, it is archived until you publish it.
        </p>
        <div className="mt-4">
          <ToolbarButton touch onClick={() => onRestore(l.id)}>
            Put it back
          </ToolbarButton>
        </div>
      </div>
    ) : (
      <PiecePanel key={`${l.id}-${full}`} of={{ title: l.title, photo: l.photo, under: l.look ?? l.under, priceCents: l.priceCents, costCents: l.costCents }} lines={l.lines} coming={l.coming} act={act} first="sell" full={full} onEdit={() => onEdit(l.id)} />
    );
  const row = (l: Listing) => {
    const keep = keepBar(l.priceCents, l.costCents);
    return (
      <OpenRow
        key={l.id}
        words={{ lead: <Thumb src={l.photo} size={52} />, title: l.title || "Untitled", under: l.look ?? l.under, calls: Boolean(l.look), value: dollars(l.priceCents), note: keep.keeps == null ? undefined : `keep ${keep.keeps}%` }}
        open={open === l.id}
        shown={shown?.id === l.id}
        onToggle={() => setOpen(open === l.id ? null : l.id)}
      >
        {panel(l, false)}
      </OpenRow>
    );
  };

  return (
    <div aria-busy={act.busy || undefined} data-catalogue-board>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2.5 lg:flex lg:justify-between">
        <SearchInput value={query} onChange={onQuery} placeholder="Search pieces" className="w-full lg:max-w-[340px]" />
        <AddPiece onLink={onLink} onHand={onHand} />
      </div>
      {above ? <div className="mt-6">{above}</div> : null}
      <div className="mt-2">
        <Choice label="Which pieces" options={views} value={view} onChange={onView} />
      </div>
      <TwoSides
        className="mt-3"
        side={shown ? panel(shown, true) : null}
        list={
          listings.length ? (
            <>
              {look.length ? (
                <section className="mb-9">
                  <Head title="Needs a look" desc="Sort these first." />
                  <ul>{look.map(row)}</ul>
                </section>
              ) : null}
              {rest.length ? (
                <section>
                  {look.length ? <Head title="Everything else" desc="What it sells for, and what you keep after the supplier and the card fee." /> : null}
                  <ul>{rest.map(row)}</ul>
                </section>
              ) : null}
            </>
          ) : (
            <Empty>{empty}</Empty>
          )
        }
      />
      <section className="mt-12">
        <Head title="Also in the shop" />
        <ul>
          {also.map((a) => (
            <li key={a.name} style={{ borderTop: line }}>
              <button type="button" onClick={a.onOpen} className="adm-control grid min-h-14 w-full grid-cols-[minmax(0,1fr)_16px] items-center gap-3 py-3 text-start" style={bare}>
                <span>
                  <span className="block font-sans text-[14.5px] font-medium leading-5" style={ink}>
                    {a.name}
                  </span>
                  <span className="block font-sans text-[12.5px] leading-[18px]" style={ink3}>
                    {a.line}
                  </span>
                </span>
                <ChevronRight size={16} aria-hidden className="rtl:-scale-x-100" style={ink3} />
              </button>
            </li>
          ))}
        </ul>
      </section>
      {foot ? <div className="mt-8">{foot}</div> : null}
    </div>
  );
}

function AddPiece({ onLink, onHand }: { onLink: () => void; onHand: () => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);
  const ways = [
    { name: "From a link", line: "Paste the supplier's page, and it fills itself in.", go: onLink },
    { name: "By hand", line: "Write it yourself.", go: onHand },
  ];
  return (
    <div ref={box} className="relative">
      <ToolbarButton touch variant="primary" onClick={() => setOpen((v) => !v)}>
        Add a piece
      </ToolbarButton>
      {open ? (
        <div className="adm-panel-enter absolute end-0 top-full z-30 mt-1.5 grid w-[260px] gap-0.5 rounded-[14px] border p-1.5" style={{ background: "var(--adm-sheet)", borderColor: "var(--adm-line-strong)", boxShadow: "var(--adm-shadow-pop)" }}>
          {ways.map((w) => (
            <button
              key={w.name}
              type="button"
              onClick={() => {
                setOpen(false);
                w.go();
              }}
              className="adm-control min-h-14 rounded-[10px] px-3 py-2 text-start"
              style={{ ...bare, "--_bg-hover": "var(--adm-panel-2)" } as React.CSSProperties}
            >
              <span className="block font-sans text-[14px] font-medium leading-5" style={ink}>
                {w.name}
              </span>
              <span className="block font-sans text-[12px] leading-4" style={ink3}>
                {w.line}
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
