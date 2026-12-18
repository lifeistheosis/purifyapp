"use client";

import { useState } from "react";

import { Head } from "../money/Head";
import { ToolbarButton } from "../primitives";
import { Affixed, NO_SPIN } from "../shop/editorParts";
import type { BoxLine } from "@/lib/eikonBox/contents";
import { boxCostParts, boxMargin, centsOf, dollars, partsOf } from "@/lib/eikonBox/costs";
import type { KitLine, StockItem } from "@/lib/eikonBox/stock";

/**
 * What one of this month's boxes costs, live, against what a member pays for it (docs/plans/shop/eikon-box-packing.md,
 * part 5; his word, 2026-12-18: "see its total cost live against what a member pays (about $20 a box), with the
 * margin, so a box never goes over").
 *
 * The heading's quiet line is the answer: the box's cost and what is kept, or how far over it went. Under it, the
 * parts, each once: the goods and the packing at what they cost, and his two figures, the postage and what a member
 * pays, typed in place; Save shows only when one has changed. A part with a thing that has no price yet says so, and
 * no total is shown on a guess.
 */

const ROW = "flex min-h-11 items-center gap-3 border-b border-paper/8 py-1 last:border-0 pointer-fine:min-h-10";

/** A figure typed in its row: as wide as a figure, set to the row's end, so its $ sits by it and its cents line up. */
const FIGURE =
  "min-h-11 w-[6ch] bg-transparent px-0 pb-1.5 pt-1 text-end font-sans text-[15px] tabular-nums pointer-fine:min-h-10 " +
  "text-[color:var(--adm-ink)] placeholder:text-[color:var(--adm-ink-3)] focus:outline-none focus:bg-transparent " +
  NO_SPIN;

export function BoxCost({
  monthName,
  lines,
  kit,
  items,
  postageCents,
  boxPriceCents,
  onSettings,
}: {
  monthName: string;
  /** The month's box: the goods every member gets unless their own is changed. */
  lines: BoxLine[];
  kit: KitLine[];
  /** The shelf with each thing's cost (lib/eikonBox/costs.ts, withCosts). */
  items: StockItem[];
  postageCents: number | null;
  boxPriceCents: number;
  /** His two figures saved; without it (before the costs SQL runs) they are shown and not typed. */
  onSettings?: (boxPriceCents: number, postageCents: number | null) => void;
}) {
  const [price, setPrice] = useState<string | null>(null);
  const [postage, setPostage] = useState<string | null>(null);

  const typedPrice = price == null ? boxPriceCents : centsOf(price);
  const typedPostage = postage == null ? postageCents : postage.trim() === "" ? null : centsOf(postage);
  const changed = (price != null && typedPrice !== boxPriceCents) || (postage != null && typedPostage !== postageCents);
  const readable = typedPrice != null && (postage == null || postage.trim() === "" || typedPostage != null);

  // The box as it would be with the figures as typed, so the answer moves while he types.
  const parts = partsOf(lines, kit, items);
  const whole = boxCostParts(lines, kit, items, typedPostage);
  const margin = "parts" in whole && typedPrice != null ? boxMargin(whole.parts.total, typedPrice) : null;

  function save() {
    if (!onSettings || !readable || typedPrice == null) return;
    onSettings(typedPrice, typedPostage);
    setPrice(null);
    setPostage(null);
  }

  // Over is said on a line of its own, in the admin's caution (its ring mark before it), not only by a word.
  const answer =
    "parts" in whole && margin ? (
      <span className="tabular-nums">
        {dollars(whole.parts.total)} a box
        {margin.over ? null : (
          <>
            {" · "}
            <span style={{ color: "var(--adm-ink-2)" }}>{dollars(margin.keptCents)} kept</span>
          </>
        )}
      </span>
    ) : "missing" in whole ? (
      `Not known yet · no price for ${whole.missing.join(", ")}`
    ) : (
      "Type what a member pays"
    );

  const figure = (cents: number | null) => (cents == null ? <span style={{ color: "var(--adm-ink-3)" }}>No price yet</span> : dollars(cents));

  return (
    <section data-box-cost="" className="space-y-1">
      <Head title={`${monthName}'s box cost`} desc={answer} />
      {margin?.over ? (
        <p role="status" data-over="" className="pb-1 font-sans text-detail tabular-nums" style={{ color: "var(--adm-warn)" }}>
          {dollars(-margin.keptCents)} over what a member pays
        </p>
      ) : null}
      <dl className="font-sans text-detail">
        <div className={ROW} data-mock-allow="stripe" data-mock-why="the line between two rows of figures, a divider of a list">
          <dt className="flex-1" style={{ color: "var(--adm-ink-2)" }}>
            Goods
          </dt>
          <dd className="tabular-nums text-paper">{figure(parts.goods)}</dd>
        </div>
        <div className={ROW} data-mock-allow="stripe" data-mock-why="the line between two rows of figures, a divider of a list">
          <dt className="flex-1" style={{ color: "var(--adm-ink-2)" }}>
            Packing
          </dt>
          <dd className="tabular-nums text-paper">{figure(parts.packing)}</dd>
        </div>
        <div className={ROW} data-mock-allow="stripe" data-mock-why="the line between two rows of figures, a divider of a list">
          <dt className="flex-1" style={{ color: "var(--adm-ink-2)" }}>
            <label htmlFor="box-postage">Postage</label>
          </dt>
          <dd className="flex justify-end">
            {onSettings ? (
              <Affixed before="$">
                <input
                  id="box-postage"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={postage ?? (postageCents == null ? "" : (postageCents / 100).toFixed(2))}
                  onChange={(e) => setPostage(e.target.value)}
                  className={FIGURE}
                />
              </Affixed>
            ) : (
              <span className="block text-end tabular-nums text-paper">{figure(postageCents)}</span>
            )}
          </dd>
        </div>
        <div className={ROW} data-mock-allow="stripe" data-mock-why="the line between two rows of figures, a divider of a list">
          <dt className="flex-1" style={{ color: "var(--adm-ink-2)" }}>
            <label htmlFor="box-price">Members pay</label>
          </dt>
          <dd className="flex justify-end">
            {onSettings ? (
              <Affixed before="$">
                <input
                  id="box-price"
                  inputMode="decimal"
                  placeholder="20.00"
                  value={price ?? (boxPriceCents / 100).toFixed(2)}
                  onChange={(e) => setPrice(e.target.value)}
                  className={FIGURE}
                />
              </Affixed>
            ) : (
              <span className="block text-end tabular-nums text-paper">{dollars(boxPriceCents)}</span>
            )}
          </dd>
        </div>
      </dl>
      {changed ? (
        <div className="flex flex-wrap gap-2 pt-2">
          <ToolbarButton touch variant="primary" disabled={!readable} onClick={save}>
            Save
          </ToolbarButton>
          <ToolbarButton
            touch
            onClick={() => {
              setPrice(null);
              setPostage(null);
            }}
          >
            Cancel
          </ToolbarButton>
        </div>
      ) : null}
    </section>
  );
}
