"use client";

// Releases. Rebuilt at his word on 2026-12-04: "this page is so unoptimized. way too mcuh text, not
// simplified, and the design is so off. give it the best design for its context and ui ux visual
// experience". It was his pick A on r3-17 (2026-10-30), one path in the drop's order, and it still is:
// the note, the stores' texts, the announcement, the day a store has it, a few days later, a week later.
//
// What the rebuild changed, and why:
//  - The six steps are a strip at the top, each with how much of it is done, and the one that waits on
//    him lit. A tap shows that step; the step that waits on him is shown first. The page is one step
//    long, not six.
//  - A step is a checklist. Each piece is a box to tick (Mark sent, Mark done) and its name with one
//    word of where it stands. Its words, what it waits on, where it is pasted and its tool (the note's
//    review, the release email, the notification) open with a tap on it. Nothing long is on the page
//    until it is asked for.
//  - Each thing is said once: the stores and what installed apps are told, in one card beside the
//    steps (they were in two steps and a card of their own); the check in the head; the note's state on
//    its own row (it was on its row and again above it).
//
// The tabs this page once was still land on their place: Patch notes on the note (step 1, its
// proposals open on the note's row), Push on the notification (step 5, its row open); what each sent
// is under Records. Email is a page of its own again (his word, 2026-12-08: "the drop kit should be
// separate than the release of the emails"): the release email's row says when to send it and opens
// the Email page. The path's words and states are lib/admin/releasePath.ts.
//
// TWO HALVES, as before. The words come from the bundle (lib/drop/current.ts carries each release's
// drop.json), so every piece is drawn even when the server says nothing. What is true this minute
// comes from /api/admin/drop: the days he planned, what he marked as sent, which notes What's New is
// really showing, and what the drop's own rules say. It sends nothing by itself: the release email goes
// through its own card with its own confirm, the notification through the composer's, and a tick only
// writes down that he did. The server refuses a mark the drop's order does not allow yet.

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";

import type { AppReleasePayload } from "@/app/api/admin/app-release/route";
import { adminJson } from "@/lib/admin/fetchJson";
import { promptLine, promptSummary } from "@/lib/admin/updatePrompts";
import { openingStep, pathSteps, releaseStanding, standing, type Focus, type LiveState, type PathStep } from "@/lib/admin/releasePath";
import type { Finding } from "@/lib/drop/check";
import { CURRENT_DROP, DROPS, DROP_RELEASE } from "@/lib/drop/current";
import { countdown, dueDays, isDay, localDay, shortDay } from "@/lib/drop/days";
import { CHANNELS, MOMENT_LABEL, hasOwnWords, inItsPlace, measured, pasted, type ChannelId, type Drop, type Moment, type Piece } from "@/lib/drop/kit";
import { STORES, liveDrop, type Plan, type Store } from "@/lib/drop/live";
import { numbersSql } from "@/lib/drop/numbers";
import { copyText } from "@/lib/ui/copyText";
import { ChevronDown } from "@/components/ui/icons/ChevronDown";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";

import { useAdminFetch } from "../adminFetch";
import { Chevron } from "../daily/parts";
import { DROP_CARDS } from "../drop/cards.generated";
import { ReleaseEmailFacts, SendReleaseButton, useReleaseDraft } from "../drop/ReleaseEmailSend";
import { Mark, Pill, Select, StatusDot, ToolbarButton } from "../primitives";
import { NoteReview, NotesRecord, usePatchNotes, type PatchNotes } from "../releases/notes";
import { PushComposer, PushRecord, usePushCount } from "../releases/push";
import { BOX_STYLE, LIT, WARN_BOX, ink, ink2, ink3, line } from "../tools/look";
import { BoardMessageCard } from "./BoardMessageCard";

type Live = LiveState & {
  release: string | null;
  ready: boolean;
  error?: string;
  plan: Plan;
  /** The newest note the site is showing. */
  showing: string | null;
  findings: Finding[];
  counts: { sent: number; waits: number; ready: number; empty: number };
  /** Every line of every covered note, as one text. */
  whole: string;
  today: string;
};

type RecordId = "notes" | "board" | "push" | "next" | "words";

const RECORD_TITLE: Record<RecordId, string> = {
  notes: "Release notes",
  board: "Board messages",
  push: "Notifications sent",
  next: "Coming next",
  words: "What the release says",
};

const field = { borderColor: "var(--adm-line-strong)", background: "var(--adm-control)", color: "var(--adm-ink)" } as const;
const FIELD = "min-h-11 rounded-[var(--adm-radius-sm)] border px-2.5 py-1.5 font-sans text-[13px] pointer-fine:min-h-9";
const SMALL = "font-sans text-[12.5px] leading-[1.6]";
const TEXT = "font-sans text-[13.5px] leading-[1.6]";

/** Each step by one short name, for the strip. Its full title heads the step itself. */
const STEP_NAME: Readonly<Record<Moment, string>> = {
  ready: "The note",
  submit: "Submit",
  web: "Announce",
  stores: "Store day",
  after: "Follow-up",
  numbers: "Numbers",
};

/** Where a piece goes, in a word or two, under its name. A step says whose it is instead. */
const CHANNEL_WORD: Readonly<Record<ChannelId, string>> = {
  step: "Step",
  note: "Patch notes",
  "notes-all": "The whole note",
  board: "The board",
  play: "Google Play",
  appstore: "App Store",
  "appstore-promo": "App Store",
  "appstore-description": "App Store",
  email: "Email",
  letter: "Your own mail",
  push: "Notification",
  discord: "Discord",
  community: "Community",
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
  cards: "The cards",
  video: "The video",
  sql: "Supabase",
};

const STORE_WORD: Readonly<Record<Store, string>> = { android: "Google Play", ios: "App Store" };

/** What installed apps are told, in a line. The whole sentence, with what to set on Render, opens under it. */
export function DropTab() {
  return <ReleasesPage />;
}

/** What every part of the page reads and does, handed down once. */
type Ctx = {
  drop: Drop;
  here: Live | null;
  current: boolean;
  canSave: boolean;
  busy: string | null;
  copied: string | null;
  focus: Focus | null;
  wordsOf: (piece: Piece) => string;
  change: (key: string, body: Record<string, unknown>) => Promise<void>;
  /** The mark the phone-walk rule held back, sent again as his own call; null when there is none. */
  anyway: (() => void) | null;
  copy: (key: string, text: string) => void;
  openRecord: (id: RecordId) => void;
};

