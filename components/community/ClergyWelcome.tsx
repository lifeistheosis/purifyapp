"use client";

import Link from "next/link";
import type { MouseEvent, ReactNode } from "react";

import { ClergySeal } from "@/components/community/ClergySeal";
import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChatBubble } from "@/components/ui/icons/ChatBubble";
import { Clock } from "@/components/ui/icons/Clock";
import { Close } from "@/components/ui/icons/Close";
import { Pen } from "@/components/ui/icons/Pen";
import { Sheet } from "@/components/ui/Sheet";
import { ASK_HREF } from "@/lib/community/halves";
import { SUPPORT_EMAIL } from "@/lib/legal/entity";
import { clergyLabelKey, type ClergyMark } from "@/lib/profile/clergy";

/**
 * A priest's welcome, once, the first time they open Purify after the team verifies them (his word, 2026-12-23:
 * "whenever I accept them ... they get a pop-up explaining what their account now is available to do ... For more info,
 * reach us here"; docs/plans/v2.1/priest-welcome/README.md). Until now accepting someone told them nothing.
 *
 * It opens on themselves as readers now see them, then says what they can do, and that nothing is asked of them.
 * "Father" is for a priest alone: a bishop, a deacon and a monastic are each addressed otherwise, so they are welcomed
 * by no title rather than by a wrong one. Its foot and its button are the request sheet's own
 * (components/community/profile/ClergyRequestCard.tsx), the last window they met.
 *
 * Drawn for his yes and given it the same day ("yes build it like this"). ./ClergyWelcomeHost.tsx decides when it opens;
 * the email of the same words goes the moment they are accepted (lib/email/accountEvents.ts, scheduleClergyVerified).
 * He can look at it at any time in the admin (app/admin/clergy-welcome-preview).
 */
export function ClergyWelcome({
  open,
  name,
  photo = null,
  mark,
  serves,
  onOpenQuestions,
  onClose,
}: {
  open: boolean;
  name: string;
  photo?: string | null;
  mark: ClergyMark;
  /** Where they serve, as their profile now says it: the parish or monastery, then the jurisdiction. */
  serves: readonly string[];
  /** The button was tapped: it leads to Ask a Priest, in Community. */
  onOpenQuestions: (e: MouseEvent<HTMLAnchorElement>) => void;
  onClose: () => void;
}) {
  const { t } = useTranslate();
  const title = t(mark === "priest" ? "clergy.welcome.father" : "clergy.welcome.title");
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      header={
        <div className="flex items-start justify-between gap-3 px-4">
          <p className="min-w-0 py-1.5 font-sans text-[24px] font-semibold leading-8 text-paper">{title}</p>
          <button type="button" aria-label={t("common.close")} onClick={onClose} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-pill text-paper/65 hover:text-paper">
            <Close size={16} />
          </button>
        </div>
      }
      desktop
      openFull
      // The sheet keeps room for a scroll bar (.scrollbar-panel, app/globals.css); given back here, so the card ends
      // where the button under it does.
      bodyClassName="[scrollbar-gutter:auto]!"
      foot={
        <div className="px-4 pb-2 pt-2.5">
          <Link href={ASK_HREF} onClick={onOpenQuestions} className="inline-flex min-h-12 w-full items-center justify-center rounded-pill bg-paper px-5 text-center font-sans text-ui font-semibold text-night">
            {t("clergy.welcome.go")}
          </Link>
          <p className="mt-1 flex flex-wrap items-center justify-center gap-x-1.5 font-sans text-detail text-paper/70">
            {t("clergy.welcome.help")}
            <a href={`mailto:${SUPPORT_EMAIL}`} className="inline-flex min-h-11 items-center font-semibold text-paper underline decoration-paper/35 underline-offset-4">
              {SUPPORT_EMAIL}
            </a>
          </p>
        </div>
      }
    >
      <div className="pb-2" data-clergy-welcome>
        <p className="font-sans text-ui text-paper/75">{t("clergy.welcome.lead")}</p>
        <div className="mt-4 flex items-center gap-4 rounded-2xl border border-paper/12 bg-paper/[0.04] p-4">
          <CommunityAvatar name={name} url={photo} size={56} />
          <div className="min-w-0">
            <p className="flex items-center gap-2 font-sans text-[18px] font-semibold leading-6 text-paper">
              <span className="min-w-0 [overflow-wrap:anywhere]">{name}</span>
              <ClergySeal mark={mark} size={20} />
            </p>
            <p className="mt-0.5 font-sans text-detail text-paper/85">{t(clergyLabelKey(mark))}</p>
            {serves.map((place) => (
              <p key={place} className="mt-0.5 font-sans text-detail text-paper/70">
                {place}
              </p>
            ))}
          </div>
        </div>
        {/* The face is set here because the app's own h3 is set in its serif, past any class (app/globals.css). */}
        <h3 className="mt-6 text-ui text-paper" style={{ fontFamily: "var(--font-sans)", fontWeight: 600 }}>
          {t("clergy.welcome.can")}
        </h3>
        <ul className="mt-1">
          <Can icon={<ChatBubble size={20} />} name={t("community.askAPriest")} line={t("clergy.welcome.answer")} />
          <Can icon={<Pen size={20} />} name={t("nav.community")} line={t("clergy.welcome.post")} />
          <Can icon={<Clock size={20} />} name={t("clergy.welcome.time")} line={t("clergy.welcome.timeLine")} />
        </ul>
      </div>
    </Sheet>
  );
}

function Can({ icon, name, line }: { icon: ReactNode; name: string; line: string }) {
  return (
    <li className="flex items-start gap-4 py-2.5">
      <span aria-hidden className="mt-0.5 shrink-0 text-paper/80">
        {icon}
      </span>
      <span className="min-w-0">
        <span className="block font-sans text-ui font-medium text-paper">{name}</span>
        <span className="mt-0.5 block text-pretty font-sans text-detail leading-[1.5] text-paper/70">{line}</span>
      </span>
    </li>
  );
}
