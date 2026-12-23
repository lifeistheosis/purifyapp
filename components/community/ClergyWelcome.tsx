"use client";

import type { ReactNode } from "react";

import { ClergySeal } from "@/components/community/ClergySeal";
import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ChatBubble } from "@/components/ui/icons/ChatBubble";
import { Clock } from "@/components/ui/icons/Clock";
import { Close } from "@/components/ui/icons/Close";
import { Pen } from "@/components/ui/icons/Pen";
import { Sheet } from "@/components/ui/Sheet";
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
 * DRAWN FOR HIS YES (app/admin/clergy-welcome-preview). Shown to nobody yet: at his yes its words move into the app's
 * messages, Ask a Priest opens as soon as one priest is verified, and the email of the same words goes with it
 * (lib/email/templates/account.ts, clergyVerifiedEmail).
 */

export const CLERGY_WELCOME_WORDS = {
  title: (mark: ClergyMark) => (mark === "priest" ? "Welcome, Father" : "Welcome"),
  lead: "You are verified. This is how readers see you.",
  can: "What you can do now",
  answer: "Answer readers. Your answer stands first.",
  community: "Community",
  post: "Your posts and replies carry the seal too.",
  time: "In your own time",
  timeLine: "Answer when you can. Nothing is expected of you.",
  go: "Open Ask a Priest",
  help: "Need anything?",
};
const SUPPORT = "support@purifyapp.net";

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
  /** Ask a Priest, in Community. */
  onOpenQuestions: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslate();
  const w = CLERGY_WELCOME_WORDS;
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={w.title(mark)}
      header={
        <div className="flex items-start justify-between gap-3 px-4">
          <p className="min-w-0 pt-1.5 font-sans text-[24px] font-semibold leading-8 text-paper">{w.title(mark)}</p>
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
          <button type="button" onClick={onOpenQuestions} className="inline-flex min-h-12 w-full items-center justify-center rounded-pill bg-paper px-5 font-sans text-ui font-semibold text-night">
            {w.go}
          </button>
          <p className="mt-1 flex flex-wrap items-center justify-center gap-x-1.5 font-sans text-detail text-paper/70">
            {w.help}
            <a href={`mailto:${SUPPORT}`} className="inline-flex min-h-11 items-center font-semibold text-paper underline decoration-paper/35 underline-offset-4">
              {SUPPORT}
            </a>
          </p>
        </div>
      }
    >
      <div className="pb-2" data-clergy-welcome>
        <p className="font-sans text-ui text-paper/75">{w.lead}</p>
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
          {w.can}
        </h3>
        <ul className="mt-1">
          <Can icon={<ChatBubble size={20} />} name={t("community.askAPriest")} line={w.answer} />
          <Can icon={<Pen size={20} />} name={w.community} line={w.post} />
          <Can icon={<Clock size={20} />} name={w.time} line={w.timeLine} />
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
