"use client";

// Before the LLC (his word, 2026-11-30: "the point here is to track what from my personal account
// went to purify before we had the LLC setup", and "yes of course on its own"). His own Cash App
// file, read in this browser (lib/admin/cashAppCsv.ts): only the money that went out before the day
// Purify's own bank took over is kept, on this device, and nothing is sent to Purify's servers. He
// marks each payment For Purify or Not Purify, says what it was for, and downloads the list for his
// CPA. From 2026-12-03 (his "yes for all") that is not only what came before the LLC was formed: his
// statements showed his own card paying Purify's bills for a month after it, until the company's bank
// was open, so those are kept too, each said to be after the LLC, and the figures and the CPA's list
// split the two. "Bring back a backup" stands in the first card, since an empty page had no way to it.
//
// On its own, at his word: these are his own payments, not Purify's books, so nothing here is added
// to Money's figures, Costs, Goals or the owner report. The admin's streamer mode masks every name
// and amount (Sensitive).

import { useMemo, useRef, useState, useSyncExternalStore } from "react";

import {
  afterTheLlc,
  cpaCsv,
  dollars,
  markAllTo,
  mergePayments,
  readCashApp,
  totals,
  WHAT_FOR,
  type Mark,
  type Marks,
  type Payment,
} from "@/lib/admin/cashAppCsv";

import { Card, Sensitive, Toolbar, ToolbarButton } from "../primitives";

/**
 * What this page keeps on the device: the day the LLC was formed, the day Purify's own bank took over
 * ("" while its bills still come from his card), the files' names, the payments kept from them, his marks.
 */
export type BeforeLlcKept = { formedOn: string; ownBankOn?: string; files: string[]; payments: Payment[]; marks: Marks };

const KEY = "purify:admin:before-llc";
const EVENT = "purify:admin:before-llc";
const EMPTY: BeforeLlcKept = { formedOn: "", ownBankOn: "", files: [], payments: [], marks: {} };

let cacheRaw: string | null = null;
let cacheValue: BeforeLlcKept = EMPTY;
function snapshot(): BeforeLlcKept {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    raw = null;
  }
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    try {
      cacheValue = raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<BeforeLlcKept>) } : EMPTY;
    } catch {
      cacheValue = EMPTY;
    }
  }
  return cacheValue;
}
function subscribe(on: () => void): () => void {
  window.addEventListener(EVENT, on);
  window.addEventListener("storage", on);
  return () => {
    window.removeEventListener(EVENT, on);
    window.removeEventListener("storage", on);
  };
}
function store(next: BeforeLlcKept): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // A browser that keeps nothing: the page still works until it is closed.
  }
  window.dispatchEvent(new Event(EVENT));
}

function download(name: string, text: string, type: string): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const shown = (iso: string) => (iso ? day.format(new Date(`${iso}T12:00:00Z`)) : "");

type View = "open" | "purify" | "not";

const INK = { color: "var(--adm-ink)" };
const INK_2 = { color: "var(--adm-ink-2)" };

