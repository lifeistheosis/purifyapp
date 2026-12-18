"use client";

// Review and send for the two email lists. Pick what to send, read exactly
// what will go out and to how many readers, then send it or leave it. Every
// draft is built from the app's own data (the calendar, the library, the patch
// note, the shop), so there is no copy to write and nothing sends unread.

import { useEffect, useId, useRef, useState } from "react";

import type { ReleaseWords } from "@/lib/email/releaseWords";

import { JOB_ORDER_LABEL, type JobOrder } from "@/lib/email/audienceOrder";

import { Card, Modal, Pill, ToolbarButton } from "../primitives";
import { Select } from "../Select";
import { draftBlockers, draftReach, readDraft, sendDraft, type Kind, type Preview, type SendResult } from "./draft";
import { EmailFrame } from "./EmailFrame";
import { SendOrderControls } from "./SendOrderControls";

const KINDS: { kind: Kind; label: string; when: string }[] = [
  { kind: "weekly", label: "Sunday calendar", when: "Sundays. The week's feasts and saints." },
  { kind: "monthly", label: "Monthly note", when: "The 1st. What was added, counted." },
  { kind: "release", label: "Release email", when: "Hard pushes only. What is new, to every account that has not unsubscribed." },
  { kind: "shop_new", label: "New in the shop", when: "When pieces arrive. One email for the group." },
  { kind: "shop_feast", label: "Feast window", when: "Before the Nativity Fast, before Pascha, and before a great feast the shop has a piece for." },
];

const ink = { color: "var(--adm-ink)" } as const;
const ink2 = { color: "var(--adm-ink-2)" } as const;
const ink3 = { color: "var(--adm-ink-3)" } as const;

/**
 * `only` pins the card to one kind of email: the Drop tab shows it for the
 * release email alone, with the same draft, the same blockers and the same
 * confirm as here. There is one way to send a campaign, and it is this card.
 */
