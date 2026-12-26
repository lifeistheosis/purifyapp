"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase/client";
import { UPDATE_CATEGORIES, headOf, type LineHead, type LinePicture, type NoteItem, type UpdateCategoryId } from "@/lib/whatsNew/updateHierarchy";

/**
 * His editing in place on /whats-new (2.0). His word, 2026-11-29: "if a
 * moderator is signed in ensure im able to easy click and edit anything on the
 * what-new page", and his calls: him alone, and a before and after on any line;
 * then, the same day, "able to edit this screen on whats new when signed into a
 * moderator account": every admin, the owner and each moderator.
 *
 * Each release card (ReleaseDetails, `editable`) holds one door. It asks once
 * a page whether the reader is an admin: no session, no question; anyone else
 * is answered 403 by /api/admin/whats-new and the door draws nothing. For an
 * admin, a
 * quiet Edit opens the release in place: its name, kind, date and summary, and
 * each line with its category and its before and after, uploaded to the
 * note's bucket as they are chosen. Save goes through the admin tab's own
 * route, note-upsert, so the two cannot disagree; the page then reads the
 * table again.
 */

type OwnerNote = {
  id: string;
  version: string;
  name: string;
  kind: string;
  date: string;
  title: string;
  blurb: string;
  items: NoteItem[];
};

let asked: Promise<OwnerNote[] | null> | null = null;

/** Whether the reader is him, asked once a page: his notes as the table holds them, or null. */
function hisNotes(): Promise<OwnerNote[] | null> {
  asked ??= (async () => {
    try {
      const { data } = await createClient().auth.getSession();
      if (!data.session) return null;
      const r = await fetch("/api/admin/whats-new", { cache: "no-store" });
      if (!r.ok) return null;
      const j = (await r.json()) as { editor?: boolean; notes?: OwnerNote[] };
      return j.editor && Array.isArray(j.notes) ? j.notes : null;
    } catch {
      return null;
    }
  })();
  return asked;
}

export function OwnerEditDoor({ version }: { version: string }) {
  const [note, setNote] = useState<OwnerNote | null>(null);
  const [editing, setEditing] = useState(false);
  const here = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let live = true;
    void hisNotes().then((notes) => {
      if (live) setNote(notes?.find((n) => n.version === version) ?? null);
    });
    return () => {
      live = false;
    };
  }, [version]);

  // The release's own words step aside while he edits them (ReleaseDetails, group-data-[editing]).
  useEffect(() => {
    const card = here.current?.closest("details");
    if (!card) return;
    if (editing) card.setAttribute("data-editing", "");
    else card.removeAttribute("data-editing");
  }, [editing]);

  if (!note) return null;
  return (
    <div ref={here} data-owner-edit="">
      {editing ? (
        <NoteForm
          note={note}
          onDone={(saved) => {
            if (saved) setNote(saved);
            setEditing(false);
          }}
        />
      ) : (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex min-h-11 items-center rounded-pill px-3 font-sans text-caption font-semibold text-paper/70 transition-colors hover:text-paper"
          >
            Edit
          </button>
        </div>
      )}
    </div>
  );
}

/** A line as the form holds it. */
type FormLine = Partial<LineHead> & { text: string; category: UpdateCategoryId | ""; before: LinePicture | null; after: LinePicture | null };

const FIELD =
  "mt-1 block min-h-11 w-full resize-none border-b border-paper/10 bg-transparent pb-2 font-sans text-[16px] leading-[24px] text-paper/90 field-sizing-content placeholder:text-paper/55 focus:border-paper/30 focus:outline-none";
const LABEL = "block font-sans text-caption font-semibold text-paper/70";
const QUIET_BUTTON =
  "inline-flex min-h-11 items-center rounded-pill px-3 font-sans text-caption font-semibold text-paper/70 transition-colors hover:text-paper disabled:opacity-50";

function toLines(items: readonly NoteItem[]): FormLine[] {
  return items.map((it) =>
    typeof it === "string"
      ? { text: it, category: "", before: null, after: null }
      : { ...headOf(it), text: it.text, category: it.category ?? "", before: it.before ?? null, after: it.after ?? null },
  );
}

/** The form's lines back to a note's: empties dropped, a picture pair kept only whole, on a filed line. */
export function toItems(lines: readonly FormLine[]): NoteItem[] {
  const out: NoteItem[] = [];
  for (const l of lines) {
    const text = l.text.trim();
    if (!text) continue;
    // A row's name and the page it opens stay its own (2.1).
    const head = headOf(l);
    if (!l.category) {
      out.push(head ? { ...head, text } : text);
      continue;
    }
    out.push({ category: l.category, ...head, text, ...(l.before && l.after ? { before: l.before, after: l.after } : {}) });
  }
  return out;
}

