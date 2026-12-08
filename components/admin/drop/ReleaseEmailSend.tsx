"use client";

// The release email, sent from its own row on the Releases page (his word, 2026-12-08: "Make the
// emails in the drop kit one tap send so I could just easily send it out to everyone"). Send is on the
// row; it opens the email as readers get it with how many it reaches, and Send to N readers sends it.
// That one look is kept because a send to every reader cannot be unsent. The send is the Email page's
// own (../email/draft.ts): the same draft, the same blockers, the same route, oldest accounts first and
// no daily cap, as that page sends by default. Its words are read and changed on the Email page.

import { useEffect, useState } from "react";

import { draftBlockers, draftReach, readDraft, readersWord, sendDraft, type Preview, type SendResult } from "../email/draft";
import { EmailFrame } from "../email/EmailFrame";
import { Modal, ToolbarButton } from "../primitives";

const ink2 = { color: "var(--adm-ink-2)" } as const;
const ink3 = { color: "var(--adm-ink-3)" } as const;
const NOTE = "font-sans text-[12.5px] leading-[1.5]";

export type ReleaseDraft = {
  preview: Preview | null;
  error: string | null;
  loading: boolean;
  /** After a send from this row: what went now, and what still goes on the hour. */
  result: SendResult | null;
  sent: (result: SendResult) => void;
};

/** The release email's draft, read once when its row is shown. Reading sends nothing. */
export function useReleaseDraft(on: boolean): ReleaseDraft {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(on);
  const [result, setResult] = useState<SendResult | null>(null);
  useEffect(() => {
    if (!on) return;
    let live = true;
    void readDraft("release").then((read) => {
      if (!live) return;
      if (read.preview) setPreview(read.preview);
      else setError(read.error);
      setLoading(false);
    });
    return () => {
      live = false;
    };
  }, [on]);
  return { preview, error, loading, result, sent: setResult };
}

/** The row's one tap: Send, then the email as readers get it, its reach, and Send to N readers. */
export function SendReleaseButton({ draft, onSent }: { draft: ReleaseDraft; onSent: () => void }) {
  const [open, setOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { preview } = draft;
  // A draft that cannot go has no button: the row, opened, says why.
  if (draft.result || draft.error || (preview && draftBlockers(preview).length)) return null;
  const reach = preview ? draftReach(preview) : 0;

  async function send() {
    if (!preview) return;
    setSending(true);
    setError(null);
    const out = await sendDraft(preview);
    setSending(false);
    if (!out.result) {
      setError(out.error);
      return;
    }
    setOpen(false);
    draft.sent(out.result);
    onSent();
  }

  return (
    <>
      <ToolbarButton touch variant="primary" loading={draft.loading} disabled={!preview} onClick={() => setOpen(true)}>
        Send
      </ToolbarButton>
      {open && preview ? (
        // A short head that a phone shows whole; the subject as the inbox shows it, then the email itself,
        // and the count once, on the button that sends.
        <Modal title="Send the release email?" subtitle="It cannot be unsent." onClose={() => setOpen(false)} wide>
          <div className="space-y-3">
            <p className="font-sans text-[13.5px] font-semibold leading-snug" style={{ color: "var(--adm-ink)" }}>
              {preview.subject}
            </p>
            {preview.html ? (
              <div className="max-h-[50vh] overflow-y-auto overscroll-contain rounded-[var(--adm-radius-sm)]">
                <EmailFrame html={preview.html} />
              </div>
            ) : null}
            {error ? (
              <p role="alert" className={NOTE} style={{ color: "var(--adm-critical)" }}>
                {error}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center justify-end gap-2">
              <ToolbarButton touch onClick={() => setOpen(false)}>
                Cancel
              </ToolbarButton>
              <ToolbarButton touch variant="primary" loading={sending} onClick={send}>
                {`Send to ${readersWord(reach)}`}
              </ToolbarButton>
            </div>
          </div>
        </Modal>
      ) : null}
    </>
  );
}

/** Under the opened row: where the send stands, in a plain sentence. */
export function ReleaseEmailFacts({ draft }: { draft: ReleaseDraft }) {
  const { preview, result } = draft;
  if (result) {
    const now = result.run.counts.sent ?? 0;
    return (
      <p className={NOTE} style={ink2}>
        {`Sent to ${readersWord(now)} now.`}
        {result.run.owed > 0 ? ` ${result.run.owed.toLocaleString("en-US")} more go by themselves on the hour.` : " Everyone has it."}
      </p>
    );
  }
  if (draft.error) {
    return (
      <p role="alert" className={NOTE} style={{ color: "var(--adm-critical)" }}>
        {draft.error}
      </p>
    );
  }
  if (!preview) {
    return (
      <p className={NOTE} style={ink3}>
        Counting the readers…
      </p>
    );
  }
  const blockers = draftBlockers(preview);
  if (blockers.length) {
    return (
      <ul className={`space-y-1 ${NOTE}`} style={{ color: "var(--adm-warn)" }}>
        {blockers.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
    );
  }
  return (
    <p className={NOTE} style={ink2}>
      {`Goes to ${readersWord(draftReach(preview))}, everyone who has not unsubscribed: the first share at once, the rest by themselves on the hour.`}
    </p>
  );
}
