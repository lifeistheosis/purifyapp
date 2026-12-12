"use client";

import { useRef, useState } from "react";
import Image from "next/image";

import { isSupplierImageUrl } from "@/lib/shop/imageRights";
import { ourPhotoPath } from "@/lib/shop/ourPhoto";

export type ProductMediaRow = { media_url: string; alt_text: string };

/**
 * Visual media editor for a product listing. The FIRST row is the cover the
 * storefront shows everywhere; "Make cover" reorders instead of asking the
 * admin to retype URLs. Images arrive by URL or by file upload (stored in
 * the public shop-media bucket via /api/admin/shop/media, so a swap needs
 * no deploy and reaches the storefront within seconds of saving). Covers
 * still on a supplier CDN are flagged inline, because the rights gate hides
 * those listings from shoppers.
 *
 * Remove background (his word, 2026-12-12: "add remove background to the product editor too"): on a photo in
 * our own storage, the cut-out takes its place (app/api/admin/shop/cutout/route.ts), the photo kept beside it
 * for Undo while the editor is open; the editor's Save keeps it. A supplier's photo is not cut: copying it in
 * is the import's rights claim (lib/shop/cutout.ts).
 *
 * Thumbnails render unoptimized on purpose: supplier URLs come from
 * arbitrary hosts that are not in next/image's remotePatterns, and this is
 * an admin-only surface where optimization buys nothing.
 */
