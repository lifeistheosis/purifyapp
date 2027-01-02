"use client";

import { useCallback, useContext, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { ComposePage, type ComposeRequest } from "@/components/community/ComposePage";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ImageCropSheet } from "@/components/profile/ImageCropSheet";
import type { AuthorMark } from "@/lib/community/authorMark";
import { uploadAvatar } from "@/lib/community/client";
import { composeOpening, type ComposeWay } from "@/lib/community/compose";
import { announcePicture } from "@/lib/profile/myPicture";

import { SayContext, type Me } from "./contexts";

/**
 * The field the reader writes from, and the page it opens (1.8, the owner's
 * pick of r3-24, "B, a page of its own": his note 69). One field, on the
 * page's own ground: the reader's face in it, and the words that say what it
 * is for. The form itself is a page of its own over the feed
 * (components/community/ComposePage.tsx), which keeps the draft when it is
 * closed. lib/community/compose.ts is what each way in opens on: the field a
 * discussion (a question while Ask a Priest is chosen), and a chapter's Start
 * a conversation a discussion about that chapter.
 */
export function Composer({
  me,
  groupId,
  decoration,
  tier,
  onOpenProfile,
  onPosted,
  onAvatarChanged,
  about,
  asking,
}: {
  me: NonNullable<Me>;
  /** When set, the post goes to this parish group rather than the public
   *  feed. The route re-checks membership; this only shapes the request. */
  groupId: string | null;
  /** The reader's Plus frame, so their own picture wears it here too. */
  decoration: string | null;
  /** The Plus or Pro mark the reader shows beside their name. */
  tier: AuthorMark;
  /** Opens the reader's own profile. Absent until profiles are open, and
   *  then the picture keeps its old job of changing the photo. */
  onOpenProfile?: () => void;
  onPosted: () => void;
  onAvatarChanged: (url: string) => void;
  /** A Bible chapter the reader came from ("john/3"), to write about. */
  about: string | null;
  /** The Ask a Priest tab is open: the page opens on a question. */
  asking: boolean;
}) {
  const { t } = useTranslate();
  const say = useContext(SayContext);
  // The page, and how it was last asked to open.
  const [open, setOpen] = useState(false);
  const [request, setRequest] = useState<ComposeRequest>({ kind: "discussion", chapter: null, seq: 0 });
  // Said once after posting: it waits for a moderator.
  const [notice, setNotice] = useState<string | null>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  // A photo being placed before it is saved (ImageCropSheet).
  const [crop, setCrop] = useState<{ file: File; open: boolean } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const closePage = useCallback(() => setOpen(false), []);

  function show(way: ComposeWay) {
    const { kind, chapter } = composeOpening(way, { inGroup: groupId !== null, asking });
    setRequest((r) => ({ kind, chapter, seq: r.seq + 1 }));
    setOpen(true);
    setNotice(null);
  }
  // What the field opens on, so it asks in the same words (a question only outside a group).
  const fieldAsks = composeOpening({ from: "field" }, { inGroup: groupId !== null, asking }).kind === "question";

  // From a chapter's page: the page opens straight on a discussion about that
  // chapter. Adjusted while rendering rather than in an effect, so the first
  // frame is right.
  const [aboutSeen, setAboutSeen] = useState<string | null>(null);
  if (about && about !== aboutSeen) {
    setAboutSeen(about);
    show({ from: "chapter", chapter: about });
  }

  async function changeAvatar(file: File) {
    setAvatarBusy(true);
    const res = await uploadAvatar(file);
    setAvatarBusy(false);
    if (res.ok && res.url) {
      onAvatarChanged(res.url);
      announcePicture(res.url);
    } else say(res.error ?? t("community.photoFailed"));
  }

  // The field is one thing to the eye and two to the finger: the face is the way to the reader's own profile (or, before
  // they have one, to their picture), and the rest opens the page inside the tap, so the page can hand its field the
  // focus there, where a phone raises its keyboard for it.
  return (
    <div data-composer="">
      <div className="flex min-h-[52px] items-center rounded-[14px] bg-fill ps-1">
        <button
          type="button"
          onClick={onOpenProfile ?? (() => fileRef.current?.click())}
          disabled={avatarBusy}
          title={t(onOpenProfile ? "profile.yourProfile" : "community.changePhoto")}
          aria-label={t(onOpenProfile ? "profile.yourProfile" : "community.changePhoto")}
          className="tap-press grid size-11 shrink-0 place-items-center rounded-full"
        >
          <CommunityAvatar name={me.name} url={me.avatar} size={32} decoration={onOpenProfile ? decoration : null} now />
        </button>
        <button
          type="button"
          data-compose-open="field"
          onClick={() => flushSync(() => show({ from: "field" }))}
          className="min-h-[52px] min-w-0 flex-1 rounded-[14px] py-2 pe-4 ps-2 text-start font-sans text-body leading-snug text-quiet"
        >
          {fieldAsks ? t("community.askPrompt") : groupId ? t("community.composePromptGroup") : t("community.composePrompt")}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) setCrop({ file: f, open: true });
            e.target.value = "";
          }}
        />
        <ImageCropSheet
          open={crop?.open ?? false}
          file={crop?.file ?? null}
          shape="avatar"
          onCancel={() => setCrop((c) => (c ? { ...c, open: false } : c))}
          onConfirm={(cropped) => {
            setCrop((c) => (c ? { ...c, open: false } : c));
            void changeAvatar(cropped);
          }}
        />
      </div>
      {notice ? (
        <p role="status" className="ui-card ui-line mt-3">
          {notice}
        </p>
      ) : null}
      <ComposePage
        open={open}
        request={request}
        me={me}
        groupId={groupId}
        decoration={decoration}
        tier={tier}
        onClose={closePage}
        onPosted={(held) => {
          setOpen(false);
          // Kept, and shown to nobody until a moderator looks: say so
          // plainly, so the reader does not post it again thinking it was lost.
          setNotice(held ? t("community.heldNotice") : null);
          onPosted();
        }}
      />
    </div>
  );
}
