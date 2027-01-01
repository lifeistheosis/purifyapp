"use client";

import { useEffect, useRef, useState } from "react";

import { ClergySeal } from "@/components/community/ClergySeal";
import { CHOICE_LIT, CHOICE_QUIET, CHOICE_ROW } from "@/components/community/profile/ProfileChoosers";
import { INDEX_LIST_LOOK } from "@/components/mobile/IndexRows";
import { Check } from "@/components/ui/icons/Check";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Sheet } from "@/components/ui/Sheet";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { CLERGY_EVIDENCE_MAX, CLERGY_RANKS, CLERGY_REQUEST_ID, CLERGY_TEXT_MAX, clergyLabelKey, type ClergyRank, type MyClergy } from "@/lib/profile/clergy";
import { requestClergy } from "@/lib/profile/client";

/**
 * Asking for the verified clergy seal, from the profile editor.
 *
 * For bishops, priests, deacons and monastics: the rank, the jurisdiction,
 * the parish or monastery, and how the team can check. The team verifies
 * by hand (app/api/admin/clergy); until then the request simply waits, and
 * a decline comes back with the team's note. Nothing a reader types here can
 * grant the seal.
 */
export function ClergyRequestCard({ initial }: { initial: MyClergy | undefined }) {
  const { t } = useTranslate();
  const [clergy, setClergy] = useState<MyClergy>(
    initial ?? { status: "none", rank: null, jurisdiction: null, parish: null, note: null },
  );
  const [open, setOpen] = useState(false);
  const [rank, setRank] = useState<ClergyRank>(clergy.rank ?? "priest");
  const [jurisdiction, setJurisdiction] = useState(clergy.jurisdiction ?? "");
  const [parish, setParish] = useState(clergy.parish ?? "");
  const [evidence, setEvidence] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // "Ask again" in the team's email names this card. It is drawn once the profile is in, too late for the browser to
  // go to it by itself.
  const card = useRef<HTMLElement>(null);
  useEffect(() => {
    if (window.location.hash === `#${CLERGY_REQUEST_ID}`) card.current?.scrollIntoView({ block: "center" });
  }, []);

  // The three fields as one group: rows of one panel, a line between them, a
  // row lit as a whole while its field has the keyboard (no box round a
  // tapped field, his rule of 2026-11-10). A field is a finger's height (44px)
  // of its own, and the whole row, its label, focuses it.
  const GROUP_ROW = "block px-4 pt-3 pb-1 focus-within:bg-paper/[0.05] motion-safe:transition-colors";
  const GROUP_LABEL = "block font-sans text-caption font-semibold text-paper/60";
  const GROUP_TYPE = "block w-full bg-transparent font-sans text-ui text-paper placeholder:text-paper/55 focus:outline-none";
  const GROUP_INPUT = cn(GROUP_TYPE, "h-11");
  const GROUP_AREA = cn(GROUP_TYPE, "mt-1 mb-2 resize-none");

  async function send() {
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await requestClergy({ rank, jurisdiction: jurisdiction.trim(), parish: parish.trim() || null, evidence: evidence.trim() });
    setBusy(false);
    if (res.ok) {
      setClergy(res.clergy);
      setOpen(false);
    } else {
      setError(
        res.code === "filtered"
          ? t("profile.err.filtered")
          : res.code === "unavailable"
            ? t("profile.notOpenYet")
            : res.code === "invalid"
              ? t("clergy.err.invalid")
              : t("clergy.err.failed"),
      );
    }
  }

  const ready = jurisdiction.trim().length >= 2 && evidence.trim().length >= 10;

  return (
    <section ref={card} id={CLERGY_REQUEST_ID} className="space-y-3 rounded-2xl border border-paper/10 bg-paper/[0.03] p-5" aria-labelledby="pe-clergy">
      <div className="flex items-start gap-3">
        <span className="mt-0.5 shrink-0">
          <ClergySeal mark={clergy.status === "verified" ? (clergy.rank ?? "clergy") : "priest"} size={22} />
        </span>
        <div className="min-w-0">
          <p id="pe-clergy" role="heading" aria-level={2} className="font-sans text-title-sm font-semibold text-paper">
            {t("clergy.title")}
          </p>
          <p className="mt-1 font-sans text-detail leading-relaxed text-paper/65">
            {clergy.status === "verified"
              ? t("clergy.verifiedBody", { seal: t(clergyLabelKey(clergy.rank ?? "clergy")) })
              : clergy.status === "requested"
                ? t("clergy.requestedBody")
                : t("clergy.body")}
          </p>
          {clergy.status === "declined" ? (
            <p className="mt-2 rounded-lg border border-paper/12 bg-black/20 px-3 py-2 font-sans text-caption text-paper/70">
              {clergy.note ? t("clergy.declinedWithNote", { note: clergy.note }) : t("clergy.declined")}
            </p>
          ) : null}
        </div>
      </div>

      {clergy.status !== "verified" ? (
        // A row that opens the form in the house's sheet (build 103 note 4,
        // drawn for his yes): the patron chooser's row, not a loose button.
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="tap-press flex min-h-12 w-full items-center justify-between gap-3 rounded-[14px] border border-paper/10 bg-paper/[0.04] px-4 py-2 text-start hover:border-paper/20"
        >
          <span className="font-sans text-ui font-semibold text-paper">{clergy.status === "requested" ? t("clergy.update") : t("clergy.ask")}</span>
          <ChevronRight size={15} aria-hidden className="shrink-0 text-paper/45 rtl:-scale-x-100" />
        </button>
      ) : null}

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={t("clergy.title")}
        fill
        desktop
        foot={
          <div className="space-y-2 px-4 pb-4 pt-2.5">
            {error ? <p className="font-sans text-detail text-rose-300">{error}</p> : null}
            <button
              type="button"
              onClick={() => void send()}
              disabled={busy || !ready}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-pill bg-paper px-5 font-sans text-ui font-semibold text-night disabled:opacity-50"
            >
              {busy ? t("clergy.sending") : t("clergy.send")}
            </button>
          </div>
        }
      >
        <div className="space-y-5 pb-2">
          <div>
            <p id="clergy-rank" className="mb-1.5 px-1 font-sans text-caption font-semibold text-paper/60">{t("clergy.rank")}</p>
            <ul role="radiogroup" aria-labelledby="clergy-rank" className="space-y-0.5">
              {CLERGY_RANKS.map((r) => (
                <li key={r}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={rank === r}
                    onClick={() => setRank(r)}
                    className={cn(CHOICE_ROW, rank === r ? CHOICE_LIT : CHOICE_QUIET)}
                  >
                    <span className="min-w-0 flex-1 font-sans text-ui font-semibold text-paper">{t(`clergy.rank.${r}`)}</span>
                    {rank === r ? <Check size={18} aria-hidden className="ms-auto shrink-0 text-paper" /> : null}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div className={INDEX_LIST_LOOK}>
            <label className={GROUP_ROW}>
              <span className={GROUP_LABEL}>{t("clergy.jurisdiction")}</span>
              <input dir="auto"
                value={jurisdiction}
                onChange={(e) => setJurisdiction(e.target.value)}
                maxLength={CLERGY_TEXT_MAX}
                placeholder={t("clergy.jurisdictionPlaceholder")}
                className={GROUP_INPUT}
              />
            </label>
            <label className={cn(GROUP_ROW, "border-t border-paper/[0.06]")}>
              <span className={GROUP_LABEL}>{t("clergy.parish")}</span>
              <input dir="auto"
                value={parish}
                onChange={(e) => setParish(e.target.value)}
                maxLength={CLERGY_TEXT_MAX}
                placeholder={t("clergy.parishPlaceholder")}
                className={GROUP_INPUT}
              />
            </label>
            <label className={cn(GROUP_ROW, "border-t border-paper/[0.06]")}>
              <span className={GROUP_LABEL}>{t("clergy.evidence")}</span>
              <textarea dir="auto"
                value={evidence}
                onChange={(e) => setEvidence(e.target.value)}
                maxLength={CLERGY_EVIDENCE_MAX}
                rows={3}
                placeholder={t("clergy.evidencePlaceholder")}
                className={GROUP_AREA}
              />
            </label>
          </div>
          <p className="px-1 font-sans text-caption leading-relaxed text-paper/55">{t("clergy.privacy")}</p>
        </div>
      </Sheet>
    </section>
  );
}
