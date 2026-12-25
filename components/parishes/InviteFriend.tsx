"use client";

import dynamic from "next/dynamic";
import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Share } from "@/components/ui/icons/Share";
import { exported } from "@/lib/errors/exported";
import { INVITE_LOOK, INVITE_STYLE, invitation } from "@/lib/parishes/invite";
import { dayOf } from "@/lib/start/liturgyPlan";

// Loaded on the tap: the page carries no canvas for a reader who never invites.
const PictureSheet = dynamic(() => import("@/components/share/PictureSheet").then((m) => exported(m, "PictureSheet")), { ssr: false });

/**
 * "Come with me on Sunday" on Find a parish: the card under the guide's own, for the one who goes and would bring a
 * friend. It opens the picture sheet on the invitation (lib/parishes/invite.ts); the phone's own share sheet sends it.
 */
export function InviteFriend() {
  const { t, locale } = useTranslate();
  const [sent, setSent] = useState<ReturnType<typeof invitation> | null>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        data-invite-friend=""
        data-tour="/parishes"
        aria-haspopup="dialog"
        onClick={() => {
          // Made on the tap, so the Sunday is the one coming then; the same object after, as the sheet asks.
          setSent(invitation(t, locale, dayOf(new Date())));
          setOpen(true);
        }}
        className="theology-tray tap-press mt-3 flex w-full max-w-[64ch] items-center gap-3 rounded-[20px] px-4 py-3.5 text-start"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-serif text-lede font-semibold leading-[25px] text-paper">{t("invite.title")}</span>
          <span className="mt-1 block font-sans text-ui leading-5 text-paper/70">{t("invite.body")}</span>
        </span>
        <Share size={18} className="shrink-0 text-paper/45" />
      </button>
      {sent ? (
        <PictureSheet
          open={open}
          onClose={() => setOpen(false)}
          words={sent.words}
          title={t("invite.sheet")}
          name={t("invite.sheet")}
          caption={sent.caption}
          referenceLabel={t("start.liturgy.ready.day")}
          lead={INVITE_LOOK}
          leadLabel={t("start.liturgy.ready.church")}
          opens={INVITE_STYLE}
          carriesLink
        />
      ) : null}
    </>
  );
}
