"use client";

import { useEffect, useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Check } from "@/components/ui/icons/Check";
import { apiFetch } from "@/lib/api/client";
import { cn } from "@/lib/cn";

/**
 * "New pieces, by email", for a signed-in reader: the last row of the tray at the foot of the shop's front page
 * (ShopWays.tsx). One tap joins, and it can be stopped from any email. The words and the honesty are the exit offer's
 * (ExitIntent.tsx), so the row says what will come before it is asked for. A guest has a row of his own there, to make an
 * account: the list belongs to accounts.
 *
 * Whether the reader is on the list is asked of the website, so there is no row until it answers, and none for a reader
 * who is on it. It stands last, where its coming pushes nothing but the note under the tray. `beside`: on a computer it
 * comes into the empty half beside another row, so that half is kept at its height from the start and nothing moves.
 */
export function NewPiecesRow({ beside }: { beside: boolean }) {
  const { t } = useTranslate();
  /** The reader's other choice, sent back as it stands. Null: not known yet, or already on the list. */
  const [kept, setKept] = useState<{ productUpdates: boolean } | null>(null);
  const [state, setState] = useState<"ask" | "saving" | "joined" | "error">("ask");

  useEffect(() => {
    let gone = false;
    void (async () => {
      try {
        const res = await apiFetch("/api/email/preferences");
        if (gone || !res.ok) return;
        const prefs = (await res.json()) as { shopOffers?: boolean; productUpdates?: boolean };
        if (!gone && prefs.shopOffers === false) setKept({ productUpdates: Boolean(prefs.productUpdates) });
      } catch {
        /* no offer is better than a broken one */
      }
    })();
    return () => {
      gone = true;
    };
  }, []);

  if (!kept && !beside) return null;

  async function join() {
    if (!kept || state === "saving" || state === "joined") return;
    setState("saving");
    try {
      const res = await apiFetch("/api/email/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shopOffers: true, productUpdates: kept.productUpdates }),
      });
      setState(res.ok ? "joined" : "error");
    } catch {
      setState("error");
    }
  }

  const joined = state === "joined";
  return (
    <li className={cn("shop-way", !kept && "invisible max-lg:hidden")} data-new-pieces={kept ? "" : undefined} aria-hidden={kept ? undefined : true}>
      <div className="flex h-full flex-col gap-6 py-4 md:py-6 lg:flex-row lg:justify-between">
        <div className="flex min-w-0 flex-col gap-3">
          <p className="shop-ink font-sans text-ui font-semibold leading-[1.3] text-paper lg:text-[16px]">{t("shop.exitTitle")}</p>
          {/* What it says after the tap stands in the place of what it said before, so nothing under it moves. */}
          <div className="grid max-w-[56ch] font-sans text-detail leading-[1.4] text-paper/70" aria-live="polite">
            <p className={cn("shop-ink col-start-1 row-start-1 text-pretty", state !== "ask" && state !== "saving" && "invisible")}>{t("shop.exitBody")}</p>
            {joined ? <p className="shop-ink col-start-1 row-start-1 text-pretty text-paper">{t("shop.exitJoined")}</p> : null}
            {state === "error" ? <p className="shop-ink col-start-1 row-start-1 text-pretty text-crimson-soft">{t("shop.exitError")}</p> : null}
          </div>
        </div>
        <button
          type="button"
          onClick={() => void join()}
          aria-disabled={joined || state === "saving" || undefined}
          className="tap-press inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-pill border border-paper/25 px-5 font-sans text-ui font-semibold text-paper transition-colors hover:border-paper/50 aria-disabled:border-paper/15 aria-disabled:text-paper/70 lg:min-h-12 lg:px-6"
        >
          {joined ? <Check size={17} aria-hidden /> : null}
          {t("shop.exitJoin")}
        </button>
      </div>
    </li>
  );
}
