"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";

import { Minus } from "@/components/ui/icons/Minus";
import { Plus } from "@/components/ui/icons/Plus";
import { Head } from "../money/Head";
import { ToolbarButton } from "../primitives";
import { Check } from "@/components/ui/icons/Check";
import { addLine, linesFor, monthNeeds, packBox, planLine, setLine, unpack, type BoxLine, type BoxMember } from "@/lib/eikonBox/contents";
import { boxMargin } from "@/lib/eikonBox/costs";
import { boxCost, owed } from "@/lib/eikonBox/ledger";
import type { KitLine, StockItem } from "@/lib/eikonBox/stock";

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

/**
 * This month's EIKON Box and each person's (docs/plans/shop/eikon-box-packing.md, part 2; his word, 2026-12-18: "I
 * want some type of way where I can assign, what things go in each box that each person gets ... drag and drop, as if
 * it's like a little game").
 *
 * The goods on the shelf as chips, dragged (finger or mouse) into this month's box, which every member gets, or into
 * one member's box, which then is their own; or tapped, then Put. Under the month's box, what the month takes from
 * the shelf, short where it is.
 */

const STEP = "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--adm-radius-sm)] border border-paper/12";
const MONTH = "month";

export function MonthBox({
  monthName,
  goods,
  month,
  members,
  shelf,
  kit,
  onChange,
  onShelf,
  onPack,
  onUnpack,
  postageCents = null,
  boxPriceCents = null,
  middle,
}: {
  monthName: string;
  goods: StockItem[];
  month: BoxLine[];
  members: BoxMember[];
  /** The whole shelf (goods and packaging) and the kit, for Pack. */
  shelf: StockItem[];
  kit: KitLine[];
  onChange: (next: { month: BoxLine[]; members: BoxMember[] }) => void;
  /** The shelf after a box is packed or unpacked. */
  onShelf: (items: StockItem[]) => void;
  /** Pack and Undo done by the server (the admin's page); without them, here (the drawing). A string back is a refusal. */
  onPack?: (m: BoxMember) => Promise<string | null>;
  onUnpack?: (m: BoxMember) => Promise<string | null>;
  /** What sending one box costs, his figure: part of each box's cost, so its margin is a true one. */
  postageCents?: number | null;
  /** What a member pays for a box, his figure: an own box's cost is read against it. */
  boxPriceCents?: number | null;
  /** What stands between the month's box and the members: its cost and the shopping list (PackingView). */
  middle?: ReactNode;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [short, setShort] = useState<Record<string, string[]>>({});
  const [drag, setDrag] = useState<{ id: string; x: number; y: number; over: string | null; far: boolean } | null>(null);
  const targets = useRef(new Map<string, HTMLElement>());
  const moved = useRef<{ x: number; y: number; far: boolean } | null>(null);

  const item = (id: string) => goods.find((g) => g.id === id);
  const targetAt = (x: number, y: number): string | null => {
    for (const [key, el] of targets.current) {
      const r = el.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return key;
    }
    return null;
  };
  const register = (key: string) => (el: HTMLElement | null) => {
    if (el) targets.current.set(key, el);
    else targets.current.delete(key);
  };

  function putIn(target: string, itemId: string) {
    if (target === MONTH) onChange({ month: addLine(month, itemId), members });
    else onChange({ month, members: members.map((m) => (m.id === target ? { ...m, own: addLine(linesFor(m, month), itemId) } : m)) });
    setPicked(null);
  }
  function setIn(target: string, itemId: string, qty: number) {
    if (target === MONTH) onChange({ month: setLine(month, itemId, qty), members });
    else onChange({ month, members: members.map((m) => (m.id === target ? { ...m, own: setLine(linesFor(m, month), itemId, qty) } : m)) });
  }

  function down(e: ReactPointerEvent, id: string) {
    e.currentTarget.setPointerCapture(e.pointerId);
    moved.current = { x: e.clientX, y: e.clientY, far: false };
    setDrag({ id, x: e.clientX, y: e.clientY, over: null, far: false });
  }
  function move(e: ReactPointerEvent) {
    if (!drag) return;
    if (moved.current && Math.hypot(e.clientX - moved.current.x, e.clientY - moved.current.y) > 6) moved.current.far = true;
    setDrag({ ...drag, x: e.clientX, y: e.clientY, over: targetAt(e.clientX, e.clientY), far: !!moved.current?.far });
  }
  function up(e: ReactPointerEvent) {
    const over = drag ? targetAt(e.clientX, e.clientY) : null;
    if (drag && over && moved.current?.far) putIn(over, drag.id);
    setDrag(null);
  }

  // What is still to come off the shelf: the boxes not packed yet (a packed box has taken its own already).
  const need = monthNeeds(members.filter((m) => !m.packed), month);
  const own = members.filter((m) => m.own).length;
  const packedCount = members.filter((m) => m.packed).length;

  async function pack(m: BoxMember) {
    if (onPack) {
      const refused = await onPack(m);
      setShort({ ...short, [m.id]: refused ? [refused] : [] });
      return;
    }
    const r = packBox(shelf, kit, linesFor(m, month), packedCount);
    if ("short" in r) {
      setShort({ ...short, [m.id]: r.short });
      return;
    }
    setShort({ ...short, [m.id]: [] });
    onShelf(r.items);
    onChange({ month, members: members.map((x) => (x.id === m.id ? { ...x, packed: { took: r.took } } : x)) });
  }
  async function undo(m: BoxMember) {
    if (!m.packed) return;
    if (onUnpack) {
      const refused = await onUnpack(m);
      if (refused) setShort({ ...short, [m.id]: [refused] });
      return;
    }
    onShelf(unpack(shelf, m.packed.took));
    onChange({ month, members: members.map((x) => (x.id === m.id ? { ...x, packed: null } : x)) });
  }
  const noAddress = members.filter((m) => !m.place).length;

  const tray = (key: string, lines: BoxLine[], label: string) => (
    <div
      ref={register(key)}
      data-box-target={key}
      className={`min-h-[64px] space-y-2 rounded-[var(--adm-radius-sm)] border p-3 transition-colors ${drag?.over === key || picked ? "border-paper" : "border-paper/12"}`}
      style={{ background: "var(--adm-panel-2)" }}
    >
      {picked ? (
        <ToolbarButton touch variant="primary" onClick={() => putIn(key, picked)}>
          <Plus className="h-4 w-4" aria-hidden />
          Put {item(picked)?.name} in {label}
        </ToolbarButton>
      ) : null}
      {lines.length === 0 && !picked ? (
        <p className="font-sans text-detail" style={{ color: "var(--adm-ink-3)" }}>
          Drag goods here, or tap one and then Put
        </p>
      ) : null}
      <ul className="space-y-2">
        {lines.map((l) => {
          const g = item(l.item_id);
          if (!g) return null;
          return (
            <li key={l.item_id} className="flex items-center gap-2">
              {g.photo_url ? (
                // eslint-disable-next-line @next/next/no-img-element -- a stock photo in the admin
                <img src={g.photo_url} alt="" className="h-9 w-9 shrink-0 rounded-[var(--adm-radius-sm)] bg-night object-contain" />
              ) : null}
              <span className="min-w-0 flex-1 truncate font-sans text-detail text-paper">{g.name}</span>
              <button type="button" aria-label={`One fewer ${g.name} in ${label}`} className={STEP} onClick={() => setIn(key, l.item_id, l.qty - 1)}>
                <Minus className="h-4 w-4" aria-hidden />
              </button>
              <span className="w-6 text-center font-sans text-detail tabular-nums text-paper">{l.qty}</span>
              <button type="button" aria-label={`One more ${g.name} in ${label}`} className={STEP} onClick={() => setIn(key, l.item_id, l.qty + 1)}>
                <Plus className="h-4 w-4" aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <div data-month-box="" className="space-y-6">
      <section className="space-y-3">
        <Head title={`${monthName}'s box`} desc={`${members.length} ${members.length === 1 ? "member" : "members"} · every box gets these unless changed`} />
        <div className="space-y-1.5">
          <h3 className="font-sans text-[12px]" style={{ color: "var(--adm-ink-3)" }}>
            Goods on the shelf
          </h3>
          <div className="flex flex-wrap gap-2">
            {goods.map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={picked === g.id}
                aria-label={`${g.name}, ${g.on_hand} on hand: drag into a box, or tap and then Put`}
                onPointerDown={(e) => down(e, g.id)}
                onPointerMove={move}
                onPointerUp={up}
                onPointerCancel={() => setDrag(null)}
                onClick={() => {
                  if (moved.current?.far) {
                    moved.current = null;
                    return;
                  }
                  setPicked(picked === g.id ? null : g.id);
                }}
                className={`inline-flex min-h-11 touch-none items-center gap-2 rounded-[var(--adm-radius-sm)] border py-1 pe-3 ps-1 font-sans text-detail text-paper ${picked === g.id ? "border-paper" : "border-paper/12"}`}
                style={{ background: "var(--adm-panel-2)" }}
              >
                {g.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element -- a stock photo in the admin
                  <img src={g.photo_url} alt="" className="h-9 w-9 rounded-[6px] bg-night object-contain" />
                ) : null}
                {g.name}
                <span style={{ color: "var(--adm-ink-3)" }}>{g.on_hand}</span>
              </button>
            ))}
          </div>
        </div>
        {tray(MONTH, month, `${monthName}'s box`)}
        {/* What the boxes still take against the shelf is the shopping list's, said once there (part 5). Without
            one (the month's box drawn on its own), the short list stays here. */}
        {middle ? null : need.size ? (
          <ul className="space-y-1">
            {[...need].map(([id, n]) => {
              const g = item(id);
              if (!g) return null;
              const short = n - g.on_hand;
              return (
                <li key={id} className="font-sans text-caption" style={{ color: short > 0 ? "var(--adm-warn)" : "var(--adm-ink-3)" }}>
                  {g.name} · {n} still needed · {g.on_hand} on hand{short > 0 ? ` · short by ${short}` : ""}
                </li>
              );
            })}
          </ul>
        ) : null}
      </section>

      {middle}

      <section className="space-y-3">
        <Head
          title="Members"
          desc={[`${members.length} ${members.length === 1 ? "box" : "boxes"}`, packedCount ? `${packedCount} packed` : null, own ? `${own} with their own` : null, noAddress ? `${noAddress} without an address` : null].filter(Boolean).join(" · ")}
        />
        <ul className="space-y-2">
          {members.map((m) => {
            const lines = linesFor(m, month);
            const isOpen = open === m.id;
            return (
              <li key={m.id} className="space-y-2 rounded-[var(--adm-radius-sm)] border border-paper/12 p-3">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-sans text-detail font-medium text-paper">{m.name}</p>
                    <p className="font-sans text-caption" style={{ color: m.place ? "var(--adm-ink-3)" : "var(--adm-warn)" }}>
                      {planLine(m)} · {m.place ? `ships to ${m.place}` : "no address yet"}
                    </p>
                    <Ledger member={m} lines={lines} kit={kit} shelf={shelf} postageCents={postageCents} boxPriceCents={boxPriceCents} />
                    <p className="mt-1 font-sans text-caption text-paper/75">
                      {m.own
                        ? `Own box: ${lines.map((l) => `${item(l.item_id)?.name ?? "?"}${l.qty > 1 ? ` × ${l.qty}` : ""}`).join(", ") || "empty"}`
                        : `${monthName}'s box`}
                    </p>
                  </div>
                  {m.packed ? null : (
                    <ToolbarButton touch variant={isOpen ? "chosen" : "default"} onClick={() => setOpen(isOpen ? null : m.id)}>
                      {isOpen ? "Done" : "Change"}
                    </ToolbarButton>
                  )}
                </div>
                {m.packed ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 font-sans text-detail text-paper">
                      <Check className="h-4 w-4" aria-hidden />
                      Packed
                    </span>
                    <ToolbarButton touch onClick={() => void undo(m)}>
                      Undo
                    </ToolbarButton>
                  </div>
                ) : isOpen ? null : (
                  <div className="space-y-1">
                    <ToolbarButton touch variant="primary" disabled={!m.place} onClick={() => void pack(m)}>
                      Pack
                    </ToolbarButton>
                    {!m.place ? (
                      <p className="font-sans text-caption" style={{ color: "var(--adm-ink-3)" }}>
                        Packs once they add an address
                      </p>
                    ) : short[m.id]?.length ? (
                      <p role="status" className="font-sans text-caption" style={{ color: "var(--adm-warn)" }}>
                        {onPack ? short[m.id].join(" ") : `Short on the shelf: ${short[m.id].join(", ")}`}
                      </p>
                    ) : null}
                  </div>
                )}
                {isOpen ? (
                  <div className="space-y-2">
                    {tray(m.id, lines, `${m.name}'s box`)}
                    {m.own ? (
                      <ToolbarButton touch onClick={() => onChange({ month, members: members.map((x) => (x.id === m.id ? { ...x, own: null } : x)) })}>
                        Back to {monthName}&apos;s box
                      </ToolbarButton>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>

      {drag?.far ? (
        <div
          aria-hidden
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-[var(--adm-radius-sm)] border border-paper px-3 py-2 font-sans text-detail text-paper"
          style={{ left: drag.x, top: drag.y, background: "var(--adm-sheet)" }}
        >
          {item(drag.id)?.name}
        </div>
      ) : null}
    </div>
  );
}

/**
 * A member's ledger (lib/eikonBox/ledger.ts; his word, 2026-12-18): the boxes owed, one for each month paid and kept
 * if they cancel, and what they paid and what reached Purify after the store, where their payments are read; and, for
 * a box of their own, its cost against what a member pays for a box (part 5). A member with the month's box carries no
 * cost line: the month's box cost says it once, above the members.
 */
function Ledger({
  member: m,
  lines,
  kit,
  shelf,
  postageCents,
  boxPriceCents,
}: {
  member: BoxMember;
  lines: BoxLine[];
  kit: KitLine[];
  shelf: StockItem[];
  postageCents: number | null;
  boxPriceCents: number | null;
}) {
  const due = m.paid ? owed(m.paid, m.plan?.sent ?? 0) : null;
  const cost = m.own ? boxCost(lines, kit, shelf, postageCents) : null;
  const margin = cost != null && boxPriceCents != null ? boxMargin(cost, boxPriceCents) : null;
  if (m.paid === undefined && !m.own) return null;
  return (
    <div data-ledger="" className="mt-1 space-y-0.5 font-sans text-caption tabular-nums">
      {m.paid === null ? <p className="text-paper/55">Payments not read yet</p> : null}
      {m.paid && due ? (
        <>
          <p className="text-paper/80">
            {due.owed} {due.owed === 1 ? "box" : "boxes"} owed · {due.sent} sent · {due.left} to send
          </p>
          <p className="text-paper/65">
            Paid {money(m.paid.grossCents)} · {money(m.paid.takeCents)} to Purify
          </p>
        </>
      ) : null}
      {m.own ? (
        <p className="text-paper/65">
          {cost == null ? (
            "Own box cost not known yet"
          ) : (
            <>
              Own box {money(cost)}
              {margin ? (
                <>
                  {" · "}
                  <span className="font-semibold" style={{ color: margin.over ? "var(--adm-warn)" : "var(--adm-ink)" }}>
                    {margin.over ? `${money(-margin.keptCents)} over` : `${money(margin.keptCents)} kept`}
                  </span>
                </>
              ) : null}
            </>
          )}
        </p>
      ) : null}
    </div>
  );
}
