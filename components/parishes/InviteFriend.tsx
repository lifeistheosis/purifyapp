"use client";

import Link from "next/link";
import { useState } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { Print } from "@/components/ui/Print";
import { openedByTap } from "@/components/ui/openedByTap";
import { carryKey } from "@/lib/art/art";
import { exported } from "@/lib/errors/exported";
import { COME_OPEN, INVITE } from "@/lib/parishes/comeSwitch";
import { INVITE_LOOK, INVITE_STYLE, invitation } from "@/lib/parishes/invite";
import { dayOf } from "@/lib/start/liturgyPlan";

// Loaded on the tap: the page carries no canvas for a reader who never invites.
const PictureSheet = openedByTap(() => import("@/components/share/PictureSheet").then((m) => exported(m, "PictureSheet")));

/**
 * "Come with me on Sunday" on Find a parish: the door beside the guide's own, for the one who goes and would bring a
 * friend. It opens the page the invitation is made on (N28); until its words are read, in every build but his own, the
 * picture it was before.
 */
export function InviteFriend() {
  return COME_OPEN ? <InviteDoor /> : <InvitePicture />;
}

/** Its church comes along into the page it opens. */
function InviteDoor() {
  return (
    <Link href={INVITE} prefetch={false} data-invite-friend="" className="parish-door press-card">
      <DoorFace carry={carryKey("parish")} />
    </Link>
  );
}

/** What the door shows either way: our church by night, and its name. */
function DoorFace({ carry }: { carry?: string }) {
  const { t } = useTranslate();
  return (
    <>
      <span aria-hidden data-carry={carry} className="tile">
        <Print src="/art/window/parish.v1.webp" />
        {/* eslint-disable-next-line @next/next/no-img-element -- a static export serves files as they are. */}
        <img src="/art/window/parish.v1.webp" alt="" width={264} height={352} decoding="async" className="printed" />
      </span>
      <span className="min-w-0">{t("invite.title")}</span>
    </>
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
        className="parish-door press-card"
      >
        <DoorFace />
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
