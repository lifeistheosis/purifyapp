"use client";

import { useState } from "react";

import { Bar, Choice, Fact, Figures, OpenList, PanelHead, Part, PlainList, Quiet, ink3 } from "@/components/admin/parts";
import type { SamplePiece } from "./shopSample";
import { Head } from "@/components/admin/money/Head";
import { Thumb } from "@/components/admin/needed/parts";
import { Mark, TickRow } from "@/components/admin/pipeline/PipelineView";
import { Track } from "@/components/admin/pipeline/Track";
import { ToolbarButton } from "@/components/admin/primitives";

/** Orders and the EIKON Box, redrawn (docs/plans/v2.1/admin-next/README.md). Every order and member here is made up. */

// The stages are lib/shop/funnel.ts's own, with the two before the supplier has it said as one: "to order".
const STAGES = [
  { id: "order", name: "To order", line: "Paid. Order these from the supplier.", did: "I ordered it", step: "Ordered from the supplier" },
  { id: "inbound", name: "Coming to us", line: "The supplier has posted these to you.", did: "It arrived", step: "Arrived" },
  { id: "check", name: "To check", line: "Here. Open each one and look at it.", did: "It is packed", step: "Checked and packed" },
  { id: "post", name: "To post", line: "Packed. Buy the label and hand it over.", did: "I posted it", step: "Posted" },
  { id: "out", name: "Coming to them", line: "On the way to the buyer.", did: "It was delivered", step: "Delivered" },
] as const;
type Stage = (typeof STAGES)[number]["id"] | "done";

type Order = { id: string; piece: string; who: string; total: string; paid: string; stage: Stage; here: string; late?: boolean };

const ORDERS: Order[] = [
  { id: "EIK-7F3A", piece: "virgin-of-vladimir-icon-with-engraved-frame", who: "Sofia M.", total: "$29.99", paid: "23 Dec", stage: "order", here: "since this morning" },
  { id: "EIK-61C0", piece: "eastern-orthodox-ring", who: "Elias S.", total: "$29.99", paid: "15 Dec", stage: "inbound", here: "for 6 days" },
  { id: "EIK-58D2", piece: "orthodox-cross-pendant-necklace-304-stainless-steel-cross-baptism-hip-hop-jewelry-silver-tone", who: "Anna G.", total: "$28.99", paid: "4 Dec", stage: "check", here: "for 4 days", late: true },
  { id: "EIK-52B9", piece: "greek-33-knot-prayer-rope", who: "Thomas I.", total: "$14.99", paid: "8 Dec", stage: "post", here: "since yesterday" },
  { id: "EIK-4A17", piece: "hodegetria-christ-and-theotokos-icon", who: "Helen P.", total: "$55.99", paid: "2 Dec", stage: "out", here: "for 3 days" },
];

