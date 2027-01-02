"use client";

import { useState, type MouseEvent } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ShareIcon } from "@/components/ui/ShareButton";
import { textDir } from "@/lib/i18n/textDir";
import type { HeadIcon } from "@/lib/prayers/headIcon";
import { shareImage, sharesPictures } from "@/lib/share/shareImage";
import { shareOut } from "@/lib/share/shareOut";
import { shareLink } from "@/lib/site";

/**
 * Share, under a prayer (2.1, note 46; his Yes of 2026-12-26: "I want it to be shareable"). Where a picture can be handed on,
 * it goes as one, its icon over "Pray with me", with the link beside it (lib/share/prayCard.ts); elsewhere the link goes
 * alone. Neither names anybody.
 */
export function SharePrayer({ icon, line, url, onSay }: { icon: HeadIcon; line: string; url: string; onSay: (words: string) => void }) {
  const { t, locale } = useTranslate();
  const [busy, setBusy] = useState(false);

  async function share(e: MouseEvent<HTMLButtonElement>) {
    if (busy) return;
    const family = getComputedStyle(e.currentTarget).fontFamily;
    const title = t("prayNew.shareTitle");
    const link = shareLink(url);
    setBusy(true);
    try {
      const card = sharesPictures() ? await import("@/lib/share/prayCard").then((m) => m.prayCard({ icon, title, line, family, dir: textDir(locale) })).catch(() => null) : null;
      const went = card ? await shareImage(card, "pray-with-me.png", `${title}. ${line}\n${link}`) : "failed";
      // No picture was made, or the phone has no room to hand one on: the link goes alone.
      if ((went === "failed" || went === "full") && (await shareOut({ title, text: line, url: link })) === "copied") onSay(t("common.linkCopied"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={(e) => void share(e)} aria-busy={busy} data-pray-share="" className="prayer-action tap-press">
      <ShareIcon size={18} />
      {t("common.share")}
    </button>
  );
}
