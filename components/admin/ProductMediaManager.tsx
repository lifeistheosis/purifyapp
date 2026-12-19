"use client";

import {
  DndContext,
  DragOverlay,
  MeasuringStrategy,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type Announcements,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { ChevronLeft } from "@/components/ui/icons/ChevronLeft";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Play } from "@/components/ui/icons/Play";
import { Plus } from "@/components/ui/icons/Plus";
import { cutAndStore, cutterLine, type CutterStep } from "@/lib/shop/cutter";
import { isSupplierImageUrl } from "@/lib/shop/imageRights";
import { ourPhotoPath } from "@/lib/shop/ourPhoto";
import { PHOTO_TYPES, moveItem, photoFiles, photoKeys, photoLink } from "@/lib/shop/photoInput";

import { LABEL, LINE, QuietButton } from "./shop/editorParts";

export type ProductMediaRow = {
  media_url: string;
  alt_text: string;
  /** The style the photo shows ({"Style": "Silver"}), or none: every type (docs/plans/v2.1/shop-variants.md). */
  option_value?: Record<string, string> | null;
};

/** A product's choice, as the Types section keeps it. */
type StyleChoice = { name: string; values: string[] };

/** A style as the picker's value: the choice's name and the value, or "" for every type. */
const styleKey = (name: string, value: string) => JSON.stringify([name, value]);

type Cutter = (photoUrl: string, onStep?: (s: CutterStep) => void) => Promise<{ url: string } | { error: string }>;
type Note = { text: string; error?: boolean; undo?: () => void };

/**
 * The product editor's photos (his word, 2026-12-15, on the editor's long rows of addresses: "can you make this
 * design better. allow me to easily paste in photos or drag in photos (multiple if available) and a simple
 * reorganize image system and a easy photo as a cover ... no long unneccesary sections").
 *
 * One row of squares, each photo in the shop's own lit vitrine, as the import card draws them
 * (components/admin/shop/ImportMedia.tsx, his yes of 2026-12-12). The first is the cover the storefront shows
 * everywhere, and says so. Photos come in every way at once: Add (the picker, several at a time), pasted anywhere
 * while the editor is open (a photo, several, or a photo's link), or dropped anywhere on the page. They move by
 * dragging with a mouse, or by holding a finger on one on a phone (a quick swipe still scrolls). The picked photo
 * has its actions under the row: Make cover, Earlier and Later (the way to move one without dragging), Remove
 * background (or Undo cut-out), Remove (with Undo), its style where the product has types, and its alt text. The
 * editor's Save keeps it all.
 *
 * Its style (his word, 2026-12-17: "allow me to assign certain photo to a certain style (if there are multiple styles
 * enabled)"): on a product whose choices have more than one value, a photo can be given to one of them, and the
 * product page then shows it for those types alone (lib/shop/variants.ts, photosFor). Each square says its style.
 *
 * Remove background (his word, 2026-12-12): on a photo in our own storage, the cut-out takes its place, made in
 * this browser by the free cutter (lib/shop/cutter.ts), the photo kept for Undo while the editor is open. A
 * supplier's photo is not cut: copying it in is the import's rights claim (lib/shop/ourPhoto.ts). A cover still on
 * a supplier's server is said, because the storefront hides that listing (lib/shop/imageRights.ts).
 *
 * Photos render as plain images on purpose: a supplier's address is on a host next/image does not know, and this
 * is an admin surface where optimising buys nothing.
 */
