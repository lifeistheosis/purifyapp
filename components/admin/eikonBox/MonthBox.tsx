"use client";

import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

import { Minus } from "@/components/ui/icons/Minus";
import { Plus } from "@/components/ui/icons/Plus";
import { Head } from "../money/Head";
import { ToolbarButton } from "../primitives";
import { addLine, linesFor, monthNeeds, planLine, setLine, type BoxLine, type BoxMember } from "@/lib/eikonBox/contents";
import type { StockItem } from "@/lib/eikonBox/stock";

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
  onChange,
}: {
  monthName: string;
  goods: StockItem[];
  month: BoxLine[];
  members: BoxMember[];
  onChange: (next: { month: BoxLine[]; members: BoxMember[] }) => void;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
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

  const need = monthNeeds(members, month);
  const own = members.filter((m) => m.own).length;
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
        {need.size ? (
          <ul className="space-y-1">
            {[...need].map(([id, n]) => {
              const g = item(id);
              if (!g) return null;
              const short = n - g.on_hand;
              return (
                <li key={id} className="font-sans text-caption" style={{ color: short > 0 ? "var(--adm-warn)" : "var(--adm-ink-3)" }}>
                  {g.name} · {n} needed · {g.on_hand} on hand{short > 0 ? ` · short by ${short}` : ""}
                </li>
              );
            })}
          </ul>
        ) : null}
      </section>

      <section className="space-y-3">
        <Head
          title="Members"
          desc={[`${members.length} ${members.length === 1 ? "box" : "boxes"}`, own ? `${own} with their own` : null, noAddress ? `${noAddress} without an address` : null].filter(Boolean).join(" · ")}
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
                    <p className="mt-1 font-sans text-caption text-paper/75">
                      {m.own
                        ? `Own box: ${lines.map((l) => `${item(l.item_id)?.name ?? "?"}${l.qty > 1 ? ` × ${l.qty}` : ""}`).join(", ") || "empty"}`
                        : `${monthName}'s box`}
                    </p>
                  </div>
                  <ToolbarButton touch variant={isOpen ? "chosen" : "default"} onClick={() => setOpen(isOpen ? null : m.id)}>
                    {isOpen ? "Done" : "Change"}
                  </ToolbarButton>
                </div>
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
          style={{ left: drag.x, top: drag.y, background: "var(--adm-panel-2)" }}
        >
          {item(drag.id)?.name}
        </div>
      ) : null}
    </div>
  );
}