export function OrdersView({ pieces }: { pieces: SamplePiece[] }) {
  const [orders, setOrders] = useState(ORDERS);
  const [which, setWhich] = useState<"open" | "carts" | "done">("open");
  const [stage, setStage] = useState<Stage | null>(null);
  const photo = (o: Order) => pieces.find((p) => p.key === o.piece);
  const open = orders.filter((o) => o.stage !== "done");
  const at = STAGES.find((s) => s.id === stage);
  const late = open.filter((o) => o.late);
  const list = stage ? open.filter((o) => o.stage === stage) : [...late, ...open.filter((o) => !o.late && ["order", "check", "post"].includes(o.stage))];
  const move = (id: string) =>
    setOrders((os) => os.map((o) => (o.id === id ? { ...o, stage: STAGES[STAGES.findIndex((s) => s.id === o.stage) + 1]?.id ?? "done", here: "since just now", late: false } : o)));

  return (
    <>
      <Choice
        label="Which orders"
        options={[
          ["open", `Open ${open.length}`],
          ["carts", "Not bought yet 4"],
          ["done", `Done ${21 + orders.length - open.length}`],
        ]}
        value={which}
        onChange={setWhich}
      />
      {which === "open" ? (
        <>
          <div className="mt-6">
            <Track
              label="Where each order is"
              stops={STAGES.map((s) => {
                const here = open.filter((o) => o.stage === s.id);
                return { id: s.id, name: s.name, count: here.length, unit: here.length === 1 ? "order" : "orders", calls: here.some((o) => o.late || o.stage === "order") };
              })}
              value={stage as (typeof STAGES)[number]["id"] | null}
              onPick={(s) => setStage(s === stage ? null : s)}
            />
          </div>
          <div key={stage ?? "next"} className="adm-panel-enter mt-8">
            <OpenList
              items={list}
              keyOf={(o) => o.id}
              head={<Head title={at?.name ?? "Do next"} desc={at?.line ?? "What is late, then what waits on you."} />}
              row={(o) => ({
                lead: <Thumb src={photo(o)?.photo} size={52} />,
                title: photo(o)?.title ?? "A piece",
                under: o.late ? `Late: here ${o.here}` : `${o.who}, ${o.here}`,
                calls: o.late,
                value: STAGES.find((s) => s.id === o.stage)?.name,
                note: o.total,
              })}
              panel={(o, full) => {
                const here = STAGES.findIndex((s) => s.id === o.stage);
                return (
                  <>
                    {full ? <PanelHead title={photo(o)?.title} under={`${o.id}, for ${o.who}`} /> : null}
                    <ol className="grid gap-3">
                      <TickRow tick={{ name: "Paid", state: "done", when: o.paid }} />
                      {STAGES.map((s, i) => (
                        <TickRow key={s.id} tick={{ name: s.step, state: i < here ? "done" : i === here ? "now" : "ahead" }} />
                      ))}
                    </ol>
                    <div className="mt-5 flex flex-wrap gap-2">
                      <ToolbarButton touch variant="primary" onClick={() => move(o.id)}>
                        {STAGES[here].did}
                      </ToolbarButton>
                      <ToolbarButton touch onClick={() => undefined}>
                        Write to {o.who.split(" ")[0]}
                      </ToolbarButton>
                    </div>
                  </>
                );
              }}
              empty="No order stands here."
            />
          </div>
        </>
      ) : which === "carts" ? (
        <div className="mt-5">
          <OpenList
            items={[
              { id: "c1", what: "Prayer Rope with Cross & Tassel", who: "Grace S.", kind: "Reached the payment page, then left", total: "$29.95", when: "2 days" },
              { id: "c2", what: "Christ Flag, Greek", who: "A guest", kind: "In a cart", total: "$24.99", when: "3 h" },
              { id: "c3", what: "Three-Beam Byzantine Wall Cross", who: "Nicholas F.", kind: "In a cart", total: "$14.99", when: "6 h" },
              { id: "c4", what: "Orthodox Cross Beanie", who: "A guest", kind: "In a cart", total: "$24.99", when: "1 day" },
            ]}
            keyOf={(c) => c.id}
            head={<Head title="Not bought yet" desc="Carts with something in them, and payments that were started and left." />}
            row={(c) => ({ title: c.what, under: `${c.who}. ${c.kind}`, value: c.total, note: c.when })}
            panel={(c, full) => (
              <>
                {full ? <PanelHead title={c.what} under={c.kind} /> : null}
                <Fact name="Who">{c.who}</Fact>
                <Fact name="Worth">{c.total}</Fact>
                <Fact name="Left there">{c.when} ago</Fact>
                <Fact name="Cart reminder">{c.who === "A guest" ? "No address" : "Goes by itself"}</Fact>
              </>
            )}
          />
        </div>
      ) : (
        <div className="mt-5">
          <PlainList
            rows={[
              { id: "d1", title: "Orthodox Cross Beanie", under: "Irene P., delivered 14 Dec", value: "$24.99" },
              { id: "d2", title: "Christ Flag, Russian", under: "John N., delivered 9 Dec", value: "$24.99" },
              { id: "d3", title: "33-Knot Orthodox Prayer Rope (Komboskoini)", under: "Olga E., delivered 2 Dec", value: "$14.99" },
            ]}
          />
        </div>
      )}
    </>
  );
}