export function ProductMediaManager({
  rows,
  onChange,
  defaultAlt = "",
  cutter = cutAndStore,
  isOurs,
  options = null,
  video = null,
}: {
  rows: ProductMediaRow[];
  onChange: (rows: ProductMediaRow[]) => void;
  /** What a new photo is said to show until it is told otherwise: the product's title. */
  defaultAlt?: string;
  /** Remove background; the preview hands in one of its own (app/admin/photos-preview). */
  cutter?: Cutter;
  /** Whether a photo is in our own storage; the preview's photos are the shop's own files. */
  isOurs?: (url: string) => boolean;
  /** The product's choices, as the Types section has them now: a photo can be given to one of their values. */
  options?: StyleChoice[] | null;
  /**
   * The listing's video, as one more square among the photos (his word, 2026-12-18: "nothing in the sheet should
   * float"): picked, its one tool stands where a photo's would. Null when it has none.
   */
  video?: { url: string; poster: string | null; onRemove: () => void } | null;
}) {
  // The rows as they last were, for work that lands later (an upload, a cut-out): it adds to what is there then,
  // not to what was there when it started, so a photo moved or removed meanwhile stays moved or removed.
  const latest = useRef(rows);
  useEffect(() => {
    latest.current = rows;
  }, [rows]);
  const commit = (next: ProductMediaRow[]) => {
    latest.current = next;
    onChange(next);
  };

  const keys = photoKeys(rows.map((r) => r.media_url));
  const rowOf = new Map(keys.map((k, i) => [k, rows[i]!]));
  const [picked, setPicked] = useState<string | null>(null);
  // The video's square, picked in place of a photo.
  const [videoPicked, setVideoPicked] = useState(false);
  const pickedKey = picked && rowOf.has(picked) ? picked : (keys[0] ?? null);
  const at = pickedKey ? keys.indexOf(pickedKey) : -1;
  const pickedRow = at >= 0 ? rows[at]! : null;

  const [order, setOrder] = useState<string[] | null>(null);
  const [moving, setMoving] = useState<string | null>(null);
  const [pending, setPending] = useState<{ key: string; preview: string }[]>([]);
  const [note, setNote] = useState<Note | null>(null);
  const [cutting, setCutting] = useState<string | null>(null);
  const [cutFrom, setCutFrom] = useState<Record<string, string>>({});
  const [filesOver, setFilesOver] = useState(false);
  // Where the drag's spoken lines live (they are never seen): a home of their own, so the photos stay checked.
  const [voice, setVoice] = useState<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const ours = isOurs ?? ((u: string) => ourPhotoPath(u, process.env.NEXT_PUBLIC_SUPABASE_URL) !== null);
  const still = cutting !== null;

  /** Photos uploaded one after another, each in its place as soon as it is stored. */
  async function upload(files: File[]) {
    const { photos, refused } = photoFiles(files);
    setNote(
      refused.length
        ? { text: `Not added: ${refused.join(", ")} · photos only, JPEG, PNG, WebP or AVIF, up to 25 MB`, error: true }
        : null,
    );
    if (!photos.length) return;
    const waiting = photos.map((f, i) => ({ key: `${Date.now()}-${i}-${f.name}`, preview: URL.createObjectURL(f) }));
    setPending((p) => [...p, ...waiting]);
    const failed: string[] = [];
    for (const [i, file] of photos.entries()) {
      const name = file.name || "a pasted photo";
      try {
        const body = new FormData();
        body.append("file", file);
        const res = await fetch("/api/admin/shop/media", { method: "POST", body });
        const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
        if (res.ok && data.url) commit([...latest.current, { media_url: data.url, alt_text: defaultAlt }]);
        else failed.push(`${name}, ${data.error ?? `the upload failed (${res.status})`}`);
      } catch {
        failed.push(`${name}, the network dropped`);
      }
      const done = waiting[i]!;
      setPending((p) => p.filter((w) => w.key !== done.key));
      URL.revokeObjectURL(done.preview);
    }
    if (failed.length) setNote({ text: `Not uploaded: ${failed.join(" · ")}`, error: true });
  }

  /** A photo by its address: a pasted or dropped link. */
  function addLink(link: string) {
    if (latest.current.some((r) => r.media_url === link)) {
      setNote({ text: "That photo is already here" });
      return;
    }
    commit([...latest.current, { media_url: link, alt_text: defaultAlt }]);
    setNote(null);
  }

  // Pasted or dropped anywhere while the editor is open. The listeners are set once and call the newest handlers.
  const handlers = useRef({ upload, addLink, still });
  useEffect(() => {
    handlers.current = { upload, addLink, still };
  });
  useEffect(() => {
    const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes("Files");
    let depth = 0;
    const onPaste = (e: ClipboardEvent) => {
      const h = handlers.current;
      const data = e.clipboardData;
      if (!data || h.still) return;
      const files = Array.from(data.files ?? []);
      if (files.length) {
        e.preventDefault();
        void h.upload(files);
        return;
      }
      // A link pasted into a field is that field's: only a paste outside one adds a photo.
      const where = e.target instanceof Element ? e.target : null;
      if (where?.closest("input, textarea, select, [contenteditable]")) return;
      const link = photoLink(data.getData("text/plain"));
      if (link) {
        e.preventDefault();
        h.addLink(link);
      }
    };
    const onEnter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth += 1;
      setFilesOver(true);
    };
    // Every drag of files over the page is ours to take: a drop outside the photos would otherwise open the file
    // in the tab, and the editor's unsaved changes with it.
    const onOver = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = "copy";
    };
    const onLeave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (depth === 0) setFilesOver(false);
    };
    const onDrop = (e: DragEvent) => {
      const types = Array.from(e.dataTransfer?.types ?? []);
      if (!types.includes("Files") && !types.includes("text/uri-list")) return;
      e.preventDefault();
      depth = 0;
      setFilesOver(false);
      const h = handlers.current;
      if (h.still) return;
      const files = Array.from(e.dataTransfer?.files ?? []);
      if (files.length) {
        void h.upload(files);
        return;
      }
      const link = photoLink(e.dataTransfer?.getData("text/uri-list") || e.dataTransfer?.getData("text/plain") || "");
      if (link) h.addLink(link);
    };
    document.addEventListener("paste", onPaste);
    window.addEventListener("dragenter", onEnter);
    window.addEventListener("dragover", onOver);
    window.addEventListener("dragleave", onLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      document.removeEventListener("paste", onPaste);
      window.removeEventListener("dragenter", onEnter);
      window.removeEventListener("dragover", onOver);
      window.removeEventListener("dragleave", onLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, []);

  const move = (from: number, to: number) => {
    commit(moveItem(rows, from, to));
    setNote(null);
  };
  const setAlt = (i: number, alt_text: string) => commit(rows.map((r, j) => (j === i ? { ...r, alt_text } : r)));

  // The choices a photo can be given to: those with more than one value (a single value is every type already).
  const styles = (options ?? []).filter((o) => o.name.trim() !== "" && o.values.length > 1);
  // A photo's style, where it names a value the product still has; a style renamed or gone reads as every type.
  const styleOf = (r: ProductMediaRow): { name: string; value: string } | null => {
    const entry = Object.entries(r.option_value ?? {})[0];
    if (!entry) return null;
    const [name, value] = entry;
    return styles.some((o) => o.name === name && o.values.includes(value)) ? { name, value } : null;
  };
  const setStyle = (i: number, key: string) => {
    const [name, value] = key ? (JSON.parse(key) as [string, string]) : [null, null];
    commit(rows.map((r, j) => (j === i ? { ...r, option_value: name && value ? { [name]: value } : null } : r)));
  };
  // What a square says of its style: the value, with its choice's name where the product has two choices.
  const styleWords = (r: ProductMediaRow): string | null => {
    const st = styleOf(r);
    return st ? (styles.length > 1 ? `${st.name}: ${st.value}` : st.value) : null;
  };
  // A photo given to no style is shown with every one, and says so (the list's first choice says it the same way).
  const everyStyle = styles.length === 1 ? `Every ${styles[0]!.name.toLowerCase()}` : "Every type";

  function remove(i: number) {
    const gone = rows[i]!;
    commit(rows.filter((_, j) => j !== i));
    setPicked(keys[i + 1] ?? keys[i - 1] ?? null);
    setNote({
      text: "Photo removed",
      undo: () => {
        const now = latest.current;
        commit([...now.slice(0, i), gone, ...now.slice(i)]);
        setPicked(null);
        setNote(null);
      },
    });
  }

  /** The photo's cut-out in its place; the photo kept for Undo. Every photo holds still until it lands. */
  async function cut(from: string) {
    setCutting(from);
    setNote(null);
    const out = await cutter(from, (step) => setNote({ text: cutterLine(step) }));
    setCutting(null);
    if ("error" in out) {
      setNote({ text: out.error, error: true });
      return;
    }
    const to = out.url;
    commit(latest.current.map((r) => (r.media_url === from ? { ...r, media_url: to } : r)));
    setCutFrom((m) => ({ ...m, [to]: m[from] ?? from }));
    setPicked(to);
    setNote(null);
  }

  function undoCut(now: string) {
    const was = cutFrom[now];
    if (!was) return;
    commit(latest.current.map((r) => (r.media_url === now ? { ...r, media_url: was } : r)));
    setCutFrom((m) => {
      const rest = { ...m };
      delete rest[now];
      return rest;
    });
    setPicked(was);
    setNote(null);
  }

  // Dragging: a mouse moves a photo once it has gone a few pixels; a finger once it has held still a moment, so a
  // swipe across the photos still scrolls the page.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
  );
  const shown = order ?? keys;
  const place = (key: string) => shown.indexOf(key) + 1;
  const announcements: Announcements = {
    onDragStart: ({ active }) => `Moving photo ${place(String(active.id))}.`,
    onDragOver: ({ over }) => (over ? `Over place ${place(String(over.id))}.` : undefined),
    onDragEnd: ({ active }) => (place(String(active.id)) === 1 ? "Put first: it is the cover." : `Put in place ${place(String(active.id))}.`),
    onDragCancel: () => "Put back where it was.",
  };
  const onDragStart = (e: DragStartEvent) => {
    setMoving(String(e.active.id));
    setPicked(String(e.active.id));
    setOrder(keys);
  };
  const onDragOver = (e: DragOverEvent) => {
    const a = String(e.active.id);
    const o = e.over ? String(e.over.id) : null;
    if (!o || o === a) return;
    setOrder((list) => {
      const now = list ?? keys;
      return moveItem(now, now.indexOf(a), now.indexOf(o));
    });
  };
  const onDragEnd = () => {
    if (order && order.join("\n") !== keys.join("\n")) {
      commit(order.map((k) => rowOf.get(k)).filter((r): r is ProductMediaRow => Boolean(r)));
      setNote(null);
    }
    setOrder(null);
    setMoving(null);
  };
  const onDragCancel = () => {
    setOrder(null);
    setMoving(null);
  };
  const movingRow = moving ? rowOf.get(moving) : undefined;

  // A line, as the editor's other fields are (docs/plans/shop/product-editor.md): no box round it.
  const field = LINE;
  const coverOnSeller = rows[0] ? isSupplierImageUrl(rows[0].media_url) : false;

  return (
    <div className="space-y-2.5" data-photos>
      <p className="font-sans text-caption" style={{ color: filesOver ? "var(--adm-ink)" : "var(--adm-ink-3)" }}>
        {filesOver ? (
          "Drop the photos to add them"
        ) : rows.length === 0 ? (
          "No photos yet · the first you add is the cover"
        ) : (
          <>
            The first is the cover ·{" "}
            <span className="pointer-coarse:hidden">drag to reorder · paste or drop to add</span>
            <span className="hidden pointer-coarse:inline">hold a photo to move it</span>
          </>
        )}
      </p>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        onDragCancel={onDragCancel}
        accessibility={{
          container: voice ?? undefined,
          announcements,
          screenReaderInstructions: {
            draggable:
              "Press to pick this photo. Drag it with a mouse, or hold it with a finger, to move it; or pick it and use Earlier and Later.",
          },
        }}
      >
        <ul
          className="flex flex-wrap gap-2 rounded-[10px]"
          aria-label="Photos"
          style={filesOver ? { outline: "2px solid var(--adm-ink)", outlineOffset: 4 } : undefined}
        >
          {shown.map((k, i) => {
            const r = rowOf.get(k);
            if (!r) return null;
            // The style under the square, never on it: a phone's square is 72px, too narrow for "Cover · Silver".
            const words = styleWords(r);
            const caption = styles.length > 0 ? { words: words ?? everyStyle, given: words !== null } : null;
            return (
              <Tile
                key={k}
                id={k}
                url={r.media_url}
                label={[i === 0 ? "Cover photo" : `Photo ${i + 1}`, caption?.words].filter(Boolean).join(", ")}
                band={i === 0 ? "Cover" : null}
                caption={caption}
                picked={k === pickedKey}
                lifted={k === moving}
                disabled={still}
                onPick={() => {
                  setVideoPicked(false);
                  setPicked(k);
                  setNote((n) => (n?.error ? n : null));
                }}
              />
            );
          })}
          {pending.map((w) => (
            <li key={w.key}>
              <span
                role="img"
                aria-label="A photo uploading"
                className="shop-vitrine relative block size-[72px] overflow-hidden rounded-lg border sm:size-24"
                style={{ borderColor: "var(--adm-line)" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={w.preview} alt="" draggable={false} className="absolute inset-0 h-full w-full object-contain p-1.5 opacity-40" />
                <span className="absolute inset-x-0 bottom-0 bg-night/80 py-[3px] text-center font-sans text-[11px] font-medium text-paper">
                  Uploading
                </span>
              </span>
            </li>
          ))}
          {video ? (
            <li>
              <button
                type="button"
                onClick={() => setVideoPicked(true)}
                aria-label="The listing's video"
                aria-pressed={videoPicked}
                className="relative block select-none rounded-lg"
                style={{ boxShadow: videoPicked ? "0 0 0 2px var(--adm-ink)" : undefined }}
              >
                <span
                  className="shop-vitrine relative grid size-[72px] place-items-center overflow-hidden rounded-lg border sm:size-24"
                  style={{ borderColor: "var(--adm-line)" }}
                >
                  {video.poster ? (
                    // eslint-disable-next-line @next/next/no-img-element -- the listing's own cover, under the video's mark
                    <img src={video.poster} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain p-1.5 opacity-50" />
                  ) : null}
                  <span aria-hidden className="relative grid size-8 place-items-center rounded-full bg-night/80 text-paper">
                    <Play size={14} />
                  </span>
                  <span className="absolute inset-x-0 bottom-0 truncate bg-night/80 px-1 py-[3px] text-center font-sans text-[11px] font-semibold text-paper">
                    Video
                  </span>
                </span>
              </button>
            </li>
          ) : null}
          <li>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={still}
              className="adm-control grid size-[72px] place-items-center rounded-lg border disabled:opacity-45 sm:size-24"
              style={
                {
                  "--_bg": "var(--adm-control)",
                  "--_bg-hover": "var(--adm-hover)",
                  borderColor: "var(--adm-line-strong)",
                  color: "var(--adm-ink-2)",
                } as CSSProperties
              }
            >
              <span className="flex flex-col items-center gap-1 font-sans text-[12.5px] font-medium">
                <Plus size={18} />
                Add
              </span>
            </button>
          </li>
        </ul>
        <DragOverlay dropAnimation={null}>
          {movingRow ? <Face url={movingRow.media_url} band={null} lifted /> : null}
        </DragOverlay>
      </DndContext>

      {video && videoPicked ? (
        // The video's one tool, where a photo's would stand.
        <div className="-ms-2.5 flex flex-wrap items-center gap-0.5" data-video-actions>
          <a
            href={video.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1.5 rounded-[var(--adm-radius-sm)] px-2.5 font-sans text-[12.5px] font-medium transition-colors hover:bg-[var(--adm-nav-on)] pointer-fine:min-h-8"
            style={{ color: "var(--adm-ink-2)" }}
          >
            <Play size={12} aria-hidden />
            Watch
          </a>
          <QuietButton
            danger
            disabled={still}
            onClick={() => {
              video.onRemove();
              setVideoPicked(false);
            }}
          >
            Remove the video
          </QuietButton>
        </div>
      ) : pickedRow && at >= 0 ? (
        // The picked photo's tools, quiet words in one row, and what it shows on its own line under them
        // (docs/plans/shop/product-editor.md; his word, 2026-12-18: "kept together").
        <div className="space-y-1" data-photo-actions>
          <div className="-ms-2.5 flex flex-wrap items-center gap-0.5">
            {at > 0 ? (
              <QuietButton disabled={still} onClick={() => move(at, 0)}>
                Make cover
              </QuietButton>
            ) : null}
            <QuietButton disabled={still || at === 0} onClick={() => move(at, at - 1)}>
              <ChevronLeft size={14} className="rtl:-scale-x-100" />
              Earlier
            </QuietButton>
            <QuietButton disabled={still || at === rows.length - 1} onClick={() => move(at, at + 1)}>
              Later
              <ChevronRight size={14} className="rtl:-scale-x-100" />
            </QuietButton>
            {cutFrom[pickedRow.media_url] ? (
              <QuietButton disabled={still} onClick={() => undoCut(pickedRow.media_url)}>
                Undo cut-out
              </QuietButton>
            ) : ours(pickedRow.media_url) ? (
              <QuietButton disabled={still || cutting === pickedRow.media_url} onClick={() => void cut(pickedRow.media_url)}>
                {cutting === pickedRow.media_url ? "Removing the background" : "Remove background"}
              </QuietButton>
            ) : null}
            <QuietButton danger disabled={still} onClick={() => remove(at)}>
              Remove
            </QuietButton>
          </div>
          <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
            {styles.length > 0 ? (
              <select
                value={styleOf(pickedRow) ? styleKey(styleOf(pickedRow)!.name, styleOf(pickedRow)!.value) : ""}
                onChange={(e) => setStyle(at, e.target.value)}
                disabled={still}
                aria-label={at === 0 ? "Style of the cover photo" : `Style of photo ${at + 1}`}
                className={`${field} w-auto basis-[160px]`}
              >
                <option value="">{everyStyle}</option>
                {styles.length === 1
                  ? styles[0]!.values.map((v) => (
                      <option key={v} value={styleKey(styles[0]!.name, v)}>
                        {v}
                      </option>
                    ))
                  : styles.map((o) => (
                      <optgroup key={o.name} label={o.name}>
                        {o.values.map((v) => (
                          <option key={v} value={styleKey(o.name, v)}>
                            {v}
                          </option>
                        ))}
                      </optgroup>
                    ))}
              </select>
            ) : null}
            <label className="block min-w-[12rem] flex-1">
              <span className={LABEL}>Alt text</span>
              <input
                value={pickedRow.alt_text}
                onChange={(e) => setAlt(at, e.target.value)}
                placeholder="What the photo shows"
                aria-label={at === 0 ? "Alt text of the cover photo" : `Alt text of photo ${at + 1}`}
                className={field}
              />
            </label>
          </div>
        </div>
      ) : null}

      {coverOnSeller ? (
        <p className="font-sans text-caption" style={{ color: "var(--adm-warn)" }}>
          The cover is on the seller&rsquo;s server · the shop hides this listing until the cover is ours
        </p>
      ) : null}
      {note ? (
        <p
          className="font-sans text-caption"
          style={{ color: note.error ? "var(--adm-critical)" : "var(--adm-ink-3)" }}
          aria-live="polite"
        >
          {note.text}
          {note.undo ? (
            <>
              {" · "}
              <button
                type="button"
                onClick={note.undo}
                className="hit-44 rounded-[4px] font-medium underline decoration-[var(--adm-line-strong)] underline-offset-[3px] hover:decoration-[var(--adm-ink-2)]"
                style={{ color: "var(--adm-ink)" }}
              >
                Undo
              </button>
            </>
          ) : null}
        </p>
      ) : null}

      <div
        ref={setVoice}
        data-mock-allow="mirror"
        data-mock-why="the lines a screen reader hears while a photo moves: never seen, so the side they sit on is no matter"
      />
      <input
        ref={fileRef}
        type="file"
        accept={PHOTO_TYPES.join(",")}
        multiple
        className="hidden"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          if (files.length) void upload(files);
          e.target.value = "";
        }}
      />
    </div>
  );
}