export function CampaignCard({ onStarted, only, calm = false }: { onStarted?: () => void; only?: Kind; calm?: boolean }) {
  // The card opens on the release email, drawn as readers get it (his word, 2026-12-08: "revamp the
  // specific release email so it just shows image rather than like text"). Reading a draft sends nothing.
  const openOn: Kind = only ?? "release";
  const [kind, setKind] = useState<Kind | null>(openOn);
  const [order, setOrder] = useState<JobOrder>("oldest");
  const [perDay, setPerDay] = useState<number | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<SendResult | null>(null);
  const [testing, setTesting] = useState(false);
  const [tested, setTested] = useState<string | null>(null);

  async function load(k: Kind) {
    setKind(k);
    setPreview(null);
    setResult(null);
    setError(null);
    setLoading(true);
    const read = await readDraft(k);
    if (read.preview) setPreview(read.preview);
    else setError(read.error);
    setLoading(false);
  }

  useEffect(() => {
    let live = true;
    void readDraft(openOn).then((read) => {
      if (!live) return;
      if (read.preview) setPreview(read.preview);
      else setError(read.error);
      setLoading(false);
    });
    return () => {
      live = false;
    };
  }, [openOn]);

  async function send() {
    if (!preview) return;
    setSending(true);
    setError(null);
    const sent = await sendDraft(preview, order, perDay);
    if (sent.result) {
      setResult(sent.result);
      onStarted?.();
    } else setError(sent.error);
    setSending(false);
    setConfirming(false);
  }

  /** The draft as it would go, to this admin's own address alone (app/api/admin/email/campaign/test). */
  async function sendTest() {
    if (!preview) return;
    setTesting(true);
    setTested(null);
    setError(null);
    try {
      const res = await fetch("/api/admin/email/campaign/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: preview.kind }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean; to?: string; error?: string } | null;
      if (!res.ok || !data?.ok) setError(data?.error ?? `The test did not go (${res.status}).`);
      else setTested(data.to ?? "you");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setTesting(false);
    }
  }

  const blockers = preview ? draftBlockers(preview) : [];
  const canSend = !!preview && blockers.length === 0;
  const appleHeld = preview?.appleHeld ?? 0;
  const reach = preview ? draftReach(preview) : 0;

  // The calm look (the Email page redrawn, docs/plans/v2.1/email-page/, for his yes): the five kinds as one choice
  // with what each is under it, the draft said as its subject and one quiet line, and the letter folded until asked.
  const picked = KINDS.find((k) => k.kind === kind) ?? null;
  // An email already going out is said once, under Going out: here it says so in one line, and its letter stays
  // to read, with nothing to send twice.
  const goingOut = calm && !!preview?.job && (preview.job.status === "running" || preview.job.status === "paused");
  const body = (
    <>
      {calm && !only ? (
        <div>
          <Select<Kind>
            value={kind}
            onChange={(k) => void load(k)}
            options={KINDS.map((k) => ({ value: k.kind, label: k.label }))}
            ariaLabel="Which email"
            className="w-full sm:w-72"
          />
          {picked ? (
            <p className="mt-1.5 font-sans text-[12px]" style={ink3}>
              {picked.when}
            </p>
          ) : null}
        </div>
      ) : (
      <div className="flex flex-wrap gap-2">
        {KINDS.filter((k) => !only || k.kind === only).map((k) => (
          <ToolbarButton key={k.kind} variant={kind === k.kind ? "chosen" : "default"} onClick={() => load(k.kind)} title={k.when}>
            {only ? (preview ? "Read it again" : "Read the draft") : k.label}
          </ToolbarButton>
        ))}
      </div>
      )}

      {loading && (
        <p className="mt-3 font-sans text-[12.5px]" style={ink3}>
          Building the draft…
        </p>
      )}

      {error && (
        <p role="alert" className="mt-3 font-sans text-[12.5px]" style={{ color: "var(--adm-critical)" }}>
          {error}
        </p>
      )}

      {preview && (
        <div className="mt-4 space-y-3">
          {calm ? (
            <div>
              <p className="font-sans text-[14px] font-medium leading-5" style={ink}>
                {preview.subject ?? "Nothing to send yet"}
              </p>
              <p className="mt-0.5 font-sans text-[12px] leading-4" style={ink3}>
                {(goingOut
                  ? [preview.periodKey, preview.job?.status === "paused" ? "paused, under Going out" : "going out now, under Going out"]
                  : [
                      preview.periodKey,
                      preview.kind === "release"
                        ? `${preview.subscribers.toLocaleString("en-US")} account${preview.subscribers === 1 ? "" : "s"}`
                        : `${preview.subscribers.toLocaleString("en-US")} subscribed`,
                      preview.cadenceSkips ? `${preview.cadenceSkips} resting under the one-a-week rule` : null,
                    ]
                )
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
          ) : (
          <div className="flex flex-wrap items-center gap-2 font-sans text-[12.5px]" style={ink2}>
            <Pill>{preview.listLabel}</Pill>
            <span>{preview.periodKey}</span>
            <span style={ink3}>·</span>
            <span>
              {/* A release goes to every account that has not said stop; the rest go to who turned them on. */}
              {preview.subscribers} {preview.kind === "release" ? `account${preview.subscribers === 1 ? "" : "s"}, everyone who has not unsubscribed` : "subscribed"}
              {preview.cadenceSkips ? `, ${preview.cadenceSkips} skipped by the one-a-week rule` : ""}
            </span>
          </div>
          )}

          {appleHeld > 0 && !goingOut && (
            <p className="font-sans text-[12px]" style={{ color: "var(--adm-warn)" }}>
              {appleHeld} of them use Apple&apos;s hidden address and wait until our sender is registered with Apple.
            </p>
          )}

          {preview.html && calm ? (
            // The calm look: the letter folded until asked for, so the page is not the letter's length.
            <details className="rounded-[var(--adm-radius-sm)] border px-3 font-sans text-[12.5px]" style={{ borderColor: "var(--adm-line)" }}>
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 pointer-fine:min-h-9 [&::-webkit-details-marker]:hidden" style={ink}>
                <span>See the email as readers get it</span>
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={ink3}>
                  <path d="M5 8l5 5 5-5" />
                </svg>
              </summary>
              <div className="space-y-2 pb-3">
                <EmailFrame html={preview.html} />
                <details style={ink3}>
                  <summary className="inline-flex min-h-11 cursor-pointer items-center pointer-fine:min-h-8">The plain-text copy</summary>
                  <p className="whitespace-pre-wrap pt-1 text-[12.5px] leading-[1.6]" style={ink2}>
                    {preview.text?.split("\n\n").slice(1).join("\n\n")}
                  </p>
                </details>
              </div>
            </details>
          ) : preview.html ? (
            // The email as a reader gets it, its own design (his word, 2026-12-08: "it's just like a
            // bunch of text. It's not like the design we have"); the words alone fold under it.
            <div className="space-y-2">
              <p className="font-sans text-[13px] font-semibold" style={ink}>
                {preview.subject}
              </p>
              <EmailFrame html={preview.html} />
              <details className="font-sans text-[12px]" style={ink3}>
                <summary className="inline-flex min-h-11 cursor-pointer items-center pointer-fine:min-h-8">The plain-text copy</summary>
                <p className="whitespace-pre-wrap pt-1 text-[12.5px] leading-[1.6]" style={ink2}>
                  {preview.text?.split("\n\n").slice(1).join("\n\n")}
                </p>
              </details>
            </div>
          ) : preview.text ? (
            <div className="rounded-[var(--adm-radius-sm)] border p-3" style={{ borderColor: "var(--adm-line)" }}>
              <p className="whitespace-pre-wrap font-sans text-[12.5px] leading-[1.6]" style={ink2}>
                <span className="font-semibold" style={ink}>
                  {preview.subject}
                </span>
                {"\n\n"}
                {preview.text.split("\n\n").slice(1).join("\n\n")}
              </p>
            </div>
          ) : null}

          {preview.kind === "release" ? <ReleaseWordsEditor onSaved={() => void load("release")} /> : null}

          {preview.violations.length > 0 && (
            <ul className="font-sans text-[12px]" style={{ color: "var(--adm-critical)" }}>
              {preview.violations.map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          )}

          {blockers.length === 0 && <SendOrderControls order={order} onOrder={setOrder} perDay={perDay} onPerDay={setPerDay} />}

          {preview.text && preview.postalAddressSet && !goingOut && (
            <div className="flex flex-wrap items-center gap-3">
              <ToolbarButton loading={testing} onClick={sendTest}>
                Send a test to me
              </ToolbarButton>
              <span className="font-sans text-[12px]" style={ink2}>
                {tested ? `A test went to ${tested} alone. Look at it in your inbox before the send.` : "Goes to your own address alone. It starts no send."}
              </span>
            </div>
          )}

          {goingOut ? null : blockers.length > 0 ? (
            <ul className="space-y-1 font-sans text-[12px]" style={{ color: "var(--adm-warn)" }}>
              {blockers.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          ) : (
            <ToolbarButton variant="primary" onClick={() => setConfirming(true)}>
              {`Send to ${reach} reader${reach === 1 ? "" : "s"}`}
            </ToolbarButton>
          )}
        </div>
      )}

      {result && (
        <p className="mt-3 font-sans text-[12.5px]" style={ink2}>
          Sent {result.run.counts.sent ?? 0}, failed {result.run.counts.failed ?? 0}.
          {result.run.owed > 0
            ? ` ${result.run.owed} still to go: they go by themselves on the hour, or press Send the next share now under Going out.${
                result.run.resting ? ` ${result.run.resting} of those are resting under the one-a-week rule.` : ""
              }`
            : " Everyone on the list has it."}
          {result.run.note ? ` ${result.run.note}` : ""}
        </p>
      )}

      {confirming && preview && canSend && (
        <Modal
          title={`Send "${preview.subject}"?`}
          subtitle={`${reach} reader${reach === 1 ? "" : "s"} on "${preview.listLabel}", ${JOB_ORDER_LABEL[order].toLowerCase()}. This cannot be unsent.`}
          onClose={() => setConfirming(false)}
        >
          <div className="flex justify-end gap-2">
            <ToolbarButton onClick={() => setConfirming(false)}>Cancel</ToolbarButton>
            <ToolbarButton variant="primary" loading={sending} onClick={send}>
              Send it
            </ToolbarButton>
          </div>
        </Modal>
      )}
    </>
  );

  return (
    <Card
      title={only ? (KINDS.find((k) => k.kind === only)?.label ?? "Email") : calm ? "Send" : "Send an email"}
      subtitle={
        only
          ? "Built from the published note. Read what goes out, then send it or leave it."
          : calm
            ? "Pick one, read it, then send it."
            : "Pick one, read it as readers get it, then send it."
      }
    >
      {body}
    </Card>
  );
}

const FIELD = "min-h-11 w-full rounded-[var(--adm-radius-sm)] border px-2.5 py-2 font-sans text-[13px] leading-[1.5]";
const fieldLook = { borderColor: "var(--adm-line-strong)", background: "var(--adm-control)", color: "var(--adm-ink)" } as const;

/** A field that grows with its words, so every line he may change is read whole, never behind a scroll. */
function Words({ id, value, onChange, label }: { id?: string; value: string; onChange: (next: string) => void; label?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight + 2}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [value]);
  return (
    <textarea
      ref={ref}
      id={id}
      rows={1}
      aria-label={label}
      className={`${FIELD} resize-none overflow-hidden`}
      style={fieldLook}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

/**
 * The release email's words, changeable here (his word, 2026-12-08: "make it
 * changeable, I guess, if needed"; lib/email/releaseWords.ts). The letter's
 * pictures and the order of its points stay; the words are his. Saved, the
 * preview above is drawn again with them, and the test and the send carry them.
 */
function ReleaseWordsEditor({ onSaved }: { onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [changed, setChanged] = useState(false);
  const [draft, setDraft] = useState<ReleaseWords | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const ids = useId();

  async function start() {
    setOpen(true);
    setNote(null);
    const res = await fetch("/api/admin/email/release-words", { cache: "no-store" });
    const data = (await res.json().catch(() => null)) as { base?: ReleaseWords; words?: ReleaseWords | null; error?: string } | null;
    if (!res.ok || !data?.base) {
      setNote(data?.error ?? `The words did not load (${res.status}).`);
      return;
    }
    setChanged(Boolean(data.words));
    setDraft(data.words ?? data.base);
  }

  async function write(method: "POST" | "DELETE") {
    setBusy(true);
    setNote(null);
    const res = await fetch("/api/admin/email/release-words", {
      method,
      headers: { "Content-Type": "application/json" },
      body: method === "POST" ? JSON.stringify(draft) : undefined,
    });
    const data = (await res.json().catch(() => null)) as { error?: string } | null;
    setBusy(false);
    if (!res.ok) {
      setNote(data?.error ?? `That did not save (${res.status}).`);
      return;
    }
    setOpen(false);
    setDraft(null);
    onSaved();
  }

  if (!open) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        <ToolbarButton onClick={() => void start()}>Change the words</ToolbarButton>
        <span className="font-sans text-[12px]" style={ink3}>
          The pictures and the order stay the same.
        </span>
      </div>
    );
  }
  if (!draft) {
    return (
      <p className="font-sans text-[12.5px]" style={note ? { color: "var(--adm-critical)" } : ink3}>
        {note ?? "Opening the words…"}
      </p>
    );
  }
  const set = (next: Partial<ReleaseWords>) => setDraft({ ...draft, ...next });
  const setPoint = (i: number, part: "name" | "text", value: string) =>
    set({ points: draft.points.map((p, j) => (j === i ? { ...p, [part]: value } : p)) });
  return (
    <div className="space-y-3 rounded-[var(--adm-radius-sm)] border p-3" style={{ borderColor: "var(--adm-line)" }}>
      <div className="space-y-1">
        <label htmlFor={`${ids}-intro`} className="block font-sans text-[12.5px] font-semibold" style={ink}>
          Opening line
        </label>
        <Words id={`${ids}-intro`} value={draft.intro} onChange={(intro) => set({ intro })} />
      </div>
      {draft.points.map((p, i) => (
        <div key={i} className="space-y-1">
          <span className="block font-sans text-[12.5px] font-semibold" style={ink}>
            Point {i + 1}
          </span>
          <input aria-label={`Point ${i + 1}, its name`} className={FIELD} style={fieldLook} value={p.name} onChange={(e) => setPoint(i, "name", e.target.value)} />
          <Words label={`Point ${i + 1}, its words`} value={p.text} onChange={(text) => setPoint(i, "text", text)} />
        </div>
      ))}
      <div className="space-y-1">
        <label htmlFor={`${ids}-closing`} className="block font-sans text-[12.5px] font-semibold" style={ink}>
          Closing line
        </label>
        <Words id={`${ids}-closing`} value={draft.closing} onChange={(closing) => set({ closing })} />
      </div>
      {note ? (
        <p role="alert" className="font-sans text-[12.5px]" style={{ color: "var(--adm-critical)" }}>
          {note}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        <ToolbarButton variant="primary" loading={busy} onClick={() => void write("POST")}>
          Save the words
        </ToolbarButton>
        <ToolbarButton onClick={() => setOpen(false)}>Cancel</ToolbarButton>
        {changed ? (
          <ToolbarButton loading={busy} onClick={() => void write("DELETE")}>
            Back to the original words
          </ToolbarButton>
        ) : null}
      </div>
    </div>
  );
}
