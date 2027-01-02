"use client";

import { useCallback, useEffect, useState } from "react";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ButtonRow } from "@/components/settings/LitPanel";
import { Sheet } from "@/components/ui/Sheet";
import { Blocked } from "@/components/ui/icons/Blocked";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import {
  listBlockedReaders,
  unblockCommunityAuthor,
  type BlockedReader,
} from "@/lib/community/client";
import { deviceDateLocale } from "@/lib/i18n/deviceDates";

/**
 * The readers this account has blocked in Community, and a way back.
 *
 * ── Why this exists ─────────────────────────────────────────────────────
 *
 * Blocking shipped for App Review guideline 1.2 with a working DELETE route
 * and an `unblockCommunityAuthor()` that nothing in the app ever called. So a
 * block was permanent from the reader's side. On 2026-08-31 a reader wrote in
 * Community: "needs an unblock button i accidentally blocked patryk". They had
 * no way back, and neither had anyone else.
 *
 * It lives in Security rather than in Community because this is where people
 * look for "who have I blocked" in every app they already use, and because
 * the Community tab is a feed: a management list inside it would scroll away.
 *
 * ── Names only ──────────────────────────────────────────────────────────
 *
 * The list carries the name as it was when the block was made and the date,
 * never a user id. The route resolves authors server-side and the client is
 * never handed one, which is the same rule the public feed follows.
 *
 * ── A row, and its list in a sheet (2.3, his note 40) ────────────────────
 *
 * Most readers have blocked nobody, and the page gave them a whole card that
 * said so. The row says how many; the names and the way back are in its sheet.
 *
 * ── Unblocking asks first ──────────────────────────────────────────────
 *
 * Lifting a block brings that person's posts and replies back into the feed,
 * which for somebody blocked for a reason is not a small thing to do by
 * mis-tap. So it confirms, the same as blocking now does.
 */
export function BlockedRow() {
  const { t, tn } = useTranslate();
  // null while loading; "error" when the list could not be read, which must
  // never be shown as an empty list.
  const [blocks, setBlocks] = useState<BlockedReader[] | "error" | null>(null);
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState<BlockedReader | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const list = await listBlockedReaders();
    setBlocks(list ?? "error");
  }, []);

  useEffect(() => {
    // Resolved here with .then rather than by calling load(), so the state
    // write happens in the promise callback and never synchronously in the
    // effect. `alive` stops a response that lands after the row unmounts.
    // load() stays for the Try again button, which is an event, not an effect.
    let alive = true;
    void listBlockedReaders().then((list) => {
      if (alive) setBlocks(list ?? "error");
    });
    return () => {
      alive = false;
    };
  }, []);

  async function unblock(reader: BlockedReader) {
    setPending(true);
    setError(null);
    const res = await unblockCommunityAuthor(reader.id);
    setPending(false);
    setConfirming(null);
    if (res.ok) {
      setBlocks((prev) =>
        Array.isArray(prev) ? prev.filter((b) => b.id !== reader.id) : prev,
      );
    } else {
      setError(res.error ?? t("community.unblockFailed"));
    }
  }

  const says =
    blocks === null ? "\u00a0" : blocks === "error" ? t("community.blockedLoadFailed") : blocks.length === 0 ? t("community.blockedNone") : tn("community.blockedCount", blocks.length);

  return (
    <div>
      <ButtonRow icon={<Blocked />} label={t("community.blockedTitle")} description={says} opens expanded={open} onClick={() => setOpen(true)} />
      <Sheet open={open} onClose={() => setOpen(false)} title={t("community.blockedTitle")} desktop lead={<p className="ui-line pb-4">{t("community.blockedHint")}</p>} bodyClassName="px-5 pb-6">
        {Array.isArray(blocks) && blocks.length > 0 ? (
          <ul className="ui-group">
            {blocks.map((b) => (
              <li key={b.id}>
                <div className="ui-row">
                  <span className="ui-words">
                    <span className="truncate">{b.blocked_name}</span>
                    <small>
                      {t("community.blockedOn", {
                        date: new Date(b.created_at).toLocaleDateString(deviceDateLocale(), {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        }),
                      })}
                    </small>
                  </span>
                  <button type="button" onClick={() => setConfirming(b)} disabled={pending} aria-label={t("community.unblockAria", { name: b.blocked_name })} className="ui-quiet ui-small hit-44">
                    {t("community.unblock")}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <>
            <p className="ui-line text-ink">{blocks === null ? t("community.blockedLoading") : says}</p>
            {/* Asked again behind the sheet (Updates 93). */}
            {blocks === "error" ? (
              <button type="button" onClick={() => void load()} className="ui-quiet mt-3">
                {t("community.tryAgain")}
              </button>
            ) : null}
          </>
        )}
        {error ? (
          <p role="alert" className="ui-line mt-3 text-red">
            {error}
          </p>
        ) : null}
      </Sheet>

      <ConfirmDialog
        open={confirming !== null}
        title={t("community.unblockConfirmTitle", { name: confirming?.blocked_name ?? "" })}
        description={t("community.unblockConfirmBody")}
        confirmLabel={t("community.unblock")}
        pending={pending}
        onConfirm={() => confirming && void unblock(confirming)}
        onCancel={() => setConfirming(null)}
      />
    </div>
  );
}