export function ProductMediaManager({
  rows,
  onChange,
}: {
  rows: ProductMediaRow[];
  onChange: (rows: ProductMediaRow[]) => void;
}) {
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  // Remove background: the row being cut, each cut-out's original (for Undo), and what the cut said.
  const [cutting, setCutting] = useState<number | null>(null);
  const [cutFrom, setCutFrom] = useState<Record<string, string>>({});
  const [cutNote, setCutNote] = useState<{ text: string; error: boolean } | null>(null);
  const ours = (u: string) => ourPhotoPath(u, process.env.NEXT_PUBLIC_SUPABASE_URL) !== null;

  const field =
    "w-full rounded-[var(--adm-radius-sm)] border border-paper/15 bg-night px-3 py-2 font-sans text-detail text-paper placeholder:text-paper/56 focus:outline-none focus:border-paper/40";
  const smallBtn =
    "rounded-pill border border-paper/20 px-3 py-1 font-sans text-eyebrow font-semibold text-paper/70 hover:text-paper disabled:opacity-50 min-h-11 pointer-fine:min-h-0";

  const setRow = (i: number, patch: Partial<ProductMediaRow>) =>
    onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const makeCover = (i: number) =>
    onChange([rows[i], ...rows.filter((_, j) => j !== i)]);
  const removeRow = (i: number) => onChange(rows.filter((_, j) => j !== i));

  /** The photo's cut-out in its place; the photo kept for Undo. Every row holds still until it lands. */
  async function cut(i: number) {
    const from = rows[i]?.media_url;
    if (!from) return;
    setCutting(i);
    setCutNote(null);
    try {
      const res = await fetch("/api/admin/shop/cutout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: from }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; url?: string; sandbox?: boolean; error?: string };
      if (!res.ok || !data.ok || !data.url) {
        setCutNote({ text: data.error ?? `The cut-out did not work (${res.status}).`, error: true });
        return;
      }
      const to = data.url;
      onChange(rows.map((r, j) => (j === i ? { ...r, media_url: to } : r)));
      setCutFrom((m) => ({ ...m, [to]: m[from] ?? from }));
      setCutNote(data.sandbox ? { text: "Test key: this cut-out carries Photoroom's watermark.", error: false } : null);
    } catch {
      setCutNote({ text: "The network dropped. Try again.", error: true });
    } finally {
      setCutting(null);
    }
  }

  function undoCut(i: number) {
    const now = rows[i]?.media_url;
    const was = now ? cutFrom[now] : undefined;
    if (!now || !was) return;
    onChange(rows.map((r, j) => (j === i ? { ...r, media_url: was } : r)));
    setCutFrom((m) => {
      const rest = { ...m };
      delete rest[now];
      return rest;
    });
    setCutNote(null);
  }

  function addByUrl() {
    const u = url.trim();
    if (!u) return;
    onChange([...rows, { media_url: u, alt_text: alt.trim() }]);
    setUrl("");
    setAlt("");
  }

  // Several at once: a product is usually four or five photos, taken
  // together on a phone. Uploaded one after another and added in one change,
  // because onChange replaces the list and each call would otherwise start
  // from the same stale `rows` and keep only the last photo.
  async function upload(files: File[]) {
    setBusy(true);
    setError(null);
    const added: ProductMediaRow[] = [];
    const failed: string[] = [];
    // try/finally: a thrown fetch (flaky network) must never strand the
    // manager on "Uploading…" with no visible error.
    try {
      for (const file of files) {
        try {
          const body = new FormData();
          body.append("file", file);
          const res = await fetch("/api/admin/shop/media", { method: "POST", body });
          const data = (await res.json().catch(() => ({}))) as {
            url?: string;
            error?: string;
          };
          if (res.ok && data.url) {
            const cleanAlt = file.name
              .replace(/\.[a-z0-9]+$/i, "")
              .replace(/[-_]+/g, " ")
              .trim();
            added.push({ media_url: data.url, alt_text: cleanAlt });
          } else {
            failed.push(`${file.name}: ${data.error ?? `upload failed (${res.status})`}`);
          }
        } catch {
          failed.push(`${file.name}: network dropped`);
        }
      }
    } finally {
      if (added.length) onChange([...rows, ...added]);
      if (failed.length) setError(`Not uploaded. ${failed.join(". ")}. Try again.`);
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      {rows.length === 0 ? (
        <p className="font-sans text-caption text-paper/45">
          No images yet; the first one you add is the cover.
        </p>
      ) : (
        <ul className="space-y-2">
          {rows.map((m, i) => (
            <li
              key={`${m.media_url}-${i}`}
              className="flex items-center gap-3 rounded-[var(--adm-radius)] border border-white/8 bg-night-soft/40 p-2.5"
            >
              <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-[var(--adm-radius-sm)] border border-white/8 bg-night">
                <Image
                  src={m.media_url}
                  alt=""
                  fill
                  sizes="56px"
                  unoptimized
                  className="object-cover"
                />
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  {i === 0 ? (
                    <span className="rounded-full border border-gold/40 bg-gold/[0.08] px-2 py-0.5 font-sans text-caption font-medium tracking-[1px] text-gold-pale">
                      Cover
                    </span>
                  ) : null}
                  {isSupplierImageUrl(m.media_url) ? (
                    <span
                      title="Supplier's photo: while it is the cover, shoppers cannot see the listing."
                      className="rounded-full border border-[color-mix(in_oklab,var(--adm-warn),transparent_60%)] bg-[color-mix(in_oklab,var(--adm-warn),transparent_94%)] px-2 py-0.5 font-sans text-caption font-medium tracking-[1px] text-[color:var(--adm-warn)]"
                    >
                      Supplier image
                    </span>
                  ) : null}
                  <span className="min-w-0 truncate font-sans text-eyebrow text-paper/45">
                    {m.media_url}
                  </span>
                </div>
                <input
                  value={m.alt_text}
                  onChange={(e) => setRow(i, { alt_text: e.target.value })}
                  placeholder="Alt text (what the image shows)"
                  aria-label={`Alt text for image ${i + 1}`}
                  // 44px under a finger, compact under a mouse, like the admin's other fields (checkMock, 2026-12-12).
                  className={field + " !py-1.5 min-h-11 pointer-fine:min-h-0"}
                />
              </div>
              <div className="flex shrink-0 flex-col gap-1.5">
                {i > 0 ? (
                  <button
                    type="button"
                    onClick={() => makeCover(i)}
                    disabled={cutting !== null}
                    className={smallBtn}
                  >
                    Make cover
                  </button>
                ) : null}
                {cutFrom[m.media_url] ? (
                  <button type="button" onClick={() => undoCut(i)} disabled={cutting !== null} className={smallBtn}>
                    Undo cut-out
                  </button>
                ) : ours(m.media_url) ? (
                  <button type="button" onClick={() => void cut(i)} disabled={cutting !== null} className={smallBtn}>
                    {cutting === i ? "Cutting out" : "Remove background"}
                  </button>
                ) : null}
                <button
                  type="button"
                  disabled={cutting !== null}
                  onClick={() => removeRow(i)}
                  className={
                    "rounded-pill border border-[color-mix(in_oklab,var(--adm-critical),transparent_60%)] bg-[color-mix(in_oklab,var(--adm-critical),transparent_94%)] px-3 py-1 font-sans text-eyebrow font-semibold text-[color:var(--adm-critical)] hover:bg-[color-mix(in_oklab,var(--adm-critical),transparent_88%)] disabled:opacity-50 min-h-11 pointer-fine:min-h-0"
                  }
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-[220px] flex-1 space-y-1">
          <span className="font-sans text-caption text-paper/55">Image URL</span>
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://…"
            className={field}
          />
        </label>
        <label className="min-w-[160px] flex-1 space-y-1">
          <span className="font-sans text-caption text-paper/55">Alt text</span>
          <input
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            className={field}
          />
        </label>
        <button
          type="button"
          onClick={addByUrl}
          disabled={!url.trim()}
          className={smallBtn + " !py-2"}
        >
          Add URL
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={busy || cutting !== null}
          className="rounded-pill border adm-outline bg-[var(--adm-control)] px-3 py-2 font-sans text-eyebrow font-semibold text-gold-pale disabled:opacity-50 min-h-11 pointer-fine:min-h-0"
        >
          {busy ? "Uploading…" : "Upload images"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          className="hidden"
          onChange={(e) => {
            const files = Array.from(e.target.files ?? []);
            if (files.length) void upload(files);
            e.target.value = "";
          }}
        />
      </div>
      {error ? (
        <p className="font-sans text-caption text-[color:var(--adm-critical)]">{error}</p>
      ) : null}
      {cutNote ? (
        <p className={`font-sans text-caption ${cutNote.error ? "text-[color:var(--adm-critical)]" : "text-paper/55"}`}>{cutNote.text}</p>
      ) : null}
    </div>
  );
}
