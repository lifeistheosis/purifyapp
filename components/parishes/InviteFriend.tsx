"use client";

import Link from "next/link";
import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Print } from "@/components/ui/Print";
import { ChevronRight } from "@/components/ui/icons/ChevronRight";
import { Share } from "@/components/ui/icons/Share";
import { openedByTap } from "@/components/ui/openedByTap";
import { carryKey } from "@/lib/art/art";
import { exported } from "@/lib/errors/exported";
import { COME_OPEN, INVITE } from "@/lib/parishes/comeSwitch";
import { INVITE_LOOK, INVITE_STYLE, invitation } from "@/lib/parishes/invite";
import { dayOf } from "@/lib/start/liturgyPlan";

// Loaded on the tap: the page carries no canvas for a reader who never invites.
const PictureSheet = openedByTap(() => import("@/components/share/PictureSheet").then((m) => exported(m, "PictureSheet")));

/**
 * "Come with me on Sunday" on Find a parish: the card under the guide's own, for the one who goes and would bring a
 * friend. It opens the page the invitation is made on (N28); until its words are read, in every build but his own, the
 * picture it was before.
 */
export function InviteFriend() {
  return COME_OPEN ? <InviteDoor /> : <InvitePicture />;
}

/** The card with the church, which comes along into the page it opens. */
function InviteDoor() {
  const { t } = useTranslate();
  return (
    <Link href={INVITE} prefetch={false} data-invite-friend="" className="ui-card ui-row mt-3 max-w-[64ch]">
      <span aria-hidden data-carry={carryKey("parish")} className="tile relative h-[4.5rem] w-[4.5rem] flex-none overflow-hidden rounded-[14px]">
        <Print src="/art/window/parish.v1.webp" />
        {/* eslint-disable-next-line @next/next/no-img-element -- a static export serves files as they are. */}
        <img src="/art/window/parish.v1.webp" alt="" width={264} height={352} decoding="async" className="printed absolute inset-0 h-full w-full object-cover" />
      </span>
      <span className="ui-words">
        {t("invite.title")}
        <small>{t("invite.body")}</small>
      </span>
      <ChevronRight size={18} className="shrink-0 text-quiet rtl:-scale-x-100" />
    </Link>
  );
}

/** The picture sheet on the invitation (lib/parishes/invite.ts); the phone's own share sheet sends it. */
function InvitePicture() {
  const { t, locale } = useTranslate();
  const [sent, setSent] = useState<ReturnType<typeof invitation> | null>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        data-invite-friend=""
        aria-haspopup="dialog"
        onClick={() => {
          // Made on the tap, so the Sunday is the one coming then; the same object after, as the sheet asks.
          setSent(invitation(t, locale, dayOf(new Date())));
          setOpen(true);
        }}
        className="ui-card ui-row mt-3 max-w-[64ch]"
      >
        <span className="min-w-0 flex-1">
          <span className="block font-heading text-body font-semibold leading-[25px] text-ink">{t("invite.title")}</span>
          <span className="mt-1 block font-sans text-ui leading-5 text-quiet">{t("invite.body")}</span>
        </span>
        <Share size={18} className="shrink-0 text-quiet" />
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
