"use client";

import { useCallback, useEffect, useState } from "react";

import { ButtonRow } from "@/components/settings/LitPanel";
import { Sheet } from "@/components/ui/Sheet";
import { Muted } from "@/components/ui/icons/Muted";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { listMutedReaders, unmuteCommunityAuthor, type MutedReader } from "@/lib/community/client";

/**
 * The readers this account has muted in Community, and a way back. Beside
 * the blocked list, and in a sheet as that is, because it answers the same question, quieter.
 *
 * Unmuting does not ask first, unlike unblocking: a mute only folds someone's
 * posts away from this reader, and putting them back is as small as hiding
 * them was. Names only, never ids, like the blocked list.
 */
export function MutedRow() {
  const { t, tn } = useTranslate();
  const [mutes, setMutes] = useState<MutedReader[] | "error" | null>(null);
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const list = await listMutedReaders();
    setMutes(list ?? "error");
  }, []);

  useEffect(() => {
    let alive = true;
    void listMutedReaders().then((list) => {
      if (alive) setMutes(list ?? "error");
    });
    return () => {
      alive = false;
    };
  }, []);

  async function unmute(reader: MutedReader) {
    setPending(reader.id);
    setError(null);
    const res = await unmuteCommunityAuthor({ id: reader.id });
    setPending(null);
    if (res.ok) setMutes((prev) => (Array.isArray(prev) ? prev.filter((m) => m.id !== reader.id) : prev));
    else setError(res.error ?? t("community.unmuteFailed"));
  }

  const says = mutes === null ? "\u00a0" : mutes === "error" ? t("community.mutedLoadFailed") : mutes.length === 0 ? t("community.mutedNone") : tn("community.mutedCount", mutes.length);

  return (
    <div>
      <ButtonRow icon={<Muted />} label={t("community.mutedTitle")} description={says} opens expanded={open} onClick={() => setOpen(true)} />
      <Sheet open={open} onClose={() => setOpen(false)} title={t("community.mutedTitle")} desktop lead={<p className="ui-line pb-4">{t("community.mutedHint")}</p>} bodyClassName="px-5 pb-6">
        {Array.isArray(mutes) && mutes.length > 0 ? (
          <ul className="ui-group">
            {mutes.map((m) => (
              <li key={m.id}>
                <div className="ui-row">
                  <span className="ui-words">
                    <span className="truncate">{m.muted_name}</span>
                  </span>
                  <button type="button" onClick={() => void unmute(m)} disabled={pending === m.id} aria-label={t("community.unmuteAria", { name: m.muted_name })} className="ui-quiet ui-small hit-44">
                    {t("community.unmute")}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <>
            <p className="ui-line text-ink">{mutes === null ? t("community.blockedLoading") : says}</p>
            {/* Asked again behind the sheet (Updates 93). */}
            {mutes === "error" ? (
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
    </div>
  );
}
