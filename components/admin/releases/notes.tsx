"use client";

// Patch notes: what /whats-new publishes, edited here without a deploy, plus
// the review queue for edits the agent proposes.
//
// Since his pick A for Releases on r3-17 (2026-10-30) these are parts of the
// one path (components/admin/tabs/DropTab.tsx), not a tab of their own:
//   - NoteReview is step 1's tool: each proposed change reads like a tracked
//     change, which fields moved, before beside after with the moved words
//     marked, and Suggest, Deny and Accept on it. The step that waits on him.
//   - NotesRecord is "Release notes" under Records: every row of
//     patch_notes, drafts included, falling back to the committed file with
//     an "Adopt all" when the table is empty, and the editor, one inline
//     card with a live preview and a Save that refuses an em dash before the
//     route has to.
//   - usePatchNotes is the one read both use, and the board's.
//
// A release may go by a name beside its number (lib/whatsNew/releaseName.ts).
// The editor has a field for it beside the version. It is shut on a patch,
// which goes by its release's name, and shut until the table has the column
// that holds it; either way every other field saves as it always did. A
// rewrite sent back to Claude is the exception to the second: it is kept in
// the queue, not the table, so its name can always be changed or cleared.

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type TextareaHTMLAttributes } from "react";
import { downloadCsv, toCsv } from "@/lib/admin/csv";
import { adminJson } from "@/lib/admin/fetchJson";
import { larpOn } from "@/lib/admin/larp";
import { changed, diffWords } from "@/lib/admin/textDiff";
import { ReleaseDetails } from "@/components/whats-new/ReleaseDetails";
import { isoToDisplayDate } from "@/lib/whatsNew/dates";
import { emDashField, type PatchNoteInput } from "@/lib/whatsNew/patchNoteShape";
import type { PatchNoteRow } from "@/lib/whatsNew/notes";
import {
  NAME_HAS_TEXT,
  NAME_ONE_LINE,
  RELEASE_NAME_MAX,
  cleanName,
  ownsName,
  proposedName,
  releaseName,
} from "@/lib/whatsNew/releaseName";
import { featureRelease } from "@/lib/whatsNew/version";
import { copyText } from "@/lib/ui/copyText";
import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import {
  UPDATE_CATEGORIES,
  categoryById,
  coverage,
  itemCategory,
  headOf,
  itemLine,
  itemText,
  normaliseItems,
  type LinePicture,
  type LineHead,
  type NoteItem,
  type UpdateCategoryId,
} from "@/lib/whatsNew/updateHierarchy";
import type { PatchNotesPayload, RevisionRow } from "@/app/api/admin/patch-notes/route";
import { Chevron } from "../daily/parts";
import { LARP_FILE_NOTE, Modal, Select, SubTabs, ToolbarButton } from "../primitives";
import { BOX_STYLE, GLOW, LIT, ink, ink2, ink3, line } from "../tools/look";

/**
 * One line as the editor holds it: always an object, so a category can be set
 * or cleared without the line changing type under the textarea. "" means the
 * line is not filed under a category, which is how every note before 1.4 reads.
 */
type EditorItem = Partial<LineHead> & { text: string; category: UpdateCategoryId | ""; before?: LinePicture; after?: LinePicture };

type Draft = Omit<PatchNoteInput, "items"> & { id?: string; items: EditorItem[] };

const BLANK_ITEM: EditorItem = { text: "", category: "" };

const EMPTY: Draft = { version: "", name: "", kind: "", date: "", title: "", blurb: "", items: [BLANK_ITEM] };

const ACTIONS = "/api/admin/patch-notes/actions";

function toEditorItems(items: readonly NoteItem[]): EditorItem[] {
  // A line's before and after ride through this editor untouched (2.0): his edits in place set them. So does a row's
  // address (2.1); its name is written over its line.
  const out = items.map((it): EditorItem => ({
    text: itemText(it),
    category: itemCategory(it) ?? "",
    ...headOf(it),
    ...(typeof it !== "string" && it.before && it.after ? { before: it.before, after: it.after } : {}),
  }));
  return out.length > 0 ? out : [BLANK_ITEM];
}

/** Editor lines back to stored items: trimmed, empties dropped, category kept. */
function toNoteItems(items: readonly EditorItem[]): NoteItem[] {
  const out: NoteItem[] = [];
  for (const it of items) {
    const text = it.text.trim();
    if (!text) continue;
    const head = headOf(it);
    out.push(
      it.category || head
        ? { ...(it.category ? { category: it.category } : {}), ...head, text, ...(it.before && it.after ? { before: it.before, after: it.after } : {}) }
        : text,
    );
  }
  return out;
}

/** A line as the review queue shows it, with its category in front. */
function itemLabel(it: NoteItem | undefined): string {
  if (it === undefined) return "";
  const cat = itemCategory(it);
  return cat ? `[${categoryById(cat).label}] ${itemLine(it)}` : itemLine(it);
}

function toDraft(n: PatchNoteRow): Draft {
  return {
    id: n.id,
    version: n.version,
    name: cleanName(n.name),
    kind: n.kind ?? "",
    date: n.date,
    title: n.title ?? "",
    blurb: n.blurb ?? "",
    items: toEditorItems(n.items),
  };
}

function toInput(a: Record<string, unknown> | null): PatchNoteInput | null {
  if (!a) return null;
  return {
    version: String(a.version ?? ""),
    // A proposal filed before names existed has no name key and reads as none
    // here. The review card and the accept route keep the note's own instead
    // (proposedName).
    name: cleanName(a.name),
    kind: String(a.kind ?? ""),
    date: String(a.date ?? ""),
    title: String(a.title ?? ""),
    blurb: String(a.blurb ?? ""),
    items: normaliseItems(a.items),
  };
}

function ago(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms) || ms < 0) return "";
  const m = Math.floor(ms / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  return `${d} d ago`;
}

