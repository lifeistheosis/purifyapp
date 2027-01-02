"use client";

import { useRef, useState } from "react";

import { MentionField } from "@/components/community/MentionField";
import { editRefusalKey } from "@/components/community/feed/useThread";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { editCommunityPost, type SavedPost } from "@/lib/community/client";
import { keepEdit, leftEdit } from "@/lib/community/leftWords";
import type { CommunityPost } from "@/lib/community/types";

import { LineCard } from "./LineCard";
import { TitleField } from "./TitleField";
import { WriteLayer } from "./WriteLayer";

/**
 * A post of the reader's own, open to be changed on the page it was written on
 * (1.9, build 95 note 10, a reader's ask: "We should have the ability to
 * remove or edit our comments under replies and posts"). A discussion's title
 * and words, or the words a shared line was given; the line itself is
 * Purify's, from the library, and is shown and not changed.
 *
 * A change that was not saved is not lost (2.1, note 45; the check of Android
 * 130, find 2: it was gone with the page's X, and nothing asked): it waits on
 * the device (lib/community/leftWords.ts), the page says so as it goes
 * (`onLeft`), and it is there the next time the post is opened to be changed,
 * with the way back to what the post says.
 *
 * Drawn anew each time it is opened (the caller's `key`), so its fields start
 * as the post stands, or as its change was left.
 */
export function EditPost({
  uid,
  post,
  open,
  onSaved,
  onClose,
  onLeft,
}: {
  /** Whose words these are. */
  uid: string;
  post: CommunityPost;
  open: boolean;
  onSaved: (postId: string, saved: SavedPost) => void;
  onClose: () => void;
  /** Closed with a change that is not saved. */
  onLeft: () => void;
}) {
  const { t } = useTranslate();
  const share = post.kind !== "discussion";
  const says = { title: post.title ?? "", body: post.body ?? "" };
  // Opened on a change that was left here, and not given up since.
  const [found, setFound] = useState(() => leftEdit(uid, post));
  const [now, setNow] = useState(() => (found ? { title: found.title, body: found.body } : says));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const words = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);

  const changed = (v: { title: string; body: string }) => v.body.trim() !== says.body.trim() || (!share && v.title.trim() !== says.title.trim());
  const canSave = !busy && changed(now) && (share || now.body.trim().length >= 2);

  function change(next: Partial<typeof now>) {
    const v = { ...now, ...next };
    setNow(v);
    keepEdit(uid, post, changed(v) ? v : null);
  }

  function giveUp() {
    setNow(says);
    setFound(null);
    setError(null);
    keepEdit(uid, post, null);
  }

  function leave() {
    if (changed(now)) onLeft();
    onClose();
  }

  async function save(confirmFiltered = false) {
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await editCommunityPost(post.id, { ...(share ? {} : { title: now.title.trim() || null }), body: now.body.trim() || null, confirmFiltered });
    setBusy(false);
    setAsking(false);
    if (res.ok) {
      keepEdit(uid, post, null);
      if (res.saved) onSaved(post.id, res.saved);
      onClose();
      return;
    }
    // The word filter would mask some of it: asked before it is saved.
    if (res.code === "filtered") setAsking(true);
    else setError(t(editRefusalKey(res.code), { count: res.limit ?? 0 }));
  }

  return (
    <WriteLayer
      open={open}
      label={t("common.edit")}
      title={t("common.edit")}
      send={t("common.save")}
      canSend={canSave}
      onSend={() => void save()}
      onClose={leave}
      asking={asking}
      first={words}
      error={error}
    >
      <div inert={!found} data-open={found ? "" : undefined} className="book-fold">
        <div>
          <div data-edit-left="" className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pb-3">
            <p className="ui-line">{t("writeNew.changesKept")}</p>
            <button type="button" onClick={giveUp} className="ui-quiet ui-small hit-44 tap-press">
              {t("community.discard")}
            </button>
          </div>
        </div>
      </div>
      {share ? (
        <LineCard text={post.quote_text} source={post.quote_source} />
      ) : (
        <TitleField value={now.title} onChange={(title) => change({ title })} placeholder={t("community.titlePlaceholder")} words={words} />
      )}
      <MentionField
        as="textarea"
        grow
        fieldRef={words}
        value={now.body}
        onChange={(body) => change({ body })}
        rows={4}
        maxLength={4000}
        label={t(share ? "community.reflectionPlaceholder" : "community.bodyPlaceholder")}
        placeholder={t(share ? "community.reflectionPlaceholder" : "community.bodyPlaceholder")}
        className={share ? "write-words mt-2" : "write-words"}
      />
      <ConfirmDialog
        open={asking}
        title={t("community.filteredTitle")}
        description={t("community.filteredBodyEdit")}
        confirmLabel={t("community.filteredSave")}
        cancelLabel={t("community.filteredEdit")}
        pending={busy}
        onConfirm={() => void save(true)}
        onCancel={() => setAsking(false)}
      />
    </WriteLayer>
  );
}
