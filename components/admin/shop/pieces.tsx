"use client";

import { useState } from "react";

import { Thumb } from "../needed/parts";
import { Choice, Fact, PanelHead, Quiet, Stepper, Tray, ink2, line } from "../parts";
import { ToolbarButton } from "../primitives";
import { Affixed, BARE_INPUT } from "./editorParts";
import { keepBar } from "@/lib/admin/catalogue";
import { centsOf, dollars } from "@/lib/eikonBox/costs";
import type { StockLine, StockOrder } from "@/lib/shop/stockPlan";
import { mustBuy, readyFor } from "@/lib/shop/stockPlaces";
import { dayWords } from "@/lib/work/board";

/**
 * One piece of the shop, opened (his word, 2026-12-23: "revamp the stock and revamp the catalog specifically";
 * docs/plans/v2.1/admin-next/README.md): what it sells for and what he keeps, and what he holds of it, is waiting for
 * and can buy. The Catalogue and the Stock open the same panel, so a piece is one thing wherever he meets it.
 */

export type ShelfActions = {
  /** A purchase from the supplier, put on its way. */
  buy: (key: string, qty: number, paidCents: number | null) => void;
  /** A purchase arrived: its pieces join the count. */
  arrived: (orderId: string) => void;
  /** A purchase written down by mistake, while still on its way. */
  takeBack: (orderId: string) => void;
  recount: (key: string, count: number) => void;
  /** One already here, for a buyer who waits: the shop stops selling it. */
  aside: (key: string) => void;
  /** What a refunded order never got: on the shelf again, or not here after all. */
  back: (key: string, here: boolean) => void;
  /** A change is being saved. Nothing more is sent until it is, so a second tap never buys twice. */
  busy?: boolean;
};

/** What the panel says of the listing itself. */
export type Selling = { title: string; /** Which type, where the panel is of one. */ kind?: string | null; photo: string | null; under: string; priceCents: number | null; costCents: number | null };

