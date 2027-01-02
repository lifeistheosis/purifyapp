"use client";

import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { NewPost, type WriteRequest } from "@/components/community/write/NewPost";
import { READERS_WORDS } from "@/components/community/readersWords";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ImageCropSheet } from "@/components/profile/ImageCropSheet";
import { uploadAvatar } from "@/lib/community/client";
import { composeOpening, type ComposeWay } from "@/lib/community/compose";
import { firstWords, waitingPost } from "@/lib/community/leftWords";
import type { PostWriter } from "@/lib/community/newPost";
import type { CommunityPost } from "@/lib/community/types";
import { announcePicture } from "@/lib/profile/myPicture";

import { SayContext, type Me } from "./contexts";

/**
 * The field the reader writes from, and the page it opens (1.8, his note 69 of
 * build 86; 2.1, note 45). One field, on the page's own ground: the reader's
 * face in it, and the words that say what it is for, or the first of their own
 * where a post was begun and not sent. The form itself is a page of its own
 * over the feed (../write/NewPost.tsx), drawn from the first time it is
 * opened. lib/community/compose.ts is what each way in opens on: the field a
 * discussion (a question while Ask a Priest is chosen), and a chapter's Start
 * a conversation a discussion about that chapter.
 *
 * One for each place it writes to (its `key`): what was begun for a group is
 * never in the field of the whole Community.
 */
export function Composer({
  me,
  writer,
  groupId,
  onOpenProfile,
  onPosted,
  onAvatarChanged,
  about,
  onAboutHeard,
  asking,
}: {
  me: NonNullable<Me>;
  /** The reader as a post of theirs shows them (lib/community/newPost.ts). */
  writer: PostWriter;
  /** When set, the post goes to this parish group rather than the public
   *  feed. The route re-checks membership; this only shapes the request. */
  groupId: string | null;
  /** Opens the reader's own profile. Absent until profiles are open, and
   *  then the picture keeps its old job of changing the photo. */
  onOpenProfile?: () => void;
  /** The post stands in the feed from now on. */
  onPosted: (post: CommunityPost) => void;
  onAvatarChanged: (url: string) => void;
  /** A Bible chapter the reader came from ("john/3"), to write about. Asked for once: `onAboutHeard` takes it back. */
  about: string | null;
  onAboutHeard: () => void;
  /** The Ask a Priest tab is open: the page opens on a question. */
  asking: boolean;
}) {
  const { t } = useTranslate();
  const say = useContext(SayContext);
  // The page, and how it was last asked to open.
  const [open, setOpen] = useState(false);
  const [request, setRequest] = useState<WriteRequest | null>(null);
  // Said once after posting: that it is up, to a screen reader, and to everybody that it waits for a moderator.
  const [went, setWent] = useState<"up" | "held" | null>(null);
  const [avatarBusy, setAvatarBusy] = useState(false);
  // A photo being placed before it is saved (ImageCropSheet).
  const [crop, setCrop] = useState<{ file: File; open: boolean } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const closePage = useCallback(() => setOpen(false), []);

  const feed = { inGroup: groupId !== null, asking };
  function show(way: ComposeWay) {
    const opening = composeOpening(way, feed);
    setRequest((r) => ({ ...opening, seq: (r?.seq ?? 0) + 1 }));
    setOpen(true);
    setWent(null);
  }
  // What the field opens on: it asks in the same words, and shows what waits there.
  const opening = composeOpening({ from: "field" }, feed);
  const waiting = waitingPost(me.id, groupId, opening);
  const prompt = t(opening.kind === "question" ? "community.askPrompt" : groupId ? "community.composePromptGroup" : "community.composePrompt");

  // From a chapter's page: the page opens straight on a discussion about that
  // chapter. Adjusted while rendering rather than in an effect, so the first
  // frame is right.
  const [aboutSeen, setAboutSeen] = useState<string | null>(null);
  if (about !== aboutSeen) {
    setAboutSeen(about);
    if (about) show({ from: "chapter", chapter: about });
  }
  useEffect(() => {
    if (about) onAboutHeard();
  }, [about, onAboutHeard]);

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
          <CommunityAvatar name={me.name} url={me.avatar} size={32} decoration={onOpenProfile ? writer.author_decoration : null} now />
        </button>
        <button
          type="button"
          data-compose-open="field"
          onClick={() => flushSync(() => show({ from: "field" }))}
          aria-label={waiting ? `${prompt} ${firstWords(waiting)}` : undefined}
          className="min-h-[52px] min-w-0 flex-1 rounded-[14px] py-2 pe-4 ps-2 text-start font-sans text-body leading-snug text-quiet"
        >
          {waiting ? (
            <span dir="auto" {...READERS_WORDS} data-compose-waiting="" className="line-clamp-2 text-ink">
              {firstWords(waiting)}
            </span>
          ) : (
            prompt
          )}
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
      <p role="status" className="sr-only">
        {went === "up" ? t("writeNew.posted") : ""}
      </p>
      {went === "held" ? (
        <p role="status" className="ui-card ui-line mt-3">
          {t("community.heldNotice")}
        </p>
      ) : null}
      {request ? (
        <NewPost
          open={open}
          request={request}
          uid={me.id}
          writer={writer}
          groupId={groupId}
          onClose={closePage}
          onPosted={(post) => {
            setOpen(false);
            // Kept, and shown to nobody until a moderator looks: said
            // plainly, so the reader does not post it again thinking it was lost.
            setWent(post ? "up" : "held");
            if (post) onPosted(post);
          }}
          onFailed={say}
        />
      ) : null}
    </div>
  );
}