/** The page. `sample` draws it on made-up payments that are never stored (app/admin/before-llc-preview). */
export function BeforeLlcTab({ sample }: { sample?: BeforeLlcKept } = {}) {
  const stored = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const [local, setLocal] = useState<BeforeLlcKept | null>(sample ?? null);
  const kept = local ?? stored;
  const save = (next: BeforeLlcKept) => (local ? setLocal(next) : store(next));

  const [view, setView] = useState<View>("open");
  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const backupRef = useRef<HTMLInputElement>(null);

  const sum = useMemo(() => totals(kept.payments, kept.marks, kept.formedOn), [kept]);
  const counts = useMemo(() => {
    const c = { open: 0, purify: 0, not: 0 };
    for (const p of kept.payments) c[kept.marks[p.id]?.state ?? "open"] += 1;
    return c;
  }, [kept]);
  const list = kept.payments.filter((p) => (kept.marks[p.id]?.state ?? "open") === view);
  const byName = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of kept.payments) if (!kept.marks[p.id]) m.set(p.to, (m.get(p.to) ?? 0) + 1);
    return m;
  }, [kept]);

  const mark = (p: Payment, next: Mark) => save({ ...kept, marks: { ...kept.marks, [p.id]: { ...kept.marks[p.id], ...next } } });
  const markRest = (p: Payment) => {
    const m = kept.marks[p.id];
    if (!m) return;
    // The others to the same name, not yet looked at, take this one's mark.
    const open = kept.payments.filter((q) => q.to === p.to && !kept.marks[q.id]);
    save({ ...kept, marks: markAllTo(open, kept.marks, p.to, { state: m.state, ...(m.what ? { what: m.what } : {}) }) });
  };

  async function readFiles(files: FileList | null) {
    if (!files?.length || !kept.formedOn) return;
    let payments = kept.payments;
    let read = 0;
    let added = 0;
    const names: string[] = [];
    for (const f of [...files]) {
      const res = readCashApp(await f.text(), kept.ownBankOn ?? "");
      if (!res.ok) {
        setSaid({ ok: false, text: `${f.name}: ${res.error} Its columns: ${res.columns.join(", ") || "none"}.` });
        return;
      }
      const before = payments.length;
      payments = mergePayments(payments, res.payments);
      read += res.read;
      added += payments.length - before;
      names.push(f.name);
    }
    save({ ...kept, files: [...new Set([...kept.files, ...names])], payments });
    const until = kept.ownBankOn ? ` before ${shown(kept.ownBankOn)}` : "";
    setSaid({ ok: true, text: `Read ${read.toLocaleString("en-US")} rows from ${names.join(", ")}. Kept ${added.toLocaleString("en-US")} new payments out${until}; nothing else was kept.` });
    setView("open");
  }

  async function restore(files: FileList | null) {
    const f = files?.[0];
    if (!f) return;
    try {
      const back = JSON.parse(await f.text()) as Partial<BeforeLlcKept>;
      if (!Array.isArray(back.payments) || typeof back.marks !== "object") throw new Error("not a backup");
      save({ ...EMPTY, ...back } as BeforeLlcKept);
      setSaid({ ok: true, text: `Brought back ${back.payments.length} payments and your marks from ${f.name}.` });
    } catch {
      setSaid({ ok: false, text: `${f.name} is not a backup from this page.` });
    }
  }

  // The day the LLC was formed only says which payments came before it and which after; none is dropped.
  const changeFormed = (formedOn: string) => save({ ...kept, formedOn });
  const changeBank = (ownBankOn: string) => {
    // From the day Purify's own bank took over, its bills are its own to pay: payments on or after it go.
    const payments = ownBankOn ? kept.payments.filter((p) => p.date < ownBankOn) : kept.payments;
    save({ ...kept, ownBankOn, payments });
  };
  const dayField = {
    className: "mt-1.5 h-11 w-full rounded-[var(--adm-radius)] border px-3 text-[15px]",
    style: { background: "var(--adm-panel-2)", borderColor: "var(--adm-line-strong)", color: "var(--adm-ink)", colorScheme: "inherit" },
  } as const;

  return (
    <div className="space-y-5 font-sans" data-before-llc="">
      <Card
        title="Before the LLC"
        subtitle="What you paid for Purify from your own Cash App before Purify had its own bank: before the LLC was formed, and after it while its bills still came from your card. Your file is read in this browser and kept on this device only; nothing is sent to Purify, and none of it is added to Purify's own figures."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="block text-[13px] font-semibold" style={INK_2}>
              The day the LLC was formed
            </span>
            <input type="date" data-before-llc-day="" value={kept.formedOn} onChange={(e) => changeFormed(e.target.value)} {...dayField} />
          </label>
          <label className="block">
            <span className="block text-[13px] font-semibold" style={INK_2}>
              The day Purify&apos;s own bank took over
            </span>
            <input
              type="date"
              data-before-llc-bank-day=""
              value={kept.ownBankOn ?? ""}
              min={kept.formedOn || undefined}
              onChange={(e) => changeBank(e.target.value)}
              {...dayField}
            />
            <span className="mt-1.5 block text-[13px] leading-[1.45]" style={INK_2}>
              Leave it empty while Purify&apos;s bills still come from your card. Payments from that day on are not kept.
            </span>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <input ref={fileRef} type="file" accept=".csv,text/csv" multiple hidden onChange={(e) => void readFiles(e.target.files).finally(() => (e.target.value = ""))} />
          <ToolbarButton touch
            variant="primary"
            disabled={!kept.formedOn}
            title={kept.formedOn ? undefined : "Set the day the LLC was formed first: it says which payments came before it and which after."}
            onClick={() => fileRef.current?.click()}
          >
            {kept.files.length ? "Add another Cash App file" : "Choose your Cash App file"}
          </ToolbarButton>
          {/* Here, not only under the list: on an empty page (a new device, a cleared browser) it is the way back in. */}
          <input ref={backupRef} type="file" accept=".json,application/json" hidden onChange={(e) => void restore(e.target.files).finally(() => (e.target.value = ""))} />
          <button type="button" className="min-h-11 text-[13px] underline-offset-2 hover:underline" style={INK_2} onClick={() => backupRef.current?.click()}>
            Bring back a backup
          </button>
        </div>
        <p className="mt-3 text-[13px] leading-[1.5]" style={INK_2}>
          {kept.formedOn
            ? "In Cash App, export your activity as a CSV file, then choose it here. You can add more files later; a payment is never counted twice."
            : "Set the day the LLC was formed first, or bring back a backup."}
        </p>
        {said ? (
          <p role="status" className="mt-2 text-[13px] leading-[1.5]" style={{ color: said.ok ? "var(--adm-ink)" : "var(--adm-danger, var(--adm-ink))" }}>
            {said.text}
          </p>
        ) : null}
      </Card>

      {kept.payments.length ? (
        <>
          {/* In the stat card's own look; the figures stand still (no rolling digits on his own money),
              and the total is masked in streamer mode. */}
          {/* Two figures, side by side even on a phone. The day is said once, in its field above (each
              thing once, his rule of 2026-11-22). */}
          <div className="grid grid-cols-2 gap-3" data-before-llc-figures="">
            {[
              {
                label: "Paid for Purify",
                value: <Sensitive value={dollars(sum.purifyCents)} />,
                // Before and after the LLC once some came after it; until then, how many are marked.
                hint: sum.afterCents ? (
                  <>
                    <Sensitive value={dollars(sum.beforeCents)} /> before the LLC, <Sensitive value={dollars(sum.afterCents)} /> after
                  </>
                ) : (
                  `${sum.purify} payment${sum.purify === 1 ? "" : "s"} marked`
                ),
                accent: true,
              },
              { label: "To look at", value: String(sum.open), hint: `of ${kept.payments.length} payments out`, accent: false },
            ].map((f) => (
              <div
                key={f.label}
                className="rounded-[var(--adm-radius)] border p-3.5"
                style={{
                  background: f.accent ? "var(--adm-panel-2)" : "var(--adm-panel)",
                  borderColor: f.accent ? "var(--adm-line-strong)" : "var(--adm-line)",
                  boxShadow: "var(--adm-shadow-card)",
                }}
              >
                <p className="text-[12px] font-medium leading-4" style={{ color: "var(--adm-ink-3)" }}>
                  {f.label}
                </p>
                <p className="mt-2 text-[23px] font-semibold leading-none tracking-[-0.02em] tabular-nums" style={{ color: f.accent ? "var(--adm-accent)" : "var(--adm-ink)" }}>
                  {f.value}
                </p>
                <p className="mt-1 text-[11.5px] leading-4" style={{ color: "var(--adm-ink-3)" }}>
                  {f.hint}
                </p>
              </div>
            ))}
          </div>

          <Toolbar>
            {/* Which payments show: the toolbar's own buttons, a full finger's width on a phone. */}
            {(
              [
                ["open", "To look at", counts.open],
                ["purify", "For Purify", counts.purify],
                ["not", "Not Purify", counts.not],
              ] as const
            ).map(([id, label, n]) => (
              <ToolbarButton touch key={id} variant={view === id ? "chosen" : "default"} onClick={() => setView(id)}>
                {`${label} (${n})`}
              </ToolbarButton>
            ))}
            <ToolbarButton touch
              disabled={!sum.purify}
              title={sum.purify ? undefined : "Mark at least one payment For Purify first."}
              onClick={() => download(`purify-before-llc-${kept.formedOn}.csv`, cpaCsv(kept.payments, kept.marks, kept.formedOn), "text/csv")}
            >
              Download for my CPA
            </ToolbarButton>
          </Toolbar>

          <Card>
            {list.length ? (
              <ul data-before-llc-list="">
                {list.map((p, i) => {
                  const m = kept.marks[p.id];
                  const rest = m ? kept.payments.filter((q) => q.to === p.to && !kept.marks[q.id]).length : byName.get(p.to) ?? 0;
                  return (
                    <li key={p.id} className={i ? "border-t pt-3 mt-3" : ""} style={{ borderColor: "var(--adm-line)" }}>
                      <div className="flex items-baseline justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-[15px] font-semibold" style={INK}>
                            <Sensitive value={p.to || "No name on it"} />
                          </p>
                          <p className="mt-0.5 text-[13px] leading-[1.45]" style={INK_2}>
                            {[shown(p.date), p.type, afterTheLlc(p.date, kept.formedOn) ? "after the LLC" : ""].filter(Boolean).join(", ")}
                            {p.note ? (
                              <>
                                , <Sensitive value={p.note} />
                              </>
                            ) : null}
                          </p>
                        </div>
                        <p className="shrink-0 text-[15px] font-semibold tabular-nums" style={INK}>
                          <Sensitive value={dollars(p.cents)} />
                        </p>
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <ToolbarButton touch variant={m?.state === "purify" ? "chosen" : "default"} onClick={() => mark(p, { state: "purify" })}>
                          For Purify
                        </ToolbarButton>
                        <ToolbarButton touch variant={m?.state === "not" ? "chosen" : "default"} onClick={() => mark(p, { state: "not" })}>
                          Not Purify
                        </ToolbarButton>
                        {m?.state === "purify" ? (
                          // The phone's own picker (a wheel on an iPhone), a finger's height, full width on a phone.
                          <select
                            aria-label={`What the payment to ${p.to || "no name"} was for`}
                            value={m.what ?? ""}
                            onChange={(e) => mark(p, { state: "purify", what: e.target.value || undefined })}
                            className="h-11 w-full rounded-[var(--adm-radius-sm)] border px-2.5 text-start text-[13.5px] sm:h-[34px] sm:w-auto sm:min-w-[200px]"
                            style={{ background: "var(--adm-control)", borderColor: "var(--adm-line-strong)", color: "var(--adm-ink)" }}
                          >
                            <option value="">What for</option>
                            {WHAT_FOR.map((w) => (
                              <option key={w} value={w}>
                                {w}
                              </option>
                            ))}
                          </select>
                        ) : null}
                        {m && rest > 0 && p.to ? (
                          <ToolbarButton touch onClick={() => markRest(p)}>
                            {`The other ${rest} to ${p.to} too`}
                          </ToolbarButton>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-[14px]" style={INK_2}>
                {view === "open" ? "Every payment is marked." : view === "purify" ? "None marked For Purify yet." : "None marked Not Purify."}
              </p>
            )}
          </Card>

          <p className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px]" style={INK_2}>
            <button
              type="button"
              className="min-h-11 underline-offset-2 hover:underline"
              onClick={() => download(`purify-before-llc-backup-${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(kept), "application/json")}
            >
              Download a backup
            </button>
            <button
              type="button"
              className="min-h-11 underline-offset-2 hover:underline"
              onClick={() => {
                if (window.confirm("Forget the payments and your marks on this device? Download a backup first if you want to keep them."))
                  save({ ...EMPTY, formedOn: kept.formedOn, ownBankOn: kept.ownBankOn ?? "" });
              }}
            >
              Forget it on this device
            </button>
          </p>
        </>
      ) : null}
    </div>
  );
}