/** The patch notes read, and its one way to write. Shared by step 1, the notes and the board. */
export function usePatchNotes() {
  const [data, setData] = useState<PatchNotesPayload | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const j = await adminJson<PatchNotesPayload>("/api/admin/patch-notes");
    if (j) setData(j);
  }, []);

  useEffect(() => {
    let alive = true;
    adminJson<PatchNotesPayload>("/api/admin/patch-notes").then((j) => {
      if (!alive) return;
      if (j) setData(j);
      else setFailed(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  /** One write. Returns the JSON on success, sets the error and returns null otherwise. */
  const post = useCallback(
    async (key: string, body: Record<string, unknown>) => {
      setBusy(key);
      setError(null);
      try {
        const r = await fetch(ACTIONS, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        const j = (await r.json().catch(() => ({}))) as { error?: string; detail?: unknown };
        if (!r.ok) {
          setError(j.error ?? `Request failed (${r.status})`);
          return null;
        }
        await reload();
        return j;
      } catch (e) {
        setError((e as Error).message);
        return null;
      } finally {
        setBusy(null);
      }
    },
    [reload],
  );

  return { data, failed, busy, error, post, reload };
}

export type PatchNotes = ReturnType<typeof usePatchNotes>;

function ErrorLine({ error }: { error: string | null }) {
  if (!error) return null;
  return (
    <p role="alert" className="font-sans text-[12.5px]" style={{ color: "var(--adm-critical)" }}>
      {error}
    </p>
  );
}

/**
 * Step 1's tool: Claude's proposals for the release's notes, oldest first,
 * each a tracked change with Suggest, Deny and Accept on it. A rewrite sent
 * back opens the editor as a sheet over the path.
 */
export function NoteReview({ notes, versions }: { notes: PatchNotes; versions: readonly string[] }) {
  const { data, busy, error, post } = notes;
  const [suggesting, setSuggesting] = useState<{ rev: RevisionRow; draft: Draft } | null>(null);
  const [denying, setDenying] = useState<RevisionRow | null>(null);
  // Accept all asks once, in words, before it writes (a note on What's new is read by every reader).
  const [askingAll, setAskingAll] = useState(false);
  const [allSaid, setAllSaid] = useState<string | null>(null);

  const notesByVersion = useMemo(() => {
    const m = new Map<string, PatchNoteRow>();
    for (const n of data?.notes ?? []) m.set(n.version, n);
    return m;
  }, [data]);

  if (!data) return null;
  // The release's own notes first; a proposal on another note is still shown,
  // after them, so nothing proposed is out of sight.
  const revisions = [...data.revisions].sort((a, b) => Number(!versions.includes(a.version)) - Number(!versions.includes(b.version)));
  // The notes the release's own file words differently from What's new (lib/whatsNew/branchWords.ts).
  const differ = data.branchWords ?? [];
  const pending = revisions.filter((r) => r.status === "pending");
  if (revisions.length === 0 && differ.length === 0) return null;

  async function acceptAll() {
    setAskingAll(false);
    setAllSaid(null);
    const j = (await post("accept-all", { action: "revision-accept-all" })) as { accepted?: number; refused?: { version: string; error: string }[] } | null;
    if (!j) return;
    const refused = j.refused ?? [];
    setAllSaid(
      `${j.accepted ?? 0} accepted.` +
        (refused.length ? ` Not accepted: ${refused.map((r) => `${r.version} (${r.error})`).join("; ")}.` : ""),
    );
  }

  async function sendBack(d: Draft, note?: string) {
    if (!suggesting || !note || !note.trim()) return;
    const items = toNoteItems(d.items);
    const ok = await post(`suggest:${suggesting.rev.id}`, {
      action: "revision-suggest",
      id: suggesting.rev.id,
      after: {
        version: d.version.trim(),
        name: ownsName(d.version) ? d.name.trim() : "",
        kind: d.kind.trim(),
        date: d.date,
        title: d.title.trim(),
        blurb: d.blurb.trim(),
        items,
      },
      note: note.trim(),
    });
    if (ok) setSuggesting(null);
  }

  return (
    <div className="space-y-3">
      <ErrorLine error={error} />
      {differ.length > 0 ? (
        <div className="flex flex-wrap items-center gap-3 rounded-[var(--adm-radius)] border px-4 py-3" style={{ borderColor: "var(--adm-line)", background: "var(--adm-panel)" }}>
          <p className="min-w-0 flex-1 font-sans text-[13px]" style={{ color: "var(--adm-ink-2)" }}>
            The release&apos;s own file words {differ.length === 1 ? "1 note" : `${differ.length} notes`} differently from What&apos;s new: {differ.map((d) => d.version).join(", ")}. Queue them to compare; nothing changes until you accept.
          </p>
          <ToolbarButton loading={busy === "branch"} onClick={() => void post("branch", { action: "branch-propose" })}>
            Put them in the queue
          </ToolbarButton>
        </div>
      ) : null}
      {pending.length > 1 ? (
        <div className="flex flex-wrap items-center gap-3">
          {askingAll ? (
            <>
              <p className="min-w-0 flex-1 font-sans text-[13px]" style={{ color: "var(--adm-ink)" }}>
                Accept all {pending.length}? They go to What&apos;s new at once.
              </p>
              <ToolbarButton variant="primary" loading={busy === "accept-all"} onClick={() => void acceptAll()}>
                Accept all {pending.length}
              </ToolbarButton>
              <ToolbarButton onClick={() => setAskingAll(false)}>Cancel</ToolbarButton>
            </>
          ) : (
            <ToolbarButton onClick={() => setAskingAll(true)}>Accept all {pending.length}</ToolbarButton>
          )}
        </div>
      ) : null}
      {allSaid ? (
        <p role="status" className="font-sans text-[12.5px]" style={{ color: "var(--adm-ink-2)" }}>
          {allSaid}
        </p>
      ) : null}
      {revisions.map((rev, i) => (
        <RevisionCard
          key={rev.id}
          rev={rev}
          live={notesByVersion.get(rev.version) ?? null}
          lit={i === 0}
          busy={busy}
          onAccept={() => {
            void post(`accept:${rev.id}`, { action: "revision-accept", id: rev.id });
          }}
          onDeny={() => setDenying(rev)}
          onSuggest={() => {
            const after = toInput(rev.after);
            if (!after) return;
            // A proposal filed before names existed says nothing about the
            // name, so the rewrite starts from the one the note has and
            // sending it back does not take that name off.
            const name = proposedName(rev.after, notesByVersion.get(rev.version));
            setSuggesting({ rev, draft: { ...after, name, items: toEditorItems(after.items) } });
          }}
        />
      ))}

      {suggesting ? (
        <Modal title="Suggest a rewrite" subtitle={suggesting.rev.summary} onClose={() => setSuggesting(null)} wide>
          <NoteEditor
            key={`suggest:${suggesting.rev.id}`}
            initial={suggesting.draft}
            mode="suggest"
            currentVersion={data.currentVersion}
            knownVersions={new Set(data.notes.map((n) => n.version))}
            notes={data.notes}
            nameReady={data.nameReady}
            busy={busy !== null && busy.startsWith("suggest:")}
            onSave={sendBack}
            onCancel={() => setSuggesting(null)}
          />
        </Modal>
      ) : null}

      {denying ? (
        <DenyModal
          rev={denying}
          busy={busy === `deny:${denying.id}`}
          onClose={() => setDenying(null)}
          onDeny={async (note) => {
            const ok = await post(`deny:${denying.id}`, {
              action: "revision-deny",
              id: denying.id,
              ...(note ? { note } : {}),
            });
            if (ok) setDenying(null);
          }}
        />
      ) : null}
    </div>
  );
}

/**
 * "Release notes" under Records, made calm (his word, 2026-12-06, with pictures of the table and the editor:
 * "its impractical for a human like me. It feels more like a design for an AI but its too much information
 * for me and the ui ux experience is overstimulating"). It was a seven-column table of 102 rows, three
 * outlined buttons on every row, and an editor of every field at once with a category box, three arrows and
 * a cross on each of 61 lines.
 *
 * Now a list of the notes in words, newest first and the latest eight shown: each row the version and its
 * name, its headline whole, its date, and "Draft" only where it is one. A tap opens the note in the list's
 * place, laid out as readers see it on What's new: its lines under their categories, the first five of
 * each, and a line's tools only on the line being written. What is done to a note (see it as readers do,
 * take it off What's new, delete it) waits at its foot, once.
 */
export function NotesRecord({ notes, onOpenChange }: { notes: PatchNotes; onOpenChange?: (open: boolean) => void }) {
  const { data, failed, busy, error, post } = notes;
  const [open, setOpen] = useState<Draft | null>(null);
  const [all, setAll] = useState(false);
  const [copied, setCopied] = useState(false);

  // The Releases page heads the list itself; an open note carries its own head and its way back.
  useEffect(() => {
    onOpenChange?.(open !== null);
  }, [open, onOpenChange]);
  useEffect(() => () => onOpenChange?.(false), [onOpenChange]);

  if (!data) {
    return (
      <p className="py-6 text-center font-sans text-[12.5px]" style={{ color: "var(--adm-ink-3)" }}>
        {failed ? "The notes did not load. Reloading asks again." : "Reading the notes."}
      </p>
    );
  }

  const canWrite = !data.tableAbsent && !data.fromFallback;

  function show(d: Draft | null) {
    setOpen(d);
    // A page switch: the note takes the list's place from its top, and Back returns to the list's.
    requestAnimationFrame(() => document.getElementById("release-notes")?.scrollIntoView({ block: "start" }));
  }

  async function saveDraft(d: Draft): Promise<boolean> {
    const items = toNoteItems(d.items);
    const input: PatchNoteInput = {
      version: d.version.trim(),
      // A patch has no name of its own to send: it goes by its release's.
      name: ownsName(d.version) ? d.name.trim() : "",
      kind: d.kind.trim(),
      date: d.date,
      // Kept as it is: the short title is for a chip no reader is shown yet, so the editor no longer asks for it.
      title: d.title.trim(),
      blurb: d.blurb.trim(),
      items,
    };
    const ok = await post(d.id ? `save:${d.id}` : "save:new", {
      action: "note-upsert",
      ...(d.id ? { id: d.id } : {}),
      ...input,
    });
    // A new note joins the list as a draft; an edited one stays open, saved.
    if (ok && !d.id) show(null);
    return Boolean(ok);
  }

  if (open) {
    const row = open.id ? (data.notes.find((n) => n.id === open.id) ?? null) : null;
    return (
      <div id="release-notes" key={open.id ?? "new"} className="adm-panel-enter scroll-mt-20">
        <NotePage
          draft={open}
          row={row}
          data={data}
          busy={busy}
          error={error}
          post={post}
          onSave={saveDraft}
          onBack={() => show(null)}
        />
      </div>
    );
  }

  const rows = all ? data.notes : data.notes.slice(0, FIRST_NOTES);
  const older = data.notes.length - FIRST_NOTES;

  return (
    <div id="release-notes" key="list" className="adm-panel-enter scroll-mt-20 space-y-4">
      <ErrorLine error={error} />

      {data.tableAbsent ? (
        <p className="font-sans text-[13.5px] leading-[1.6]" style={ink2}>
          Read only until the notes are set up in the database.
        </p>
      ) : null}
      {data.fromFallback && !data.tableAbsent ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-sans text-[13.5px] leading-[1.6]" style={ink2}>
            What&apos;s new shows the {data.notes.length} notes kept with the app; take them over to edit here.
          </p>
          <ToolbarButton touch variant="primary" onClick={() => void post("adopt", { action: "adopt-all" })} loading={busy === "adopt"}>
            {busy === "adopt" ? "Taking them over" : "Take them over"}
          </ToolbarButton>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-sans text-[13.5px] leading-[1.6]" style={ink2}>
          What readers see on What&apos;s new, newest first.
        </p>
        {canWrite ? (
          <ToolbarButton touch onClick={() => show({ ...EMPTY, date: new Date().toISOString().slice(0, 10) })}>
            New note
          </ToolbarButton>
        ) : null}
      </div>

      <ul className="overflow-hidden rounded-[var(--adm-radius)] border" style={BOX_STYLE}>
        {rows.map((n) => (
          <NoteRow key={n.id} note={n} name={releaseName(n.version, data.notes)} onOpen={canWrite ? () => show(toDraft(n)) : undefined} />
        ))}
        {!all && older > 0 ? (
          <li className="border-t" style={line}>
            <button
              type="button"
              onClick={() => setAll(true)}
              className="flex min-h-12 w-full items-center justify-center px-4 font-sans text-[13px] font-medium"
              style={ink2}
            >
              Show {older} older notes
            </button>
          </li>
        ) : null}
      </ul>

      <p className="flex flex-wrap items-center gap-x-2 font-sans text-[12.5px]" style={ink3}>
        <button type="button" onClick={() => downloadNotes(data.notes)} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline pointer-fine:min-h-8">
          Download all as CSV
        </button>
        <span aria-hidden>·</span>
        <button
          type="button"
          onClick={() =>
            void copyText(notesMarkdown(data.notes)).then((ok) => {
              if (!ok) return;
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            })
          }
          className="inline-flex min-h-11 items-center underline-offset-4 hover:underline pointer-fine:min-h-8"
        >
          {copied ? "Copied" : "Copy all as Markdown"}
        </button>
      </p>
    </div>
  );
}

/** How many notes the list shows before "Show older notes": about two months of releases. */
const FIRST_NOTES = 8;

/** "Dec 4, 2026": the list's short date. */
function shortDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

/** One note in the list: what it is in words, and the whole row opens it. */
function NoteRow({ note: n, name, onOpen }: { note: PatchNoteRow; name: string; onOpen?: () => void }) {
  const inner = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block font-sans text-[14.5px] font-semibold tabular-nums" style={ink}>
          {n.version}
          {name ? (
            <span className="font-normal" style={ink2}>
              {" "}
              {name}
            </span>
          ) : null}
        </span>
        {n.kind ? (
          <span className="mt-0.5 block font-sans text-[13px] leading-[1.5]" style={ink2}>
            {n.kind}
          </span>
        ) : null}
      </span>
      <span className="flex shrink-0 flex-col items-end gap-0.5 pt-0.5 text-end">
        <span className="font-sans text-[12.5px] tabular-nums" style={ink3}>
          {shortDate(n.date)}
        </span>
        {n.status !== "published" ? (
          <span className="font-sans text-[12.5px] font-semibold" style={ink}>
            Draft
          </span>
        ) : null}
      </span>
      {onOpen ? (
        <span className="self-center" style={ink3}>
          <Chevron size={14} />
        </span>
      ) : null}
    </>
  );
  return (
    <li className="border-t first:border-t-0" style={line}>
      {onOpen ? (
        <button type="button" onClick={onOpen} className="flex transition-colors hover:bg-[var(--adm-nav-on)] min-h-14 w-full items-start gap-3 px-4 py-3 text-start">
          {inner}
        </button>
      ) : (
        <div className="flex items-start gap-3 px-4 py-3">{inner}</div>
      )}
    </li>
  );
}

/** One note open: its head, the note as readers see it to write in, and at its foot what is done to it. */
function NotePage({
  draft,
  row,
  data,
  busy,
  error,
  post,
  onSave,
  onBack,
}: {
  draft: Draft;
  row: PatchNoteRow | null;
  data: PatchNotesPayload;
  busy: string | null;
  error: string | null;
  post: PatchNotes["post"];
  onSave: (d: Draft) => Promise<boolean>;
  onBack: () => void;
}) {
  const [current, setCurrent] = useState<{ d: Draft; dirty: boolean }>({ d: draft, dirty: false });
  const [previewing, setPreviewing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const onChange = useCallback((d: Draft, dirty: boolean) => setCurrent({ d, dirty }), []);
  const name = row ? releaseName(row.version, data.notes) : "";
  const published = row?.status === "published";
  // What is done to the note acts on it as saved: with changes open, they are saved or let go first.
  const held = current.dirty ? "Save or discard your changes first" : undefined;

  return (
    <section aria-labelledby="release-note-title">
      <button type="button" onClick={onBack} className="mb-1 inline-flex min-h-11 items-center gap-1 font-sans text-[13px]" style={ink2}>
        <ChevronLeft size={16} /> Release notes
      </button>
      <h3 id="release-note-title" className="font-sans text-[22px] font-semibold leading-tight tracking-[-0.015em]" style={ink}>
        {row ? (
          <>
            {row.version}
            {name ? <span className="font-normal" style={ink2}>{` ${name}`}</span> : null}
          </>
        ) : (
          "New note"
        )}
      </h3>
      <p className="mt-1 font-sans text-[13px]" style={ink3}>
        {row
          ? `${isoToDisplayDate(row.date)} · ${published ? "On What's new" : "A draft, not on What's new"}`
          : "Saved as a draft. Nothing reaches readers until it is published."}
      </p>
      {row && !published ? (
        <div className="mt-3">
          <ToolbarButton
            touch
            variant="primary"
            disabled={Boolean(held)}
            title={held}
            loading={busy === `status:${row.id}`}
            onClick={() => void post(`status:${row.id}`, { action: "note-publish", id: row.id })}
          >
            Publish on What&apos;s new
          </ToolbarButton>
        </div>
      ) : null}

      <div className="mt-6">
        <ErrorLine error={error} />
        <NoteEditor
          initial={draft}
          mode={row ? "edit" : "new"}
          currentVersion={data.currentVersion}
          knownVersions={new Set(data.notes.map((n) => n.version))}
          notes={data.notes}
          nameReady={data.nameReady}
          busy={busy !== null && busy.startsWith("save:")}
          onSave={onSave}
          onCancel={onBack}
          onChange={onChange}
        />
      </div>

      {row ? (
        <ul className="mt-8 overflow-hidden rounded-[var(--adm-radius)] border" style={BOX_STYLE} aria-label="What is done to this note">
          <FootRow onClick={() => setPreviewing(true)}>See it as readers do</FootRow>
          {published ? (
            <FootRow
              held={held}
              busy={busy === `status:${row.id}`}
              onClick={() => void post(`status:${row.id}`, { action: "note-unpublish", id: row.id })}
              note="It stays here as a draft."
            >
              Take it off What&apos;s new
            </FootRow>
          ) : null}
          <FootRow held={held} onClick={() => setDeleting(true)} note="It comes off What's new at once.">
            Delete this note
          </FootRow>
        </ul>
      ) : null}

      {previewing ? (
        <Modal title="As readers see it" subtitle="On What's new" onClose={() => setPreviewing(false)} wide>
          <div className="bg-night rounded-[var(--adm-radius)] p-4">
            <ReleaseDetails
              entry={{
                version: current.d.version || "0.0",
                name: ownsName(current.d.version) ? current.d.name : releaseName(current.d.version, data.notes),
                kind: current.d.kind,
                date: isoToDisplayDate(current.d.date),
                blurb: current.d.blurb,
                items: toNoteItems(current.d.items),
              }}
            />
          </div>
        </Modal>
      ) : null}

      {deleting && row ? (
        <Modal title={`Delete ${row.version}?`} subtitle="It comes off What's new at once. The full note is kept in the record." onClose={() => setDeleting(false)}>
          <div className="flex justify-end gap-2">
            <ToolbarButton touch onClick={() => setDeleting(false)}>
              Keep it
            </ToolbarButton>
            <ToolbarButton
              touch
              variant="danger"
              loading={busy === `delete:${row.id}`}
              onClick={async () => {
                const ok = await post(`delete:${row.id}`, { action: "note-delete", id: row.id });
                if (ok) onBack();
              }}
            >
              Delete
            </ToolbarButton>
          </div>
        </Modal>
      ) : null}
    </section>
  );
}

/** A row at a note's foot: one thing done to it, quiet, the whole row a button. */
function FootRow({
  children,
  note,
  held,
  busy,
  onClick,
}: {
  children: ReactNode;
  note?: string;
  held?: string;
  busy?: boolean;
  onClick: () => void;
}) {
  return (
    <li className="border-t first:border-t-0" style={line}>
      <button
        type="button"
        onClick={onClick}
        disabled={Boolean(held) || busy}
        title={held}
        className="flex transition-colors hover:bg-[var(--adm-nav-on)] min-h-12 w-full items-center gap-3 px-4 py-2.5 text-start disabled:opacity-50"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-sans text-[13.5px] font-medium" style={ink}>
            {busy ? "Working" : children}
          </span>
          {note ? (
            <span className="block font-sans text-[12px]" style={ink3}>
              {held ?? note}
            </span>
          ) : null}
        </span>
        <span style={ink3}>
          <Chevron size={14} />
        </span>
      </button>
    </li>
  );
}

/** Every note as a spreadsheet, marked when larp mode has invented its figures (the table's own rule). */
function downloadNotes(notes: readonly PatchNoteRow[]) {
  const headers = ["Version", "Headline", "Date", "Status", "Lines", "Updated"];
  const data: (string | number)[][] = notes.map((n) => [n.version, n.kind, n.date, n.status, n.items.length, n.updated_at]);
  if (larpOn()) {
    data.unshift([LARP_FILE_NOTE, "", "", "", "", ""]);
    downloadCsv("larp-invented-patch-notes.csv", toCsv(headers, data));
    return;
  }
  downloadCsv("patch-notes.csv", toCsv(headers, data));
}

/** Every note as a Markdown table, for pasting. */
function notesMarkdown(notes: readonly PatchNoteRow[]): string {
  const cell = (s: string | number) => String(s).replace(/\|/g, "\\|").replace(/\n/g, " ");
  const lines = [
    "| Version | Headline | Date | Status | Lines |",
    "| --- | --- | --- | --- | --- |",
    ...notes.map((n) => `| ${cell(n.version)} | ${cell(n.kind)} | ${cell(n.date)} | ${cell(n.status)} | ${n.items.length} |`),
  ];
  const plain = lines.join("\n");
  return larpOn() ? `**${LARP_FILE_NOTE}**\n\n${plain}` : plain;
}

// ── Review queue ──────────────────────────────────────────────────────────

/**
 * One proposed change, as the path's step 1 draws it (his pick A on r3-17):
 * which fields moved and how many there are, before beside after with the
 * moved words marked (struck out, and underlined), and Suggest, Deny and
 * Accept on its foot. On a phone it shows the after alone, with Show before.
 */
function RevisionCard({
  rev,
  live,
  lit,
  busy,
  onAccept,
  onDeny,
  onSuggest,
}: {
  rev: RevisionRow;
  live: PatchNoteRow | null;
  /** The first open proposal: the one thing on the page that waits on him. */
  lit: boolean;
  busy: string | null;
  onAccept: () => void;
  onDeny: () => void;
  onSuggest: () => void;
}) {
  const before = toInput(rev.before);
  const after = toInput(rev.after);
  const [showAll, setShowAll] = useState(false);
  const [showBefore, setShowBefore] = useState(false);
  if (!after) return null;

  // A proposal that says nothing about the name keeps the note's own when it
  // is accepted (proposedName, as the accept route reads it). The Name row
  // shows that: kept on both sides, not taken off.
  const keptName = rev.after && !("name" in rev.after) ? proposedName(rev.after, live) : null;

  // The diff is against the snapshot the proposal was made from. If the live
  // row has moved since, say so: accepting would overwrite the newer edit.
  const liveInput = live
    ? toInput({ version: live.version, name: live.name, kind: live.kind, date: live.date, title: live.title, blurb: live.blurb, items: live.items })
    : null;
  const stale = before && liveInput && JSON.stringify(before) !== JSON.stringify(liveInput);

  const who = rev.author === "claude" ? "Claude" : rev.author;
  const suggested = rev.status === "suggested";

  const rows: { label: string; before: string; after: string }[] = [
    { label: "Version", before: before?.version ?? "", after: after.version },
    { label: "Name", before: keptName ?? before?.name ?? "", after: keptName ?? after.name },
    { label: "Headline", before: before?.kind ?? "", after: after.kind },
    { label: "Date", before: before ? isoToDisplayDate(before.date) : "", after: isoToDisplayDate(after.date) },
    { label: "Title", before: before?.title ?? "", after: after.title },
    { label: "Blurb", before: before?.blurb ?? "", after: after.blurb },
    ...Array.from({ length: Math.max(before?.items.length ?? 0, after.items.length) }).map((_, i) => ({
      label: `Item ${i + 1}`,
      before: itemLabel(before?.items[i]),
      after: itemLabel(after.items[i]),
    })),
  ];
  const moved = rows.filter((r) => (before ? changed(r.before, r.after) : r.after.length > 0));
  const shown = showAll ? rows : moved;
  // "Blurb and item 3", "Headline, blurb and item 3": the fields that moved.
  const names = moved.map((r, i) => (i === 0 ? r.label : r.label.charAt(0).toLowerCase() + r.label.slice(1)));
  const heading =
    names.length === 0 ? "Nothing" : names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  const draft = live?.status !== "published";

  return (
    <article
      className="overflow-hidden rounded-[var(--adm-radius)] border"
      style={lit ? { ...LIT, background: "var(--adm-panel)" } : { borderColor: "var(--adm-line)", background: "var(--adm-panel)" }}
    >
      <header className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b px-3.5 py-2.5" style={{ borderColor: "var(--adm-line)" }}>
        <span className="font-sans text-[13px] font-semibold" style={{ color: "var(--adm-ink)" }}>
          {before ? heading : `A new note, ${after.version}`}
        </span>
        <span className="font-sans text-[12px]" style={{ color: "var(--adm-ink-3)" }}>
          {before ? `${moved.length} of ${rows.length} fields changed` : ""}
          {rev.parent_id ? " · answers an earlier suggestion" : ""}
        </span>
        <span className="ml-auto">
          <SubTabs<"changed" | "all">
            tabs={[
              ["changed", "Changed only"],
              ["all", "All fields"],
            ]}
            active={showAll ? "all" : "changed"}
            onChange={(v) => setShowAll(v === "all")}
          />
        </span>
      </header>

      <div className="space-y-1 px-3.5 pt-2.5">
        <p className="font-sans text-[12px]" style={{ color: "var(--adm-ink-3)" }}>
          {who}: {rev.summary}
        </p>
        {suggested && (
          <p className="font-sans text-[12.5px] leading-[1.55]" style={{ color: "var(--adm-ink-2)" }}>
            <span className="font-semibold" style={{ color: "var(--adm-ink)" }}>
              Waiting on Claude.
            </span>{" "}
            {rev.reviewed_by_email ?? "You"} sent this back {rev.reviewed_at ? ago(rev.reviewed_at) : ""}:{" "}
            <span className="italic">{rev.review_note}</span>
          </p>
        )}
        {stale && (
          <p className="font-sans text-[12px]" style={{ color: "var(--adm-warn)" }}>
            Edited since this was proposed; accepting replaces the note as it is now.
          </p>
        )}
      </div>

      <div className="mt-1">
        {shown.map((r) => (
          <FieldDiff key={r.label} label={r.label} before={r.before} after={r.after} isNew={!before} showBefore={showBefore} />
        ))}
      </div>

      {before ? (
        <div className="px-3.5 pb-1 md:hidden">
          <button
            type="button"
            onClick={() => setShowBefore((v) => !v)}
            className="min-h-11 font-sans text-[12px] underline underline-offset-[3px]"
            style={{ color: "var(--adm-ink-2)" }}
          >
            {showBefore ? "Hide before" : "Show before"}
          </button>
        </div>
      ) : null}

      <footer className="grid grid-cols-3 items-center gap-2 border-t px-3.5 py-2.5 md:flex md:flex-wrap" style={{ borderColor: "var(--adm-line)" }}>
        <ToolbarButton onClick={onSuggest} title="Rewrite it in the editor and send it back to Claude with a note">
          Suggest
        </ToolbarButton>
        <ToolbarButton variant="danger" onClick={onDeny} loading={busy === `deny:${rev.id}`}>
          Deny
        </ToolbarButton>
        <span className="hidden flex-1 text-right font-sans text-[12px] md:block" style={{ color: "var(--adm-ink-3)" }}>
          {draft ? `${after.version} stays a draft until you publish it` : "Accepting changes what readers see on What's New"}
        </span>
        <span className="grid rounded-[var(--adm-radius-sm)] md:inline-flex" style={lit ? { boxShadow: GLOW } : undefined}>
          <ToolbarButton
            variant="primary"
            onClick={onAccept}
            loading={busy === `accept:${rev.id}`}
            title={before ? "Write the After column into the note" : "Create the note as a draft"}
          >
            Accept
          </ToolbarButton>
        </span>
      </footer>
    </article>
  );
}

function FieldDiff({
  label,
  before,
  after,
  isNew,
  showBefore,
}: {
  label: string;
  before: string;
  after: string;
  isNew: boolean;
  /** On a phone the before column is hidden until asked for. */
  showBefore: boolean;
}) {
  const moved = isNew ? after.length > 0 : changed(before, after);
  const cell = "px-3.5 py-2 font-sans text-[12.5px] leading-[1.6] whitespace-pre-wrap break-words";
  const ops = moved ? diffWords(before, after) : [];
  const gone = before.length > 0 && after.length === 0;
  const del = { color: "var(--adm-ink-3)", textDecoration: "line-through", textDecorationThickness: "1px" } as React.CSSProperties;
  const add = {
    color: "var(--adm-ink)",
    textDecoration: "underline",
    textDecorationThickness: "1.5px",
    textUnderlineOffset: "3px",
    background: "var(--adm-hover)",
    borderRadius: 2,
  } as React.CSSProperties;

  return (
    <div className="grid grid-cols-1 border-t md:grid-cols-2" style={{ borderColor: "var(--adm-line)" }}>
      <div className={`${cell} ${showBefore ? "" : "hidden md:block"} md:border-r`} style={{ borderColor: "var(--adm-line)", color: "var(--adm-ink-2)" }} aria-label={`${label}, before`}>
        <span className="mb-0.5 block font-sans text-[11.5px]" style={{ color: "var(--adm-ink-3)" }}>
          {label}, before
        </span>
        {isNew ? (
          <span className="italic" style={{ color: "var(--adm-ink-3)" }}>nothing yet</span>
        ) : !moved ? (
          before || <span className="italic" style={{ color: "var(--adm-ink-3)" }}>empty</span>
        ) : (
          ops.map((o, i) => (o.kind === "add" ? null : <span key={i} style={o.kind === "del" ? del : undefined}>{o.text}</span>))
        )}
      </div>
      <div className={cell} style={{ color: "var(--adm-ink)" }} aria-label={`${label}, after`}>
        <span className="mb-0.5 block font-sans text-[11.5px]" style={{ color: "var(--adm-ink-3)" }}>
          {label}, after{gone ? ": removed" : ""}
        </span>
        {gone ? (
          <span className="italic" style={{ color: "var(--adm-ink-3)" }}>removed</span>
        ) : !moved ? (
          after || <span className="italic" style={{ color: "var(--adm-ink-3)" }}>empty</span>
        ) : (
          ops.map((o, i) => (o.kind === "del" ? null : <span key={i} style={o.kind === "add" ? add : undefined}>{o.text}</span>))
        )}
      </div>
    </div>
  );
}

function DenyModal({
  rev,
  busy,
  onClose,
  onDeny,
}: {
  rev: RevisionRow;
  busy: boolean;
  onClose: () => void;
  onDeny: (note: string) => void | Promise<void>;
}) {
  const [note, setNote] = useState("");
  return (
    <Modal title="Deny this change?" subtitle={rev.summary} onClose={onClose}>
      <label className="block">
        <span className="mb-1 block font-sans text-[11.5px]" style={{ color: "var(--adm-ink-3)" }}>
          Why, in a line. Optional; Claude reads it next session.
        </span>
        <textarea
          className="w-full rounded-[var(--adm-radius-sm)] border px-3 py-2 font-sans text-[12.5px] leading-[1.55]"
          style={{ background: "var(--adm-control)", borderColor: "var(--adm-line-strong)", color: "var(--adm-ink)" }}
          rows={3}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </label>
      <div className="mt-3 flex justify-end gap-2">
        <ToolbarButton onClick={onClose}>Cancel</ToolbarButton>
        <ToolbarButton variant="danger" loading={busy} onClick={() => onDeny(note.trim())}>
          Deny
        </ToolbarButton>
      </div>
    </Modal>
  );
}

// ── Editor ────────────────────────────────────────────────────────────────

/**
 * A note as readers see it, to write in (his word of 2026-12-06 on the old editor: "too much information").
 * Its version, name and date, its headline and summary in quiet fields; then its lines in the order What's
 * new shows them, the lines with no category first and then each category's, the first five of each and the
 * rest a tap away. A line is plain words until it is tapped; the line being written alone shows its tools
 * (move up, move down, its category, remove). Save and Discard come up from the foot once something changes.
 * The short title for the hero chip no reader is shown is kept as it is and no longer asked for.
 */
export function NoteEditor({
  initial,
  mode,
  currentVersion,
  knownVersions,
  notes,
  nameReady,
  busy,
  onSave,
  onCancel,
  onChange,
}: {
  initial: Draft;
  mode: "new" | "edit" | "suggest";
  currentVersion: string;
  knownVersions: Set<string>;
  /** Every note in the list, for the name a patch goes by. */
  notes: readonly PatchNoteRow[];
  /** False until the table has the column a name is saved in. */
  nameReady: boolean;
  busy: boolean;
  /** Resolves true once saved, so the editor can say so and start again from what was saved. */
  onSave: (d: Draft, note?: string) => void | boolean | Promise<void | boolean>;
  onCancel: () => void;
  /** The draft as it stands, and whether it differs from what was saved. */
  onChange?: (d: Draft, dirty: boolean) => void;
}) {
  const [d, setD] = useState<Draft>(initial);
  const [base, setBase] = useState(() => JSON.stringify(initial));
  // Only in suggest mode: the sentence that goes back to Claude with the rewrite.
  const [note, setNote] = useState("");
  const [active, setActive] = useState<number | null>(null);
  const [opened, setOpened] = useState<ReadonlySet<string>>(() => new Set());
  const [saved, setSaved] = useState(false);
  // The note's head says its version, name and day; in edit mode their fields wait behind one link, so each is said once.
  const [identityOpen, setIdentityOpen] = useState(mode !== "edit");
  const dirty = JSON.stringify(d) !== base;

  // The line being written keeps its tools in view, above the bar that saves (scroll-margin on the tools).
  useEffect(() => {
    if (active === null) return;
    const tools = document.querySelector<HTMLElement>(`[data-line-tools="${active}"]`);
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    tools?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
  }, [active]);

  useEffect(() => {
    onChange?.(d, dirty);
  }, [d, dirty, onChange]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((p) => ({ ...p, [k]: v }));
  const setItem = (i: number, patch: Partial<EditorItem>) =>
    setD((p) => ({ ...p, items: p.items.map((it, j) => (j === i ? { ...it, ...patch } : it)) }));
  // A line moves within its category, past the lines filed elsewhere, as What's new groups them.
  const neighbour = (i: number, dir: -1 | 1): number => {
    const group = d.items[i]?.category ?? "";
    for (let j = i + dir; j >= 0 && j < d.items.length; j += dir) if (d.items[j].category === group) return j;
    return -1;
  };
  const moveItem = (i: number, dir: -1 | 1) => {
    const j = neighbour(i, dir);
    if (j < 0) return;
    setD((p) => {
      const items = [...p.items];
      [items[i], items[j]] = [items[j], items[i]];
      return { ...p, items };
    });
    setActive(j);
  };
  const removeItem = (i: number) => {
    setD((p) => ({ ...p, items: p.items.length === 1 ? [BLANK_ITEM] : p.items.filter((_, j) => j !== i) }));
    setActive(null);
  };
  const addItem = () => {
    setD((p) => ({ ...p, items: [...p.items, BLANK_ITEM] }));
    setActive(d.items.length);
  };

  const cleanItems = toNoteItems(d.items);
  const dash = emDashField({ ...d, items: toNoteItems(d.items) });
  const filed = coverage(cleanItems);
  const versionOk = d.version.trim().length > 0;
  const dateOk = /^\d{4}-\d{2}-\d{2}$/.test(d.date);
  const noteOk = mode !== "suggest" || note.trim().length > 0;
  // The name belongs to the release. A patch (1.6.1) goes by its release's
  // (1.6), so its field is shut and shows that one; nothing is sent for it.
  const isPatch = versionOk && !ownsName(d.version);
  const shownName = isPatch ? releaseName(d.version, notes) : d.name;
  const nameOk = isPatch || d.name.trim().length <= RELEASE_NAME_MAX;
  // A pasted name can carry a tab or a mark nobody can see, and the route
  // refuses the whole note for it without saying which field. Say it here.
  const typedName = d.name.trim();
  const namePlain =
    isPatch || (NAME_ONE_LINE.test(typedName) && (typedName === "" || NAME_HAS_TEXT.test(typedName)));
  // A rewrite sent back to Claude is kept in the queue, which needs no name
  // column. So the field stays open in suggest mode even before the column is
  // there: it is how a proposal goes back without the name it carries.
  const nameWritable = nameReady || mode === "suggest";
  const canSave = !dash && versionOk && dateOk && nameOk && namePlain && noteOk && !busy;
  const aheadOfRelease =
    mode !== "suggest" &&
    d.version.trim() !== currentVersion &&
    !knownVersions.has(d.version.trim()) &&
    d.version.trim().length > 0;
  // The categories a release from 1.4 on leaves out, each with a reason in its checklist (docs/UPDATE-HIERARCHY.md).
  const missing = cleanItems.length > 0 ? UPDATE_CATEGORIES.filter((c) => filed[c.id] === 0) : [];

  // The lines as What's new sets them out: those with no category first, then each category in its order.
  const groups = useMemo(() => {
    const lead: number[] = [];
    const by = new Map<UpdateCategoryId, number[]>();
    d.items.forEach((it, i) => {
      if (!it.category) lead.push(i);
      else (by.get(it.category) ?? by.set(it.category, []).get(it.category)!).push(i);
    });
    return [
      ...(lead.length ? [{ id: "", label: "", lines: lead }] : []),
      ...UPDATE_CATEGORIES.filter((c) => by.has(c.id)).map((c) => ({ id: c.id as string, label: c.label, lines: by.get(c.id)! })),
    ];
  }, [d.items]);

  async function save() {
    if (!canSave) return;
    const ok = await onSave(d, mode === "suggest" ? note.trim() : undefined);
    if (ok === true) {
      setBase(JSON.stringify(d));
      setActive(null);
      setSaved(true);
      setTimeout(() => setSaved(false), 2400);
    }
  }

  const problems = [
    dash ? { tone: "critical", says: `The ${dash} carries an em dash. Release notes may not; use a comma, a colon or a full stop.` } : null,
    !versionOk ? { tone: "quiet", says: "A version is needed." } : null,
    !dateOk ? { tone: "quiet", says: "Pick a date." } : null,
    !nameOk ? { tone: "critical", says: `The name is longer than ${RELEASE_NAME_MAX} characters. Shorten it.` } : null,
    !namePlain
      ? { tone: "critical", says: "The name carries a character that is not plain text, such as a tab or an unseen direction mark. Type it again by hand." }
      : null,
    !nameReady && !isPatch && mode !== "suggest"
      ? { tone: "quiet", says: "A name cannot be saved yet: the notes table needs its name column first. Everything else saves as usual." }
      : null,
    !nameReady && !isPatch && mode === "suggest" && d.name.trim().length > 0
      ? { tone: "quiet", says: "The notes table has no name column yet, so a proposal with a name cannot be accepted. Clear the name to send it back without one." }
      : null,
    !noteOk ? { tone: "quiet", says: "Write the note to Claude first." } : null,
    aheadOfRelease
      ? {
          tone: "warn",
          says: `${d.version.trim()} is not the current release (${currentVersion}). Published, it shows on What's new, but the New mark comes back only with the release that ships it.`,
        }
      : null,
  ].filter((p): p is { tone: string; says: string } => p !== null);

  const showBar = dirty || mode !== "edit";

  return (
    <div className="space-y-7">
      {/* What it is: its version, its name and its day. */}
      {!identityOpen ? (
        <QuietButton onClick={() => setIdentityOpen(true)}>Change the version, name or date</QuietButton>
      ) : (
      <div className="grid grid-cols-[minmax(0,6.5rem)_minmax(0,1fr)] gap-x-5 gap-y-4 md:grid-cols-[6.5rem_minmax(0,1fr)_11rem]">
        <QuietField label="Version">
          <input className={`${UNDER} tabular-nums`} style={UNDER_STYLE} value={d.version} onChange={(e) => set("version", e.target.value)} />
        </QuietField>
        <QuietField label="Date" className="md:order-last">
          <input className={`${UNDER} tabular-nums`} style={UNDER_STYLE} type="date" value={d.date} onChange={(e) => set("date", e.target.value)} />
        </QuietField>
        <QuietField label={isPatch ? `Name (${featureRelease(d.version.trim())}'s)` : "Name"} className="col-span-2 md:col-span-1">
          <input
            className={`${UNDER} disabled:opacity-60`}
            style={UNDER_STYLE}
            value={shownName}
            maxLength={RELEASE_NAME_MAX}
            disabled={isPatch || !nameWritable}
            placeholder={isPatch ? undefined : "None"}
            onChange={(e) => set("name", e.target.value)}
          />
        </QuietField>
      </div>
      )}

      {/* What readers read first. */}
      <QuietField label="Headline">
        <Grow className={`${UNDER} text-[16px] font-medium leading-[1.45]`} style={UNDER_STYLE} value={d.kind} onChange={(e) => set("kind", e.target.value)} />
      </QuietField>
      <QuietField label="Summary">
        <Grow className={`${UNDER} text-[14.5px] leading-[1.65]`} style={UNDER_STYLE} value={d.blurb} onChange={(e) => set("blurb", e.target.value)} />
      </QuietField>

      {/* The lines, as What's new sets them out. */}
      <section aria-labelledby="note-lines">
        <div className="flex items-baseline justify-between gap-3">
          <h4 id="note-lines" className="font-sans text-[12.5px] font-semibold" style={ink2}>
            Lines <span className="font-normal tabular-nums" style={ink3}>{cleanItems.length}</span>
          </h4>
          <p className="font-sans text-[12px]" style={ink3}>
            Tap a line to change it.
          </p>
        </div>
        <div className="mt-2 space-y-5">
          {groups.map((g) => {
            const whole = opened.has(g.id) || g.lines.includes(active ?? -1) || g.lines.length <= SHOWN_LINES + 1;
            const shown = whole ? g.lines : g.lines.slice(0, SHOWN_LINES);
            return (
              <div key={g.id || "lead"}>
                {g.label ? (
                  <h5 className="mb-1 flex items-baseline gap-2 font-sans text-[13px] font-semibold" style={ink}>
                    {g.label}
                    <span className="font-normal tabular-nums" style={ink3}>
                      {g.lines.length}
                    </span>
                  </h5>
                ) : null}
                <ul>
                  {shown.map((i) => (
                    <li key={i}>
                      {d.items[i].title !== undefined ? (
                        <input
                          aria-label={`Name of line ${i + 1}`}
                          value={d.items[i].title}
                          onFocus={() => setActive(i)}
                          onChange={(e) => setItem(i, { title: e.target.value })}
                          className="-mx-2 block min-h-11 w-[calc(100%+1rem)] rounded-[var(--adm-radius-sm)] bg-transparent px-2 font-sans text-[16px] font-semibold outline-none lg:text-[14px]"
                          style={ink}
                        />
                      ) : null}
                      <Grow
                        aria-label={`Line ${i + 1}`}
                        value={d.items[i].text}
                        placeholder="Write the line"
                        onFocus={() => setActive(i)}
                        onChange={(e) => setItem(i, { text: e.target.value })}
                        className="-mx-2 block min-h-11 w-[calc(100%+1rem)] resize-none rounded-[var(--adm-radius-sm)] bg-transparent px-2 py-2.5 font-sans text-[14px] leading-[1.6] pointer-fine:min-h-0 pointer-fine:py-1.5 transition-colors hover:bg-[var(--adm-nav-on)] focus:bg-[var(--adm-control)] focus:outline-none"
                        style={{
                          color: "var(--adm-ink)",
                          boxShadow: active === i ? "inset 0 0 0 1px var(--adm-line-strong)" : undefined,
                        }}
                      />
                      {active === i ? (
                        <div
                          data-line-tools={i}
                          className={`mb-2 mt-1 flex flex-wrap items-center gap-1 ${mode === "suggest" ? "scroll-mb-24" : "scroll-mb-[calc(160px+env(safe-area-inset-bottom,0px))] lg:scroll-mb-24"}`}
                        >
                          <QuietButton onClick={() => moveItem(i, -1)} disabled={neighbour(i, -1) < 0}>
                            Move up
                          </QuietButton>
                          <QuietButton onClick={() => moveItem(i, 1)} disabled={neighbour(i, 1) < 0}>
                            Move down
                          </QuietButton>
                          <div className="w-52">
                            <Select
                              size="sm"
                              ariaLabel={`Category for line ${i + 1}`}
                              value={d.items[i].category}
                              onChange={(v) => setItem(i, { category: v as EditorItem["category"] })}
                              options={[
                                { value: "", label: "No category" },
                                ...UPDATE_CATEGORIES.map((c) => ({ value: c.id as string, label: c.label })),
                              ]}
                            />
                          </div>
                          <QuietButton onClick={() => removeItem(i)}>Remove</QuietButton>
                        </div>
                      ) : null}
                    </li>
                  ))}
                </ul>
                {!whole ? (
                  <button
                    type="button"
                    onClick={() => setOpened((s) => new Set(s).add(g.id))}
                    className="mt-0.5 inline-flex min-h-11 min-w-11 items-center font-sans text-[12.5px] font-medium underline-offset-4 hover:underline pointer-fine:min-h-8 pointer-fine:min-w-0"
                    style={ink2}
                  >
                    All {g.lines.length}
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
        <div className="mt-3">
          <QuietButton onClick={addItem}>Add a line</QuietButton>
        </div>
        {missing.length > 0 && missing.length < UPDATE_CATEGORIES.length ? (
          <p className="mt-3 font-sans text-[12.5px] leading-[1.6]" style={ink3}>
            Not in this note: {missing.map((c) => c.label).join(", ")}. The release&apos;s checklist gives a reason for each.
          </p>
        ) : null}
      </section>

      {mode === "suggest" ? (
        <QuietField label="Your note to Claude: what to do differently">
          <Grow
            className={`${UNDER} text-[14px] leading-[1.6]`}
            style={UNDER_STYLE}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Keep the first sentence, drop the numbers, and say who reported it."
          />
        </QuietField>
      ) : null}

      {problems.length > 0 ? (
        <ul className="space-y-1 font-sans text-[12.5px] leading-[1.55]">
          {problems.map((p) => (
            <li
              key={p.says}
              style={{ color: p.tone === "critical" ? "var(--adm-critical)" : p.tone === "warn" ? "var(--adm-warn)" : "var(--adm-ink-3)" }}
            >
              {p.says}
            </li>
          ))}
        </ul>
      ) : null}

      {/* Save comes up from the foot once there is something to save; then it says so, and goes. */}
      {showBar ? (
        <div
          className={`adm-panel-enter sticky z-10 ${mode === "suggest" ? "bottom-0" : "bottom-[calc(80px+env(safe-area-inset-bottom,0px))] lg:bottom-4"}`}
        >
          <div
            className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 rounded-[var(--adm-radius)] border px-4 py-2.5"
            style={{ background: "var(--adm-sheet)", borderColor: "var(--adm-line-strong)", boxShadow: "var(--adm-shadow-pop)" }}
          >
            <p className="font-sans text-[13px]" style={ink2}>
              {mode === "suggest" ? "Goes back to Claude with your note" : mode === "new" ? "A new note, saved as a draft" : "Changes not saved yet"}
            </p>
            <div className="flex items-center gap-2">
              <ToolbarButton
                touch
                onClick={() => {
                  if (mode === "edit") {
                    setD(JSON.parse(base) as Draft);
                    setActive(null);
                  } else onCancel();
                }}
              >
                {mode === "edit" ? "Discard" : "Cancel"}
              </ToolbarButton>
              <ToolbarButton touch variant="primary" loading={busy} disabled={!canSave} title={canSave ? undefined : "Fix the lines above first"} onClick={() => void save()}>
                {mode === "suggest" ? "Send back to Claude" : "Save"}
              </ToolbarButton>
            </div>
          </div>
        </div>
      ) : saved ? (
        <p role="status" className="adm-panel-enter font-sans text-[13px] font-medium" style={ink}>
          Saved.
        </p>
      ) : null}
    </div>
  );
}

/** How many lines of a category show before "All n", as What's new shows them (components/whats-new/ReleaseDetails.tsx). */
const SHOWN_LINES = 5;

/** A field drawn as a line under its words: no box, a fine edge that darkens while it is written in. */
const UNDER =
  "block min-h-11 w-full resize-none border-b bg-transparent px-0 pb-1.5 pt-1 font-sans text-[15px] transition-colors focus:outline-none focus:border-[var(--adm-ink-2)] pointer-fine:min-h-10";
const UNDER_STYLE: React.CSSProperties = { borderColor: "var(--adm-line-strong)", color: "var(--adm-ink)" };

function QuietField({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="block font-sans text-[12px]" style={ink3}>
        {label}
      </span>
      {children}
    </label>
  );
}

function QuietButton({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="inline-flex min-h-11 items-center rounded-[var(--adm-radius-sm)] px-2.5 font-sans text-[12.5px] font-medium transition-colors hover:bg-[var(--adm-nav-on)] disabled:opacity-40 pointer-fine:min-h-8"
      style={ink2}
    >
      {children}
    </button>
  );
}

/** Before paint in the browser; nothing on the server, where a page is drawn once and never measured. */
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** A text box as tall as its words: by CSS where the browser can, by its scroll height where it cannot. */
function Grow(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const { className = "", ...rest } = props;
  useBeforePaint(() => {
    const el = ref.current;
    if (!el || (typeof CSS !== "undefined" && CSS.supports?.("field-sizing", "content"))) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [props.value]);
  return <textarea ref={ref} rows={1} {...rest} className={`field-sizing-content ${className}`} />;
}