export function PiecePanel({
  of,
  lines,
  coming,
  act,
  first,
  full = false,
  onEdit,
}: {
  of: Selling;
  /** What is held of it: one line, or one for each of its types; none while it is not on sale. */
  lines: readonly StockLine[];
  coming: readonly StockOrder[];
  act: ShelfActions;
  /** Which half leads: the Catalogue's or the Stock's. */
  first: "sell" | "stock";
  /** Beside the list, where the row's own words are not above it. */
  full?: boolean;
  onEdit?: () => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const many = lines.length > 1;
  // What someone waits for asks by itself; of the rest he picks one to buy more of.
  const needed = lines.filter((l) => mustBuy(l) > 0);
  const rest = lines.filter((l) => mustBuy(l) === 0);
  const extra = rest.find((l) => l.key === picked);
  const keep = of.priceCents == null ? null : keepBar(of.priceCents, of.costCents);
  const kept = !keep || keep.keeps == null || of.priceCents == null ? null : Math.round((of.priceCents * keep.keepPct) / 100);
  const typeName = (l: StockLine) => l.label ?? "One type";

  const form = (l: StockLine) => (
    <BuyForm
      key={`${l.key}-${mustBuy(l)}`}
      name={many && !(l === extra && rest.length > 1) ? typeName(l) : null}
      want={mustBuy(l) || 1}
      unit={l.unitCostCents}
      busy={act.busy}
      onBuy={(qty, paid) => {
        act.buy(l.key, qty, paid);
        if (l === extra) setPicked(null);
      }}
      onLeave={l === extra ? () => setPicked(null) : undefined}
    />
  );
  const sell = (
    <div key="sell">
      {of.priceCents == null ? null : <Fact name="Price" sub={many ? "The main type" : undefined}>
          {dollars(of.priceCents)}
        </Fact>}
      <Fact name="It costs you">{of.costCents == null ? "Not written down" : dollars(of.costCents)}</Fact>
      {kept == null ? null : (
        <Fact name="You keep">
          {dollars(kept)}, {keep!.keeps}%
        </Fact>
      )}
    </div>
  );
  const hold = lines.length ? (
    <div key="hold">
      {lines.map((l) => (
        <Held key={l.key} line={l} name={many ? typeName(l) : "On the shelf"} sub={[many && l.priceCents != null ? dollars(l.priceCents) : null, l.aside ? `${l.aside} more put aside for ${l.aside === 1 ? "a buyer" : "buyers"}` : null].filter(Boolean).join(". ") || undefined} coming={coming.filter((o) => o.key === l.key)} act={act} />
      ))}
      <Fact name="Sold in 30 days">{lines.reduce((n, l) => n + l.soldLast30, 0)}</Fact>
    </div>
  ) : null;

  return (
    <div>
      {full ? (
        <>
          <Thumb src={of.photo} height={210} />
          <div className="mt-4">
            <PanelHead title={of.title} kind={of.kind} under={of.under} />
          </div>
        </>
      ) : null}
      {lines.filter((l) => l.back).map((l) => (
        <Tray key={`back-${l.key}`} className="mb-5">
          <p className="font-sans text-[13.5px] leading-5" style={ink2}>
            {many ? `${typeName(l)}: ` : ""}
            {l.back === 1 ? "One is here from an order you refunded. The shop does not sell it until you put it back." : `${l.back} are here from orders you refunded. The shop does not sell them until you put them back.`}
          </p>
          <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
            <Quiet onClick={() => act.back(l.key, false)}>{l.back === 1 ? "It isn't here" : "They aren't here"}</Quiet>
            <ToolbarButton touch variant="primary" disabled={act.busy} onClick={() => act.back(l.key, true)}>
              Put {l.back === 1 ? "it" : "them"} back
            </ToolbarButton>
          </div>
        </Tray>
      ))}
      {lines.filter((l) => readyFor(l) > 0).map((l) => (
        <Tray key={`ready-${l.key}`} className="mb-5">
          <p className="font-sans text-[13.5px] leading-5" style={ink2}>
            {many ? `${typeName(l)}: ` : ""}
            {readyFor(l) === 1 ? "One is here for the buyer who waits." : `${readyFor(l)} are here for the buyers who wait.`} The shop still sells {readyFor(l) === 1 ? "it" : "them"} until you put {readyFor(l) === 1 ? "it" : "them"} aside.
          </p>
          <div className="flex justify-end">
            <ToolbarButton touch variant="primary" disabled={act.busy} onClick={() => act.aside(l.key)}>
              Put {readyFor(l) === 1 ? "it" : "them"} aside
            </ToolbarButton>
          </div>
        </Tray>
      ))}
      {needed.map((l) => form(l))}
      {extra && rest.length > 1 ? <Choice label="Which one" options={rest.map((l) => [l.key, typeName(l)] as const)} value={extra.key} onChange={setPicked} /> : null}
      {extra ? form(extra) : null}
      <div className="grid gap-5">{first === "sell" ? [sell, hold] : [hold, sell]}</div>
      <div className="mt-5 flex flex-wrap gap-2">
        {onEdit ? (
          <ToolbarButton touch disabled={act.busy} onClick={onEdit}>
            Edit this piece
          </ToolbarButton>
        ) : null}
        {!rest.length || extra ? null : (
          <ToolbarButton touch onClick={() => setPicked(rest[0].key)}>
            Buy more
          </ToolbarButton>
        )}
      </div>
    </div>
  );
}

/** What he holds of one piece, or of one of its types: the count, and what is on its way. */
function Held({ line: l, name, sub, coming, act }: { line: StockLine; name: string; sub?: string; coming: readonly StockOrder[]; act: ShelfActions }) {
  const [counting, setCounting] = useState<number | null>(null);
  const here = Math.max(0, l.inStock ?? 0);
  return (
    <>
      {counting == null ? (
        <Fact name={name} sub={sub} action={<Quiet onClick={() => setCounting(here)}>Count again</Quiet>}>
          {here}
        </Fact>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5" style={{ borderTop: line }}>
          <span className="font-sans text-[13.5px]" style={ink2}>
            {name}
          </span>
          <Stepper label="on the shelf" value={counting} onChange={setCounting} />
          <span className="col-span-2 flex justify-end gap-2">
            <ToolbarButton touch onClick={() => setCounting(null)}>
              Leave it
            </ToolbarButton>
            <ToolbarButton
              touch
              variant="primary"
              disabled={counting === here || act.busy}
              onClick={() => {
                act.recount(l.key, counting);
                setCounting(null);
              }}
            >
              Save
            </ToolbarButton>
          </span>
        </div>
      )}
      {coming.map((o) => (
        <OnItsWay key={o.id} order={o} act={act} />
      ))}
    </>
  );
}

/** A purchase not here yet: it arrives, or it was written down by mistake. */
export function OnItsWay({ order: o, act }: { order: StockOrder; act: ShelfActions }) {
  return (
    <div className="pb-2">
      <Fact name="On its way" sub={`Bought ${dayWords(o.orderedAt.slice(0, 10))}${o.paidCents == null ? "" : `, ${dollars(o.paidCents)}`}`}>
        {o.qty}
      </Fact>
      <div className="flex flex-wrap gap-2 pt-1">
        <ToolbarButton touch disabled={act.busy} onClick={() => act.arrived(o.id)}>
          It arrived
        </ToolbarButton>
        <ToolbarButton touch disabled={act.busy} onClick={() => act.takeBack(o.id)}>
          I didn&apos;t buy it
        </ToolbarButton>
      </div>
    </div>
  );
}

function BuyForm({ name, want, unit, busy = false, onBuy, onLeave }: { name: string | null; want: number; unit: number | null; busy?: boolean; onBuy: (qty: number, paidCents: number | null) => void; onLeave?: () => void }) {
  const [qty, setQty] = useState(want);
  const [paid, setPaid] = useState("");
  const cents = paid.trim() ? centsOf(paid) : null;
  const wrong = Boolean(paid.trim()) && cents == null;
  return (
    <Tray className="mb-5">
      <div className="flex items-center justify-between gap-3">
        <span className="font-sans text-[13.5px]" style={ink2}>
          {name ? `How many, ${name}` : "How many"}
        </span>
        <Stepper label="to buy" value={qty} min={1} onChange={setQty} />
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="font-sans text-[13.5px]" style={ink2}>
          What you paid
        </span>
        <span className="w-[132px]">
          <Affixed before="$">
            <input aria-label="What you paid" aria-invalid={wrong || undefined} inputMode="decimal" placeholder={unit == null ? "0.00" : ((unit * qty) / 100).toFixed(2)} value={paid} onChange={(e) => setPaid(e.target.value)} className={BARE_INPUT} />
          </Affixed>
        </span>
      </div>
      <div className="flex justify-end gap-2">
        {onLeave ? (
          <ToolbarButton touch onClick={onLeave}>
            Leave it
          </ToolbarButton>
        ) : null}
        <ToolbarButton touch variant="primary" disabled={wrong || busy} onClick={() => onBuy(qty, cents)}>
          I bought {qty === 1 ? "it" : "them"}
        </ToolbarButton>
      </div>
    </Tray>
  );
}