function CopyButton({ ctx, id, text, label }: { ctx: Ctx; id: string; text: string; label: string }) {
  return (
    <ToolbarButton touch onClick={() => ctx.copy(id, text)}>
      {ctx.copied === id ? "Copied" : label}
    </ToolbarButton>
  );
}

function Turn({ open, size = 14 }: { open: boolean; size?: number }) {
  return <ChevronDown size={size} className="shrink-0 transition-transform duration-150" style={{ transform: open ? "rotate(180deg)" : undefined }} />;
}

/** A line that something could not be done, in the panel's dashed caution box. */
function Caution({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-[var(--adm-radius-sm)] px-3 py-2 font-sans text-[13px] leading-[1.5]" style={{ ...WARN_BOX, ...ink }}>
      {children}
    </p>
  );
}

function Refusal({ said, anyway, busy }: { said: string | null; anyway?: (() => void) | null; busy?: boolean }) {
  if (!said) return null;
  return (
    <div role="alert" className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <p className="font-sans text-[13px] leading-[1.5]" style={{ color: "var(--adm-critical)" }}>
        {said}
      </p>
      {anyway ? (
        // His call to lift the phone-walk rule (his question of 2026-12-09, "why doesnt this work"):
        // a tap the rule holds back offers the way through instead of doing nothing.
        <ToolbarButton touch onClick={anyway} loading={busy}>
          Mark it anyway
        </ToolbarButton>
      ) : null}
    </div>
  );
}