// ── The EIKON Box ───────────────────────────────────────────────────────

const MONTH = ["Draft", "Open", "Closed", "Gathering", "Shipped"] as const;

export function BoxView() {
  const [packed, setPacked] = useState<string[]>(["Elias S."]);
  const now = 3;
  const people = [
    { who: "Elias S.", where: "Miami, Florida", extra: null },
    { who: "Sofia M.", where: "Athens, Greece", extra: "A second prayer card" },
    { who: "Anna G.", where: "Toronto, Canada", extra: null },
    { who: "Thomas I.", where: null, extra: null },
  ];
  return (
    <>
      <Head title="December, The Nativity of Christ" desc="Gather what is missing, then pack each box." />
      <ol className="mt-1 grid grid-cols-5 gap-1.5" aria-label="Where the month stands">
        {MONTH.map((m, i) => (
          <li key={m} aria-current={i === now ? "step" : undefined}>
            <Bar share={i <= now ? 100 : 0} />
            <span className="mt-2 block font-sans text-[12px] leading-4" style={i === now ? { color: "var(--adm-ink)", fontWeight: 600 } : ink3}>
              {m}
            </span>
          </li>
        ))}
      </ol>
      <Part>
        <OpenList
          items={people}
          keyOf={(p) => p.who}
          head={<Head title="Who gets one" desc={`${packed.length} of ${people.length} packed.`} />}
          row={(p) => ({
            lead: <Mark state={packed.includes(p.who) ? "done" : p.where ? "ahead" : "now"} />,
            title: p.who,
            under: p.where ?? "No address yet, so this one cannot go",
            calls: !p.where,
            value: packed.includes(p.who) ? "Packed" : p.where ? "To pack" : "Waiting",
          })}
          panel={(p, full) => (
            <>
              {full ? <PanelHead title={p.who} under={p.where ?? "No address yet"} /> : null}
              <Fact name="Nativity icon">1</Fact>
              <Fact name="Incense, 20 g">1</Fact>
              <Fact name="Prayer card">{p.extra ? 2 : 1}</Fact>
              <div className="mt-5 flex flex-wrap gap-2">
                {p.where ? (
                  <ToolbarButton touch variant={packed.includes(p.who) ? undefined : "primary"} onClick={() => setPacked((ps) => (ps.includes(p.who) ? ps.filter((x) => x !== p.who) : [...ps, p.who]))}>
                    {packed.includes(p.who) ? "Unpack it" : "I packed it"}
                  </ToolbarButton>
                ) : (
                  <ToolbarButton touch variant="primary" onClick={() => undefined}>
                    Ask for the address
                  </ToolbarButton>
                )}
                <ToolbarButton touch onClick={() => undefined}>
                  Change what is in it
                </ToolbarButton>
              </div>
            </>
          )}
        />
      </Part>
      <Part>
        <Head title="What goes in" desc="For four boxes." action={<Quiet onClick={() => undefined}>Change</Quiet>} />
        <PlainList
          rows={[
            { id: "i", title: "Nativity icon", under: "Four on the shelf", value: "Ready" },
            { id: "r", title: "Incense, 20 g", under: "One short: three on the shelf", calls: true, value: "Buy 1", note: "about $2.40" },
            { id: "c", title: "Prayer card", under: "Printed here", value: "Ready" },
          ]}
        />
      </Part>
      <Part>
        <Head title="What a box comes to" desc="Without postage." />
        <Figures
          rows={[
            { name: "Goods", value: "$9.10" },
            { name: "Box and paper", value: "$1.30" },
            { name: "One box", value: "$10.40" },
            { name: "This month", value: "$41.60" },
          ]}
        />
      </Part>
    </>
  );
}
