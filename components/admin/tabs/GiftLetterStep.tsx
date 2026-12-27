"use client";

/**
 * The last step of "Send a gift" on a reader's card (his note 6, 2026-12-25: "I don't really know what it shows them"):
 * the email they get, whole, between the question and the button that answers it, so a gift cannot go before he has seen
 * it. The server writes it from the reader's own plan (app/api/admin/gifts/letter), so the day in it is the day their
 * gift would end. "Send it to me first" sends that same email to the signed-in admin alone, and makes no gift.
 *
 * Some get no email: one who pays, one with Plus for life, one who called an email of ours spam. The step says which, in
 * the words of lib/gifts/noLetter.ts.
 */

import { useEffect, useState } from "react";

import { SENSITIVE } from "@/lib/admin/streamer";
import { NO_LETTER, type WhyNoLetter } from "@/lib/gifts/noLetter";

import { Quiet } from "../daily/parts";
import { EmailFrame } from "../email/EmailFrame";
import { cardButton } from "./cardButton";

type Gift = { email: string; tier: "plus" | "pro"; days: number; message: string | null };
type Letter = { subject: string | null; html: string | null; why: WhyNoLetter | null };

async function post<T>(url: string, body: unknown): Promise<{ data: T | null; error: string | null }> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) {
      const said = (await res.json().catch(() => null)) as { error?: string } | null;
      return { data: null, error: said?.error ?? `It did not go through (${res.status}).` };
    }
    return { data: (await res.json()) as T, error: null };
  } catch {
    return { data: null, error: "It did not go through. Check the connection and try again." };
  }
}

export function GiftLetterStep({ gift, onSent, onBack }: { gift: Gift; onSent: (words: string) => void; onBack: () => void }) {
  const [letter, setLetter] = useState<Letter | null>(null);
  const [busy, setBusy] = useState<"gift" | "me" | null>(null);
  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);
  // One gift, one letter: "Not yet" goes back to the fields, and a changed field opens this step anew.
  const [asked] = useState(gift);
  // Named once, so a tap made again after a lost answer never makes a second gift (app/api/admin/gifts).
  const [giftId] = useState(() => crypto.randomUUID());

  useEffect(() => {
    let live = true;
    void post<Letter>("/api/admin/gifts/letter", asked).then(({ data, error }) => {
      if (!live) return;
      if (data) setLetter(data);
      else setSaid({ ok: false, text: error ?? "The email could not be read." });
    });
    return () => {
      live = false;
    };
  }, [asked]);

  async function sendToMe() {
    setBusy("me");
    setSaid(null);
    const { data, error } = await post<{ to: string }>("/api/admin/gifts/letter", { ...asked, toMe: true });
    setBusy(null);
    setSaid(data ? { ok: true, text: "It went to you alone. No gift was made." } : { ok: false, text: error ?? "The test did not go." });
  }

  async function send() {
    setBusy("gift");
    setSaid(null);
    const { data, error } = await post<{ letter: string }>("/api/admin/gifts", { ...asked, giftId, letter: !!letter?.html });
    setBusy(null);
    if (!data) {
      setSaid({ ok: false, text: error ?? "The gift was not made." });
      return;
    }
    onSent(
      data.letter === "sent" || data.letter === "duplicate"
        ? "The gift is waiting for them, and the email went."
        : data.letter === "none"
          ? "The gift is waiting for them. No email went with it."
          : "The gift is waiting for them, but the email did not go.",
    );
  }

  return (
    <div className="space-y-2.5" data-gift-letter>
      <p className={"font-sans text-[12.5px] " + SENSITIVE} style={{ color: "var(--adm-ink)" }}>
        Send {asked.tier === "pro" ? "Pro" : "Plus"} for {asked.days} days to {asked.email}?
      </p>
      {letter ? (
        <Quiet>{letter.why ? NO_LETTER[letter.why] : "This email goes with it. The gift waits in Purify until they open it."}</Quiet>
      ) : said ? null : (
        <Quiet>Writing the email.</Quiet>
      )}
      {letter?.html ? (
        <>
          <p className="pt-1 font-sans text-[13.5px] font-semibold leading-snug" style={{ color: "var(--adm-ink)" }}>
            {letter.subject}
          </p>
          {/* To the card's edges, so the email stands near a phone's own width and its lines break as theirs will. */}
          <div className="-mx-4">
            <EmailFrame html={letter.html} picture />
          </div>
        </>
      ) : null}
      {said ? (
        <p role="status" className="font-sans text-[12.5px]" style={{ color: said.ok ? "var(--adm-ink-2)" : "var(--adm-critical)" }}>
          {said.text}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {letter?.html || letter?.why === "turned-away" ? (
          <button type="button" disabled={busy !== null} {...cardButton(true)} onClick={() => void send()}>
            Yes, send it
          </button>
        ) : null}
        {letter?.html ? (
            <button type="button" disabled={busy !== null} {...cardButton(false)} onClick={() => void sendToMe()}>
              Send it to me first
            </button>
        ) : null}
        <button type="button" disabled={busy !== null} {...cardButton(false)} onClick={onBack}>
          Not yet
        </button>
        {/* Never the bright button for one who pays, or for a gift that adds nothing. */}
        {letter?.why && letter.why !== "turned-away" ? (
          <button type="button" disabled={busy !== null} {...cardButton(false)} onClick={() => void send()}>
            Send it anyway
          </button>
        ) : null}
      </div>
    </div>
  );
}