export function ReleasesPage({ focus = null }: { focus?: Focus | null }) {
  const [release, setRelease] = useState<string>(DROP_RELEASE);
  const drop: Drop | null = DROPS[release] ?? CURRENT_DROP;
  const current = drop?.release === DROP_RELEASE;
  const [live, setLive] = useState<Live | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [said, setSaid] = useState<string | null>(null);
  // A mark the phone-walk rule held back, ready to send again as his own call.
  const [anyway, setAnyway] = useState<{ key: string; body: Record<string, unknown> } | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [record, setRecord] = useState<RecordId | null>(null);
  // True while a release note is open under Records: it heads the page itself.
  const [noteOpen, setNoteOpen] = useState(false);
  // The step he tapped; until he taps one, the step that waits on him.
  const [chosen, setChosen] = useState<Moment | null>(null);
  const [now, setNow] = useState(0);
  const main = useRef<HTMLDivElement | null>(null);
  const notes = usePatchNotes();
  const pushCount = usePushCount();

  useEffect(() => {
    let alive = true;
    const t = window.setTimeout(() => setNow(Date.now()), 0);
    (async () => {
      const d = await adminJson<Live>("/api/admin/drop");
      if (!alive) return;
      if (d?.release) setLive(d);
      else setFailed(true);
    })();
    return () => {
      alive = false;
      window.clearTimeout(t);
    };
  }, []);

  if (!drop) {
    return (
      <section className="rounded-[var(--adm-radius)] border px-4 py-3.5" style={BOX_STYLE}>
        <p className="font-sans text-[14px] font-semibold" style={ink}>
          No drop for {DROP_RELEASE} yet
        </p>
        <p className={`${TEXT} mt-1`} style={ink2}>
          A drop holds every text a release sends out; a chat starts it.
        </p>
      </section>
    );
  }

  const here: Live | null = current ? live : null;

  /** One change to the plan. The server answers with the drop as it now stands. */
  async function change(key: string, body: Record<string, unknown>) {
    setBusy(key);
    setSaid(null);
    setAnyway(null);
    try {
      const res = await fetch("/api/admin/drop", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = (await res.json().catch(() => null)) as (Live & { ok?: boolean; error?: string; anyway?: boolean }) | null;
      if (!res.ok || !data?.ok) {
        setSaid(data?.error ?? `That did not save (${res.status}).`);
        if (data?.anyway) setAnyway({ key, body: { ...body, anyway: true } });
      } else setLive(data);
    } catch (e) {
      setSaid((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  async function copy(key: string, text: string) {
    if (await copyText(text)) {
      setCopied(key);
      window.setTimeout(() => setCopied((n) => (n === key ? null : n)), 1600);
    } else {
      setSaid("The clipboard refused. Open the piece and copy it by hand.");
    }
  }

  /** A record opens where the step was; on a phone that is above the list, so the page goes to it. */
  function openRecord(id: RecordId | null) {
    setRecord(id);
    if (!id) return;
    window.requestAnimationFrame(() => {
      const el = main.current;
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
    });
  }

  // The whole note comes from the server, which reads the published notes.
  // The week's SQL is written out here, from the file with the marks laid
  // over it, so it starts on the day the announcement was marked as sent.
  const wordsOf = (piece: Piece) =>
    piece.channel === "notes-all"
      ? (here?.whole ?? "")
      : piece.channel === "sql"
        ? numbersSql(here ? liveDrop(drop, here.plan, null) : drop)
        : inItsPlace(CHANNELS[piece.channel], piece.text ?? "");

  const steps = pathSteps(drop, here, notes.data?.revisions ?? [], now || Date.parse(`${localDay()}T12:00:00Z`));
  // A release with every step done opens on its last, the week's numbers.
  const opening = openingStep(steps, focus) ?? steps[steps.length - 1]?.moment ?? null;
  const shown = steps.find((s) => s.moment === (chosen ?? opening)) ?? steps[0];

  const ctx: Ctx = {
    drop,
    here,
    current,
    canSave: Boolean(here?.ready),
    busy,
    copied,
    focus,
    wordsOf,
    // A tick or a skip keeps the step it was made on in view: the last open piece of a step used to move
    // the page to the next step under his finger, so the change he made was never seen (the pre-build gate:
    // no page jumps under the finger). The strip shows what waits next; he moves on when he chooses.
    change: (key, body) => {
      setChosen((c) => c ?? shown.moment);
      return change(key, body);
    },
    anyway: anyway ? () => void change(anyway.key, anyway.body) : null,
    copy: (key, text) => void copy(key, text),
    openRecord,
  };

  // Every message, and so not the SQL: it is run, never sent.
  const everything = drop.pieces
    .filter((p) => CHANNELS[p.channel].paste && !CHANNELS[p.channel].runs && wordsOf(p))
    .map((p) => `${p.title}\n${p.where ?? CHANNELS[p.channel].where}\n\n${p.channel === "notes-all" ? wordsOf(p) : pasted(p)}`)
    .join(`\n\n${"=".repeat(48)}\n\n`);

  const upcoming = here?.plan.upcoming.filter((u) => !u.done) ?? [];
  const figures: Record<RecordId, string> = {
    notes: notes.data ? String(notes.data.notes.length) : "",
    board: notes.data ? String(notes.data.board.length) : "",
    push: pushCount === null ? "" : String(pushCount),
    next: upcoming.length ? `${upcoming[0].version} planned` : here ? "none" : "",
    words: `${drop.points.length} points`,
  };
  const releases = Object.values(DROPS).sort((a, b) => (a.release < b.release ? 1 : -1));

  return (
    <div className="space-y-5">
      <Head
        ctx={ctx}
        failed={failed}
        everything={everything}
        releases={releases}
        onPick={(v) => {
          setRelease(v);
          setRecord(null);
          setChosen(null);
          setSaid(null);
        }}
      />
      <Strip
        steps={steps}
        shown={record ? null : shown.moment}
        onPick={(m) => {
          setChosen(m);
          setRecord(null);
        }}
      />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">
        <div ref={main} className="min-w-0 scroll-mt-20">
          {record ? (
            <section key={`record-${record}`} className="adm-panel-enter" aria-labelledby="release-record">
              {/* An open release note carries its own head and its way back to the list (components/admin/releases/notes.tsx). */}
              {record === "notes" && noteOpen ? null : (
                <>
                  <button type="button" onClick={() => setRecord(null)} className="mb-1 inline-flex min-h-11 items-center gap-1 font-sans text-[13px]" style={ink2}>
                    <ChevronLeft size={16} /> Back to the steps
                  </button>
                  <h3 id="release-record" className="mb-3 font-sans text-[18px] font-semibold tracking-[-0.01em]" style={ink}>
                    {RECORD_TITLE[record]}
                  </h3>
                </>
              )}
              <div className="mb-3">
                <Refusal said={said} busy={anyway !== null && busy === anyway.key} anyway={ctx.anyway} />
              </div>
              <RecordView ctx={ctx} id={record} notes={notes} onNoteOpen={setNoteOpen} />
            </section>
          ) : (
            <StepView key={`${drop.release}-${shown.moment}`} ctx={ctx} step={shown} notes={notes} said={said} />
          )}
        </div>
        <aside className="space-y-4">
          <Stores ctx={ctx} />
          <Records record={record} figures={figures} onOpen={(id) => openRecord(record === id ? null : id)} />
        </aside>
      </div>
    </div>
  );
}

/** The line a note is missing, as the check quotes it ("the 2.0 note does not say "..."" gives "..."). */
function missingLine(says: string): string {
  const m = /does not say (".+")$/.exec(says);
  return m ? m[1] : says;
}

/** The release, its name, its day and the check: the head, said once. */
function Head({
  ctx,
  failed,
  everything,
  releases,
  onPick,
}: {
  ctx: Ctx;
  failed: boolean;
  everything: string;
  releases: Drop[];
  onPick: (release: string) => void;
}) {
  const { drop, here, current } = ctx;
  const [open, setOpen] = useState(false);
  const dropDay = drop.day && isDay(drop.day) ? drop.day : null;
  const all = here ? [...here.findings].sort((a, b) => (a.level === b.level ? 0 : a.level === "error" ? -1 : 1)) : [];
  // Where the release stands (his word, 2026-12-12: "v2.0 is already out and this isnt cleared"). Once a
  // store serves it, the day it went out leads the line and only a refusal is shown: a warning (a store
  // text sent before a phone walk) is history by then. Out with nothing left and nothing refused is cleared.
  const stand = releaseStanding(drop, here, all);
  const findings = stand.out ? all.filter((f) => f.level === "error") : all;
  const refused = findings.filter((f) => f.level === "error").length;
  const looks = findings.length - refused;
  const check = refused
    ? `The check refuses ${refused === 1 ? "one piece" : `${refused} pieces`}`
    : looks
      ? `The check passes, ${looks === 1 ? "one" : looks} to look at`
      : "The check passes";
  return (
    <header className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="me-auto flex items-center gap-2.5 font-sans text-[22px] font-[650] leading-tight tracking-[-0.015em]" style={ink}>
          Purify {drop.release}
          {current ? null : <Pill>Past release</Pill>}
        </h2>
        <CopyButton ctx={ctx} id="everything" text={everything} label="Copy all" />
        <Select<string>
          ariaLabel="Open another release"
          size="sm"
          align="end"
          menuMinWidth={300}
          value=""
          placeholder="Other releases"
          onChange={onPick}
          options={releases.map((d) => ({
            value: d.release,
            label: d.release === DROP_RELEASE ? `Purify ${d.release}, the current release` : `Purify ${d.release}`,
            hint: d.name,
          }))}
        />
      </div>
      {/* One quiet line under the heading: the day and the check (the text standard). The release's
          name is in What the release says; the dot travels with the check, so it never ends a line. */}
      <div className="flex flex-wrap items-center gap-x-1.5 font-sans text-[13px]" style={ink3}>
        <span className="py-1">
          {stand.out
            ? `Out since ${shortDay(stand.out)}`
            : dropDay
              ? `Drop day ${shortDay(dropDay)}, ${countdown(dropDay, localDay())}${drop.occasion ? `, ${drop.occasion}` : ""}`
              : "No drop day yet"}
        </span>
        {current && here && stand.out ? (
          stand.cleared ? (
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden>·</span>
              <span className="inline-flex items-center gap-2 py-1" style={ink2}>
                <StatusDot tone="good" />
                Cleared
              </span>
            </span>
          ) : stand.left ? (
            <span className="inline-flex items-center gap-1.5 py-1">
              <span aria-hidden>·</span>
              <span style={{ ...ink, fontWeight: 600 }}>{stand.left} left</span>
            </span>
          ) : null
        ) : null}
        {current && (!here || !stand.out || refused > 0) ? (
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden>·</span>
            {here && findings.length ? (
              <button
                type="button"
                onClick={() => setOpen(!open)}
                aria-expanded={open}
                className="inline-flex min-h-11 items-center gap-2 pointer-fine:min-h-8"
                style={refused ? { ...ink, fontWeight: 600 } : ink2}
              >
                <StatusDot tone={refused ? "bad" : "good"} />
                {check}
                <Turn open={open} />
              </button>
            ) : (
              <span className="inline-flex items-center gap-2 py-1" style={ink2}>
                {here ? <StatusDot tone="good" /> : null}
                {here ? check : failed ? "The check did not load" : "Reading the check"}
              </span>
            )}
          </span>
        ) : null}
      </div>
      {open && findings.length ? (
        <ul className="space-y-2 rounded-[var(--adm-radius)] border px-3.5 py-3" style={BOX_STYLE}>
          {findings.map((f) => (
            <li key={`${f.rule}-${f.where}-${f.says}`} className={SMALL} style={ink2}>
              {f.note ? (
                // The fix is in the note, not in the release's words: say so, and go there in one tap.
                <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="min-w-0 flex-1">
                    <span className="font-semibold" style={ink}>
                      What&apos;s New is missing a line
                    </span>{" "}
                    of the {f.note} note: {missingLine(f.says)}
                  </span>
                  <ToolbarButton
                    touch
                    onClick={() => {
                      setOpen(false);
                      ctx.openRecord("notes");
                    }}
                  >
                    Fix in Release notes
                  </ToolbarButton>
                </span>
              ) : (
                <>
                  <span className="font-semibold" style={ink}>
                    {f.level === "error" ? "Refused" : "Look"}, {f.where}:
                  </span>{" "}
                  {f.says}
                </>
              )}
            </li>
          ))}
        </ul>
      ) : null}
      {current && failed ? <Caution>The live state did not load: nothing can be ticked, but every text can be copied.</Caution> : null}
      {current && here && !here.ready ? (
        <Caution>The Calendar did not load, so nothing can be ticked{here.error ? ` (${here.error})` : ""}.</Caution>
      ) : null}
    </header>
  );
}

/**
 * The six steps in a strip: each says how much of it is done, the one that waits on him is lit (the
 * panel's one glow), and the one on screen is filled. Three by two on a phone, one row from the tablet up.
 */
function Strip({ steps, shown, onPick }: { steps: PathStep[]; shown: Moment | null; onPick: (moment: Moment) => void }) {
  return (
    <nav aria-label="The release's steps">
      <ol className="grid grid-cols-3 gap-2 md:grid-cols-6">
        {steps.map((s) => {
          const total = s.pieces.length;
          const done = total - s.open;
          const on = s.moment === shown;
          const lit = s.state === "current" && s.waitsOnYou;
          const finished = s.state === "done";
          return (
            <li key={s.moment} className="min-w-0">
              <button
                type="button"
                onClick={() => onPick(s.moment)}
                aria-current={on ? "step" : undefined}
                aria-label={`Step ${s.n}, ${STEP_NAME[s.moment]}: ${finished ? "done" : `${done} of ${total} done${lit ? ", waits on you" : ""}`}`}
                className="flex min-h-[60px] w-full flex-col justify-between gap-2 rounded-[var(--adm-radius)] border px-3 pb-2.5 pt-2 text-start transition-colors"
                style={{
                  borderColor: on ? "var(--adm-ink)" : "var(--adm-line)",
                  background: on ? "var(--adm-panel-2)" : "var(--adm-panel)",
                  ...(lit ? LIT : null),
                }}
              >
                <span className="block truncate font-sans text-[13.5px] font-semibold" style={on || lit || finished ? ink : ink2}>
                  {STEP_NAME[s.moment]}
                </span>
                <span className="flex items-center gap-2">
                  <span aria-hidden className="block h-[3px] min-w-0 flex-1 overflow-hidden rounded-full" style={{ background: "var(--adm-line-strong)" }}>
                    <span className="block h-full rounded-full" style={{ width: `${total ? Math.round((done / total) * 100) : 0}%`, background: "var(--adm-ink)" }} />
                  </span>
                  {finished ? (
                    <svg width="14" height="14" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={ink}>
                      <path d="M4.5 10.5l3.5 3.5 7.5-8" />
                    </svg>
                  ) : (
                    <span aria-hidden className="font-sans tabular-nums text-[11.5px] leading-none" style={ink3}>
                      {done}/{total}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/**
 * The step on screen: one heading, one quiet line, and its pieces as a checklist. The strip above already
 * says which step this is and how much of it is done, and the rows name its pieces, so the head says
 * neither again (his word, 2026-12-08: "optimize the drop kit also and make it minimal").
 */
function StepView({ ctx, step: s, notes, said }: { ctx: Ctx; step: PathStep; notes: PatchNotes; said: string | null }) {
  return (
    <section className="adm-panel-enter space-y-4" aria-labelledby={`release-step-${s.moment}`}>
      <div>
        <h3 id={`release-step-${s.moment}`} className="font-sans text-[18px] font-semibold leading-snug tracking-[-0.01em]" style={ink}>
          {MOMENT_LABEL[s.moment].name}
        </h3>
        <DayLine ctx={ctx} moment={s.moment} meta={s.meta} />
      </div>
      <Refusal said={said} anyway={ctx.anyway} busy={ctx.busy !== null} />
      <ul className="rounded-[var(--adm-radius)] border" style={BOX_STYLE}>
        {s.pieces.map((p) => (
          <Task
            key={p.id}
            ctx={ctx}
            piece={p}
            notes={notes}
            startOpen={
              (p.channel === "note" && (ctx.focus === "note" || (ctx.current && Boolean(s.meta)))) ||
              (p.channel === "email" && ctx.focus === "email") ||
              (p.channel === "push" && ctx.focus === "push")
            }
          />
        ))}
      </ul>
    </section>
  );
}

/**
 * The tick at the start of a row: a box, ticked once the piece is sent or done; dashed while it waits;
 * a bar across it once he skips it, so a piece that never went out never looks sent.
 */
function Tick({ state, label, busy, onToggle }: { state: "done" | "skipped" | "waits" | "todo"; label: string; busy: boolean; onToggle?: () => void }) {
  const box = (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <rect
        x="1.75"
        y="1.75"
        width="16.5"
        height="16.5"
        rx="4.5"
        fill={state === "done" ? "var(--adm-ink)" : "none"}
        stroke={state === "done" ? "var(--adm-ink)" : state === "waits" || state === "skipped" ? "var(--adm-ink-3)" : "var(--adm-ink-2)"}
        strokeWidth="1.5"
        strokeDasharray={state === "waits" ? "3 2.4" : undefined}
      />
      {state === "done" ? <path d="m6 10.3 2.7 2.7 5.4-5.9" stroke="var(--adm-on-accent)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /> : null}
      {state === "skipped" ? <path d="M6.5 10h7" stroke="var(--adm-ink-2)" strokeWidth="1.9" strokeLinecap="round" /> : null}
    </svg>
  );
  if (!onToggle) {
    return (
      <span aria-hidden className="grid size-11 shrink-0 place-items-center">
        {box}
      </span>
    );
  }
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={state === "done" || state === "skipped"}
      aria-label={label}
      aria-busy={busy || undefined}
      disabled={busy}
      onClick={onToggle}
      className="grid size-11 shrink-0 place-items-center rounded-[var(--adm-radius-sm)] transition-opacity disabled:opacity-50"
    >
      {box}
    </button>
  );
}

/**
 * The letter in his own mail app, its subject and words already in: he adds who it is for and sends.
 * It sends nothing by itself, and it goes from his own address, as the letter always has.
 */
function openInMail(subject: string | undefined, words: string) {
  const body = words.replace(/\r?\n/g, "\r\n");
  window.location.href = `mailto:?subject=${encodeURIComponent(subject ?? "")}&body=${encodeURIComponent(body)}`;
}

/** One piece: a tick, its name and where it stands; a tap opens its words, what it waits on and its tool. */
function Task({ ctx, piece, notes, startOpen }: { ctx: Ctx; piece: Piece; notes: PatchNotes; startOpen: boolean }) {
  const { drop, here, canSave, busy, current } = ctx;
  const [open, setOpen] = useState(startOpen);
  const channel = CHANNELS[piece.channel];
  const words = ctx.wordsOf(piece);
  // Google Play's notes are counted language by language: the longest is the one that has to fit.
  const size = measured(channel, words);
  const state = standing(drop, piece, here);
  const marked = Boolean(here?.plan.done[piece.id]);
  const done = state.tone === "emerald";
  const canMark = canSave && piece.channel !== "note" && !piece.waits && !piece.sent;
  // Skipped: it will not go out, and it says so. A tap on the tick takes it back.
  const skipped = Boolean(here?.plan.skipped?.[piece.id]) && !piece.sent && !marked;
  const canSkip = current && canSave && piece.channel !== "note" && !piece.sent && !done;
  const sends = (channel.paste && !channel.runs) || piece.channel === "cards" || piece.channel === "video";
  const pastes = channel.paste && Boolean(words);
  // The release email goes from its row in one tap, and the letter opens in his own mail with its words
  // in (his word, 2026-12-08: "Make the emails in the drop kit one tap send").
  const releaseEmail = piece.channel === "email" && current;
  const draft = useReleaseDraft(releaseEmail && !done);
  const letter = piece.channel === "letter" && current && Boolean(words);
  const over = Boolean(channel.limit && hasOwnWords(piece) && size.count > channel.limit);
  // Each thing once. The place is said under the name only when the name does not say it already: an
  // "Instagram caption" needs no "Instagram" under it, while an older release's "The announcement" keeps
  // its "Discord". A step says whose it is only when it is ours; the rest are his.
  const place = piece.channel === "step" ? null : CHANNEL_WORD[piece.channel];
  const named = place ? piece.title.toLowerCase().includes(place.replace(/^The /, "").toLowerCase()) : false;
  const whose = piece.channel === "step" ? (piece.who === "us" ? "Ours" : null) : named ? null : place;
  // What a piece waits on is where it stands, so it is said on its row, not again inside it.
  const stands = state.tone === "gold" && piece.waits ? `Waits on ${piece.waits}` : state.label;
  // A piece whose own tool opens under it (the note's review, the release email, the notification) is
  // sent from here, so it is not told where to go as well.
  const toolHere = current && (piece.channel === "note" || piece.channel === "email" || piece.channel === "push");
  const where = toolHere ? "" : (piece.where ?? channel.where);
  const detail = `release-piece-${piece.id}`;
  return (
    <li className="border-t first:border-t-0" style={line}>
      <div className="flex items-start gap-1 py-1 pe-2.5 ps-1">
        <Tick
          state={skipped ? "skipped" : done ? "done" : state.tone === "gold" ? "waits" : "todo"}
          label={skipped ? `${piece.title}: skipped` : `${piece.title}: ${sends ? "sent" : "done"}`}
          busy={busy === piece.id}
          onToggle={current && (canMark || marked || skipped) ? () => void ctx.change(piece.id, { action: "mark", piece: piece.id, done: !(marked || skipped) }) : undefined}
        />
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={detail} className="flex min-h-11 min-w-0 flex-1 items-start gap-2 py-2 text-start">
          <span className="min-w-0 flex-1">
            <span className="block font-sans text-[14px] font-medium leading-snug" style={done ? ink2 : ink}>
              {piece.title}
            </span>
            <span className="mt-0.5 block font-sans text-[12.5px]" style={ink3}>
              {whose ? `${whose} · ` : null}
              <span style={state.tone === "rose" ? { ...ink, fontWeight: 600 } : undefined}>{stands}</span>
              {over ? (
                <span style={{ ...ink, fontWeight: 600 }}>
                  {" "}
                  · Too long, {size.count} of {channel.limit}
                </span>
              ) : null}
            </span>
          </span>
          <span className="mt-0.5" style={ink3}>
            <Turn open={open} size={16} />
          </span>
        </button>
        {releaseEmail && !done ? (
          <div className="shrink-0 py-1">
            <SendReleaseButton
              draft={draft}
              onSent={() => {
                if (canMark && !marked) void ctx.change(piece.id, { action: "mark", piece: piece.id, done: true });
              }}
            />
          </div>
        ) : letter && !done && !open ? (
          <div className="shrink-0 py-1">
            <ToolbarButton touch onClick={() => openInMail(piece.subject, words)}>
              Open in mail
            </ToolbarButton>
          </div>
        ) : pastes && !done && !open ? (
          <div className="shrink-0 py-1">
            <CopyButton ctx={ctx} id={`t-${piece.id}`} text={words} label="Copy" />
          </div>
        ) : null}
      </div>
      {open ? (
        <div id={detail} className="space-y-3 pb-4 pe-3.5 ps-12">
          {piece.channel === "sql" ? <Readouts drop={drop} /> : null}
          {!channel.paste && words ? (
            <p className={TEXT} style={ink2}>
              {words}
            </p>
          ) : null}
          {piece.note ? (
            <p className={TEXT} style={ink3}>
              {piece.note}
            </p>
          ) : null}
          {piece.channel === "note" && current ? <NoteReview notes={notes} versions={drop.covers} /> : null}
          {piece.channel === "push" && current ? (
            <PushComposer initial={{ title: piece.subject, body: piece.text }} />
          ) : pastes ? (
            <div className="overflow-hidden rounded-[var(--adm-radius-sm)] border" style={{ ...line, background: "var(--adm-panel-2)" }}>
              {piece.subject ? (
                <p className="border-b px-3 py-2 font-sans text-[13.5px] font-semibold" style={{ ...line, ...ink }}>
                  {piece.subject}
                </p>
              ) : null}
              <p
                // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a box that scrolls is scrolled from the keyboard, so it takes focus
                tabIndex={0}
                className={`max-h-[320px] overflow-y-auto overscroll-contain whitespace-pre-wrap break-words px-3 py-2.5 text-[13px] leading-[1.6] ${channel.runs ? "tabular-nums" : "font-sans"}`}
                style={ink2}
              >
                {words}
              </p>
            </div>
          ) : null}
          {releaseEmail ? (
            // Sent from the row above; read and changed on the Email page, its own place (his word, 2026-12-08).
            <>
              <ReleaseEmailFacts draft={draft} />
              <ToolbarButton
                touch
                onClick={() => {
                  window.location.hash = "tab=email";
                }}
              >
                Open in Email
              </ToolbarButton>
            </>
          ) : null}
          {pastes || piece.channel === "note" || where || canSkip ? (
            <div className="flex flex-wrap items-center gap-2">
              {pastes && piece.subject && !(piece.channel === "push" && current) ? <CopyButton ctx={ctx} id={`s-${piece.id}`} text={piece.subject} label="Copy title" /> : null}
              {pastes && !(piece.channel === "push" && current) ? (
                <CopyButton ctx={ctx} id={`t-${piece.id}`} text={words} label={channel.runs ? "Copy the SQL" : piece.subject ? "Copy text" : "Copy"} />
              ) : null}
              {letter ? (
                <ToolbarButton touch onClick={() => openInMail(piece.subject, words)}>
                  Open in mail
                </ToolbarButton>
              ) : null}
              {piece.channel === "note" ? (
                <ToolbarButton touch onClick={() => ctx.openRecord("notes")}>
                  Open the notes
                </ToolbarButton>
              ) : null}
              {canSkip ? (
                <ToolbarButton touch loading={busy === `skip-${piece.id}`} onClick={() => void ctx.change(`skip-${piece.id}`, { action: "mark", piece: piece.id, done: true, aside: true })}>
                  Skip
                </ToolbarButton>
              ) : null}
              {where ? (
                <span className="font-sans text-[12.5px] leading-[1.5]" style={ink3}>
                  {where}
                  {channel.languages ? ", in place of what the box holds, tags and all" : ""}
                  {channel.limit && hasOwnWords(piece) && !over
                    ? ` · ${size.count} of ${channel.limit} characters${size.languages > 1 ? `, the longest of ${size.languages} languages` : ""}`
                    : ""}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

/** What he read out of the week's SQL, in his words. */
function Readouts({ drop }: { drop: Drop }) {
  if (!drop.numbers?.length) {
    return (
      <p className={TEXT} style={ink3}>
        Not read yet: run it after the first week and send us the results.
      </p>
    );
  }
  return (
    <ul className="space-y-1">
      {drop.numbers.map((read) => (
        <li key={`${read.on}-${read.words}`} className={TEXT} style={ink2}>
          Read out {shortDay(read.on)}: &ldquo;{read.words}&rdquo;
        </li>
      ))}
    </ul>
  );
}

/**
 * A step's one quiet line: who changed its note, the day it is planned for (kept on the Calendar), and
 * when it falls due by the drop day, set apart by middle dots, each dot travelling with what follows it.
 * The day is words to tap, not a box on the page: the device's own date picker opens from them.
 */
function DayLine({ ctx, moment, meta }: { ctx: Ctx; moment: Moment; meta: string | null }) {
  const { drop, here, canSave, busy, current } = ctx;
  const key = `plan-${moment}`;
  const planned = current ? (here?.plan.moments[moment] ?? "") : "";
  const due = current && drop.day && isDay(drop.day) ? dueDays(drop.day).find((d) => d.moment === moment) : undefined;
  const parts: { key: string; node: ReactNode }[] = [];
  if (meta) parts.push({ key: "meta", node: <span style={ink2}>{meta}</span> });
  if (current && canSave) {
    parts.push({
      key: "day",
      node: (
        <span className="relative inline-flex min-h-11 items-center rounded-[var(--adm-radius-sm)] pointer-fine:min-h-8 has-[input:focus-visible]:outline has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2">
          <span aria-hidden className="underline decoration-1 underline-offset-4" style={planned ? ink2 : ink3}>
            {planned ? `Planned for ${shortDay(planned)}` : "Plan a day"}
          </span>
          <input
            type="date"
            aria-label={planned ? `Planned for ${shortDay(planned)}. Pick another day` : "Plan a day for this step"}
            className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
            value={planned}
            disabled={busy === key}
            onClick={(e) => {
              // A tap opens the phone's picker by itself; a mouse on the words needs asking.
              if (!window.matchMedia("(pointer: fine)").matches) return;
              try {
                e.currentTarget.showPicker();
              } catch {
                // A browser without showPicker still takes a typed day.
              }
            }}
            onChange={(e) => void ctx.change(key, { action: "plan", moment, dueOn: e.target.value || null })}
          />
        </span>
      ),
    });
    if (planned) {
      parts.push({
        key: "clear",
        node: (
          <button
            type="button"
            disabled={busy === key}
            onClick={() => void ctx.change(key, { action: "plan", moment, dueOn: null })}
            className="inline-flex min-h-11 items-center underline decoration-1 underline-offset-4 disabled:opacity-50 pointer-fine:min-h-8"
          >
            Clear
          </button>
        ),
      });
    }
  } else if (planned) {
    parts.push({ key: "day", node: <span>Planned for {shortDay(planned)}</span> });
  }
  if (due) parts.push({ key: "due", node: <span>{`${due.word} ${shortDay(due.on)} by the drop day`}</span> });
  if (!parts.length) return null;
  return (
    <div className="mt-1 flex flex-wrap items-center gap-x-1.5 font-sans text-[13px]" style={ink3}>
      {parts.map((p, i) => (
        <span key={p.key} className="inline-flex min-h-6 items-center gap-1.5">
          {i ? <span aria-hidden>·</span> : null}
          {p.node}
        </span>
      ))}
    </div>
  );
}

/**
 * The two stores, said once: the build each carries, its walk on a phone, whether it is serving it,
 * and what installed apps are told (admin item A3, lib/admin/updatePrompts.ts), read from this server
 * now. The whole sentence, with what to change on Render, opens under the line; it stands open when
 * the number is behind or ahead of the store.
 */
function Stores({ ctx }: { ctx: Ctx }) {
  const { drop, here, canSave, busy, current } = ctx;
  const { data, error } = useAdminFetch<AppReleasePayload>("/api/admin/app-release");
  return (
    <section className="rounded-[var(--adm-radius)] border" style={BOX_STYLE} aria-labelledby="release-stores">
      <h3 id="release-stores" className="px-3.5 pb-1 pt-3 font-sans text-[13.5px] font-semibold" style={ink}>
        Stores
      </h3>
      <ul>
        {STORES.map((store) => {
          const build = drop.builds[store];
          const day = build.served ?? here?.plan.stores[store];
          const walk = drop.phone?.[store];
          const p = data ? promptLine(store, data[store].told, data[store].from, data.versionName, build ?? null, current) : null;
          const wrong = p?.verdict === "behind" || p?.verdict === "ahead";
          const canMark = current && canSave && !build.served;
          return (
            <li key={store} className="space-y-1 border-t px-3.5 py-2.5 first:border-t-0" style={line}>
              <div className="flex min-h-11 items-center gap-2">
                <span className="min-w-0 flex-1">
                  <span className="block font-sans text-[13.5px] font-semibold" style={ink}>
                    {STORE_WORD[store]}
                  </span>
                  <span className="block font-sans text-[12.5px]" style={ink3}>
                    <span className="whitespace-nowrap">{build.build ? `${day ? "Build" : "New build"} ${build.build}` : "No build yet"}</span>
                    {/* A walk is asked before a build goes to its store; once the store serves it, a missing walk is history. */}
                    {walk || !day ? (
                      <>
                        {" "}
                        ·{" "}
                        <span className="whitespace-nowrap">{walk ? `Phone walk ${shortDay(walk.on)}` : "No phone walk"}</span>
                      </>
                    ) : null}
                  </span>
                </span>
                {day ? (
                  <span className="font-sans text-[12.5px] font-semibold" style={ink}>
                    Live since {shortDay(day)}
                  </span>
                ) : canMark ? null : (
                  <span className="font-sans text-[12.5px]" style={ink3}>
                    Not live
                  </span>
                )}
                {canMark ? (
                  <ToolbarButton touch loading={busy === `served-${store}`} onClick={() => ctx.change(`served-${store}`, { action: "served", store, done: !day })}>
                    {day ? "Undo" : "It is live"}
                  </ToolbarButton>
                ) : null}
              </div>
              {p ? (
                <details open={wrong} className="group">
                  <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-sans text-[12.5px] pointer-fine:min-h-8 [&::-webkit-details-marker]:hidden" style={wrong ? { ...ink, fontWeight: 600 } : ink2}>
                    <StatusDot tone={wrong ? "bad" : p.verdict === "check" ? "wait" : "good"} />
                    <span className="flex-1">{promptSummary(p)}</span>
                    <ChevronDown size={14} className="shrink-0 transition-transform duration-150 group-open:rotate-180" />
                  </summary>
                  <p className={`${SMALL} pb-1 ps-5`} style={ink2}>
                    {p.line}
                  </p>
                </details>
              ) : (
                <p className="font-sans text-[12.5px]" style={ink3}>
                  {error ? `The update prompt was not read: ${error}` : "Reading the update prompt."}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Records, beside the steps: everything sent and kept, one tap each. */
function Records({ record, figures, onOpen }: { record: RecordId | null; figures: Record<RecordId, string>; onOpen: (id: RecordId) => void }) {
  const ids = Object.keys(RECORD_TITLE) as RecordId[];
  return (
    <section className="rounded-[var(--adm-radius)] border" style={BOX_STYLE} aria-labelledby="release-records">
      <h3 id="release-records" className="px-3.5 pb-1 pt-3 font-sans text-[13.5px] font-semibold" style={ink}>
        Records
      </h3>
      <ul>
        {ids.map((id) => (
          <li key={id} className="border-t first:border-t-0" style={line}>
            <button
              type="button"
              onClick={() => onOpen(id)}
              aria-pressed={record === id}
              className="flex min-h-11 w-full items-center gap-2 px-3.5 py-2 text-start font-sans text-[13px]"
              style={record === id ? { background: "var(--adm-panel-2)", color: "var(--adm-ink)", fontWeight: 600 } : ink2}
            >
              <span className="flex-1">{RECORD_TITLE[id]}</span>
              <span className="font-sans tabular-nums text-[12px]" style={ink3}>
                {figures[id]}
              </span>
              <span style={ink3}>
                <Chevron />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** One record, in place of the path. */
function RecordView({ ctx, id, notes, onNoteOpen }: { ctx: Ctx; id: RecordId; notes: PatchNotes; onNoteOpen: (open: boolean) => void }) {
  switch (id) {
    case "notes":
      return <NotesRecord notes={notes} onOpenChange={onNoteOpen} />;
    case "board":
      return notes.data ? (
        <BoardMessageCard
          rows={notes.data.board}
          fromFallback={notes.data.boardFromFallback}
          tableAbsent={notes.data.boardTableAbsent}
          busy={notes.busy}
          post={notes.post}
        />
      ) : (
        <p className={SMALL} style={ink3}>
          Reading the board.
        </p>
      );
    case "push":
      return <PushRecord />;
    case "next":
      return <ComingNext live={ctx.here} canSave={ctx.canSave} busy={ctx.busy} change={ctx.change} />;
    case "words":
      return <ReleaseWords ctx={ctx} />;
  }
}

/** What the release is, said once and used in every piece; its cards; what may not be said; its links. */
function ReleaseWords({ ctx }: { ctx: Ctx }) {
  const { drop } = ctx;
  const whole = ctx.here?.whole ?? "";
  const cards = DROP_CARDS[drop.release] ?? [];
  const captions = drop.pieces.filter((p) => p.channel === "instagram" || p.channel === "tiktok" || p.channel === "youtube");
  const h = "mb-1.5 font-sans text-[12.5px] font-semibold";
  return (
    <div className="space-y-5">
      {/* The release's name, said here once (it left the page's head with the text standard). */}
      <p className="max-w-[62ch] font-sans text-[15px] leading-[1.45]" style={ink2}>
        {drop.name}
      </p>
      <section>
        <p className={h} style={ink}>
          What the release is, each point tied to a line of a note
        </p>
        <ul>
          {drop.points.map((pt) => (
            <li key={pt.id} className="flex gap-3 border-t py-2.5 first:border-t-0 first:pt-0" style={line}>
              <Mark className="text-[15px] leading-6">{pt.emoji}</Mark>
              <div className="min-w-0">
                <p className="font-sans text-[13px] font-semibold" style={ink}>
                  {pt.name} {pt.needs === "apps" ? <Pill>In the apps only</Pill> : null}
                </p>
                <p className={SMALL} style={ink2}>
                  {pt.text}
                </p>
              </div>
            </li>
          ))}
        </ul>
        {drop.also.length ? (
          <ul className={`mt-2 list-disc space-y-0.5 ps-5 ${SMALL}`} style={ink2}>
            {drop.also.map((a) => (
              <li key={a.text}>{a.text}</li>
            ))}
          </ul>
        ) : null}
      </section>

      {cards.length ? (
        <section>
          <p className={h} style={ink}>
            The cards
          </p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {cards.map((card) => (
              <li key={card.file} className="space-y-1.5">
                {/* Already small (540 wide), so they are served as they are. */}
                <Image src={card.src} alt={`The ${card.label} card`} unoptimized className="h-auto w-full rounded-[var(--adm-radius-sm)] border" style={line} />
                <p className="font-sans text-[11.5px]" style={ink3}>
                  {card.label}
                </p>
              </li>
            ))}
          </ul>
          {captions.length ? (
            <ul className="mt-3">
              {captions.map((piece) => (
                <li key={piece.id} className="space-y-2 border-t py-3" style={line}>
                  <p className="font-sans text-[12.5px] font-semibold" style={ink}>
                    {piece.title}
                  </p>
                  <p className={`${SMALL} whitespace-pre-wrap`} style={ink2}>
                    {piece.text}
                  </p>
                  {piece.text ? <CopyButton ctx={ctx} id={`c-${piece.id}`} text={piece.text} label="Copy caption" /> : null}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      <section>
        <p className={h} style={ink}>
          What may not be said yet
        </p>
        <ul className={`space-y-1 ${SMALL}`} style={ink2}>
          {drop.never.map((n) => (
            <li key={n.word}>
              <span className="font-semibold" style={ink}>
                {n.word}
              </span>
              : {n.why}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <p className={h} style={ink}>
          Links, tags and figures
        </p>
        <ul className={`space-y-2 ${SMALL}`} style={ink2}>
          {(
            [
              ["What's New", drop.links.whatsNew],
              ["App Store", drop.links.appStore],
              ["Google Play", drop.links.play],
              ["Hashtags", drop.hashtags.join(" ")],
            ] as const
          ).map(([label, value]) => (
            <li key={label} className="flex flex-wrap items-center gap-2">
              <span className="min-w-[6rem] font-semibold" style={ink}>
                {label}
              </span>
              <span className="min-w-0 flex-1 break-all">{value}</span>
              <CopyButton ctx={ctx} id={`l-${label}`} text={value} label="Copy" />
            </li>
          ))}
          <li>
            <span className="font-semibold" style={ink}>
              Figures a caption may carry
            </span>
            : {drop.figures.map((f) => f.figure).join(", ")}
          </li>
        </ul>
      </section>

      {whole ? (
        <section>
          <div className="flex flex-wrap items-center gap-2">
            <p className={`${h} flex-1`} style={ink}>
              Everything in {drop.release}, in one note
            </p>
            <CopyButton ctx={ctx} id="whole" text={whole} label="Copy all of it" />
          </div>
          <details>
            <summary className="min-h-11 cursor-pointer font-sans text-[12px]" style={ink2}>
              Read it
            </summary>
            <p className="mt-2 whitespace-pre-wrap break-words font-sans text-[12.5px] leading-[1.6]" style={ink2}>
              {whole}
            </p>
          </details>
        </section>
      ) : null}
    </div>
  );
}

/** Updates still to come: a version, what it is for, and the day it is meant for. They show on the Calendar. */
function ComingNext({
  live,
  canSave,
  busy,
  change,
}: {
  live: Live | null;
  canSave: boolean;
  busy: string | null;
  change: (key: string, body: Record<string, unknown>) => Promise<void>;
}) {
  const [version, setVersion] = useState("");
  const [title, setTitle] = useState("");
  const [dueOn, setDueOn] = useState("");
  const valid = /^\d+\.\d+(\.\d+)?$/.test(version.trim()) && Boolean(dueOn);

  async function add() {
    await change("update-new", { action: "update", version: version.trim(), title: title.trim() || undefined, dueOn });
    setVersion("");
    setTitle("");
    setDueOn("");
  }

  return (
    <div className="space-y-3">
      <p className={SMALL} style={ink3}>
        Updates you are planning, each with its day on the Calendar.
      </p>
      {live?.plan.upcoming.length ? (
        <ul>
          {live.plan.upcoming.map((u) => (
            <li key={u.version} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t py-3 first:border-t-0 first:pt-0" style={line}>
              <div className="min-w-[12rem] flex-1">
                <p className="font-sans text-[13px] font-semibold" style={ink}>
                  {u.title}
                </p>
                <p className="font-sans text-[11.5px]" style={ink3}>
                  {u.version}, {shortDay(u.dueOn)}
                  {u.notes ? `. ${u.notes}` : ""}
                </p>
              </div>
              <Pill tone={u.done ? "emerald" : u.dueOn < live.today ? "rose" : "neutral"}>{u.done ? "Shipped" : u.dueOn < live.today ? "Past its day" : "Planned"}</Pill>
              {canSave ? (
                <>
                  <ToolbarButton
                    loading={busy === `update-${u.version}`}
                    onClick={() => change(`update-${u.version}`, { action: "update", version: u.version, title: u.title, notes: u.notes ?? undefined, dueOn: u.dueOn, done: !u.done })}
                  >
                    {u.done ? "Not shipped yet" : "Shipped"}
                  </ToolbarButton>
                  <ToolbarButton variant="danger" loading={busy === `remove-${u.version}`} onClick={() => change(`remove-${u.version}`, { action: "update", version: u.version, dueOn: null })}>
                    Remove
                  </ToolbarButton>
                </>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className={SMALL} style={ink3}>
          Nothing planned yet.
        </p>
      )}

      <div className="flex flex-wrap items-end gap-3 border-t pt-4" style={line}>
        <label className="flex flex-col gap-1 font-sans text-[11.5px]" style={ink3}>
          Version
          <input className={`${FIELD} w-24`} style={field} placeholder="1.9" value={version} onChange={(e) => setVersion(e.target.value)} />
        </label>
        <label className="flex min-w-[12rem] flex-1 flex-col gap-1 font-sans text-[11.5px]" style={ink3}>
          What it is for
          <input className={FIELD} style={field} placeholder="November saints, and their cards" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1 font-sans text-[11.5px]" style={ink3}>
          Day
          <input type="date" className={FIELD} style={field} value={dueOn} onChange={(e) => setDueOn(e.target.value)} />
        </label>
        {canSave && valid ? (
          <ToolbarButton variant="primary" loading={busy === "update-new"} onClick={add}>
            Plan it
          </ToolbarButton>
        ) : (
          <span className="pb-2 font-sans text-[11.5px]" style={ink3}>
            {canSave ? "A version like 1.9, and a day." : "Saving is off until the live state loads."}
          </span>
        )}
      </div>
    </div>
  );
}