function NoteForm({ note, onDone }: { note: OwnerNote; onDone: (saved: OwnerNote | null) => void }) {
  const router = useRouter();
  const [name, setName] = useState(note.name);
  const [kind, setKind] = useState(note.kind);
  const [date, setDate] = useState(note.date);
  const [blurb, setBlurb] = useState(note.blurb);
  const [lines, setLines] = useState<FormLine[]>(() => toLines(note.items));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setLine = (i: number, patch: Partial<FormLine>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  async function save() {
    // A pair half chosen, or a picture with no words for a screen reader, is not saved as half a frame.
    const half = lines.findIndex((l) => l.text.trim() && (Boolean(l.before) !== Boolean(l.after) || (l.before && !l.before.alt.trim()) || (l.after && !l.after.alt.trim())));
    if (half >= 0) {
      setError(`Line ${half + 1}: choose both pictures, and say what each shows.`);
      return;
    }
    setBusy(true);
    setError(null);
    const items = toItems(lines);
    try {
      const r = await fetch("/api/admin/patch-notes/actions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "note-upsert", id: note.id, version: note.version, name: name.trim(), kind: kind.trim(), date, title: note.title, blurb: blurb.trim(), items }),
      });
      const j = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) {
        setError(j.error ?? `Not saved (${r.status}).`);
        return;
      }
      onDone({ ...note, name: name.trim(), kind: kind.trim(), date, blurb: blurb.trim(), items });
      router.refresh();
    } catch {
      setError("Not saved: the connection dropped. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      data-note-form=""
      className="mt-1 space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <div className="grid gap-5 sm:grid-cols-3">
        <label className={LABEL}>
          Name
          <input dir="auto" value={name} onChange={(e) => setName(e.target.value)} className={FIELD} />
        </label>
        <label className={LABEL}>
          Kind
          <input dir="auto" value={kind} onChange={(e) => setKind(e.target.value)} className={FIELD} />
        </label>
        <label className={LABEL}>
          Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={FIELD} />
        </label>
      </div>
      <label className={LABEL}>
        Summary
        <textarea dir="auto" value={blurb} onChange={(e) => setBlurb(e.target.value)} rows={3} className={FIELD} />
      </label>

      <ol className="space-y-6">
        {lines.map((l, i) => (
          <li key={i} className="space-y-2">
            <div className="flex flex-wrap items-end gap-3">
              <label className={`${LABEL} min-w-0 flex-1`}>
                Line {i + 1}
                <textarea dir="auto" value={l.text} onChange={(e) => setLine(i, { text: e.target.value })} rows={2} className={FIELD} />
              </label>
              <label className={LABEL}>
                Category
                <select
                  value={l.category}
                  onChange={(e) => setLine(i, { category: e.target.value as FormLine["category"] })}
                  className={`${FIELD} pe-6`}
                >
                  <option value="">No category</option>
                  {UPDATE_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <LinePictures line={l} onChange={(patch) => setLine(i, patch)} />
            <button type="button" onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} className={QUIET_BUTTON}>
              Remove line
            </button>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => setLines((ls) => [...ls, { text: "", category: "", before: null, after: null }])} className={QUIET_BUTTON}>
        Add a line
      </button>

      {error ? (
        <p role="alert" className="font-sans text-detail text-paper">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-11 items-center rounded-pill bg-paper px-5 font-sans text-ui font-semibold text-night transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {busy ? "Saving" : "Save"}
        </button>
        <button type="button" onClick={() => onDone(null)} disabled={busy} className={QUIET_BUTTON}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/** A line's before and after: offered on a filed line, each picture sent to the bucket as it is chosen. */
function LinePictures({ line, onChange }: { line: FormLine; onChange: (patch: Partial<FormLine>) => void }) {
  const [open, setOpen] = useState(Boolean(line.before || line.after));
  const [sending, setSending] = useState<"before" | "after" | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!line.category) return null;
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className={QUIET_BUTTON}>
        Add before and after
      </button>
    );
  }

  async function send(which: "before" | "after", file: File) {
    setSending(which);
    setError(null);
    try {
      const body = new FormData();
      body.set("file", file);
      const r = await fetch("/api/admin/whats-new/picture", { method: "POST", body });
      const j = (await r.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!r.ok || !j.url) {
        setError(j.error ?? `Not sent (${r.status}).`);
        return;
      }
      const alt = line[which]?.alt || `${which === "before" ? "Before" : "After"}: ${line.text.trim().slice(0, 80)}`;
      onChange({ [which]: { src: j.url, alt } } as Partial<FormLine>);
    } catch {
      setError("Not sent: the connection dropped. Try again.");
    } finally {
      setSending(null);
    }
  }

  return (
    <div data-line-pictures="" className="grid gap-4 sm:grid-cols-2">
      {(["before", "after"] as const).map((which) => {
        const pic = line[which];
        return (
          <div key={which} className="min-w-0">
            <span className={LABEL}>{which === "before" ? "Before" : "After"}</span>
            {pic ? (
              // eslint-disable-next-line @next/next/no-img-element -- his own upload, shown as he chose it
              <img src={pic.src} alt="" className="mt-2 max-h-40 w-auto rounded-lg ring-1 ring-inset ring-paper/12" />
            ) : null}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={sending !== null}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void send(which, f);
                e.target.value = "";
              }}
              className="mt-2 block min-h-11 w-full font-sans text-caption text-paper/70 file:me-3 file:min-h-11 file:rounded-pill file:border-0 file:bg-paper/10 file:px-4 file:font-semibold file:text-paper"
            />
            {pic ? (
              <label className={`${LABEL} mt-2`}>
                What it shows
                <input dir="auto" value={pic.alt} onChange={(e) => onChange({ [which]: { ...pic, alt: e.target.value } } as Partial<FormLine>)} className={FIELD} />
              </label>
            ) : null}
            {sending === which ? <p className="mt-1 font-sans text-caption text-paper/70">Sending</p> : null}
          </div>
        );
      })}
      {error ? (
        <p role="alert" className="font-sans text-caption text-paper sm:col-span-2">
          {error}
        </p>
      ) : null}
      <button type="button" onClick={() => onChange({ before: null, after: null })} className={QUIET_BUTTON}>
        Remove pictures
      </button>
    </div>
  );
}