/** A photo's square: the photo in the shop's own lit vitrine, saying whether it is the cover. */
function Face({ url, band, lifted = false }: { url: string; band: string | null; lifted?: boolean }) {
  return (
    <span
      className="shop-vitrine relative block size-[72px] overflow-hidden rounded-lg border sm:size-24"
      style={{ borderColor: "var(--adm-line)", boxShadow: lifted ? "var(--adm-shadow-pop)" : undefined }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt=""
        draggable={false}
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-contain p-1.5"
      />
      {band ? (
        <span className="absolute inset-x-0 bottom-0 truncate bg-night/80 px-1 py-[3px] text-center font-sans text-[11px] font-semibold text-paper">
          {band}
        </span>
      ) : null}
    </span>
  );
}

/** One photo: picked by a press, moved by a drag (or a held finger), a place for another to land. */
function Tile({
  id,
  url,
  label,
  band,
  caption,
  picked,
  lifted,
  disabled,
  onPick,
}: {
  id: string;
  url: string;
  label: string;
  band: string | null;
  /** Its style, under the square, where the product has styles; a photo given to none says so, quieter. */
  caption: { words: string; given: boolean } | null;
  picked: boolean;
  lifted: boolean;
  disabled: boolean;
  onPick: () => void;
}) {
  const { setNodeRef, attributes, listeners } = useDraggable({ id, disabled });
  const { setNodeRef: setDropRef } = useDroppable({ id });
  return (
    <li ref={setDropRef}>
      <button
        ref={setNodeRef}
        {...attributes}
        {...listeners}
        type="button"
        onClick={onPick}
        aria-label={label}
        aria-pressed={picked}
        className="relative block select-none rounded-lg"
        style={{
          boxShadow: picked ? "0 0 0 2px var(--adm-ink)" : undefined,
          opacity: lifted ? 0.35 : 1,
          touchAction: "manipulation",
          WebkitTouchCallout: "none",
          cursor: disabled ? "default" : "grab",
        }}
      >
        <Face url={url} band={band} />
      </button>
      {caption ? (
        // Heard in the square's own name, so not twice.
        <span
          aria-hidden
          className={`mt-1 block w-[72px] break-words text-center font-sans text-[11px] leading-tight sm:w-24 ${caption.given ? "font-semibold" : ""}`}
          style={{ color: caption.given ? "var(--adm-ink)" : "var(--adm-ink-3)" }}
        >
          {caption.words}
        </span>
      ) : null}
    </li>
  );
}
