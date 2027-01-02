"use client";

import { useRef, useState } from "react";

import { MentionField } from "@/components/community/MentionField";
import { editRefusalKey } from "@/components/community/feed/useThread";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { editCommunityPost, type SavedPost } from "@/lib/community/client";
import type { CommunityPost } from "@/lib/community/types";

import { WriteLayer } from "./WriteLayer";

/**
 * A post of the reader's own, open to be changed on the page it was written on
 * (1.9, build 95 note 10, a reader's ask: "We should have the ability to
 * remove or edit our comments under replies and posts"). A discussion's title
 * and words, or the words a shared line was given; the line itself is
 * Purify's, from the library, and is shown and not changed.
 *
 * Drawn anew each time it is opened (the caller's `key`), so its fields start
 * as the post stands: an edit that was left is not there the next time.
 */
export function EditPost({ post, open, onSaved, onClose }: { post: CommunityPost; open: boolean; onSaved: (postId: string, saved: SavedPost) => void; onClose: () => void }) {
  const { t } = useTranslate();
  const share = post.kind !== "discussion";
  const [title, setTitle] = useState(post.title ?? "");
  const [body, setBody] = useState(post.body ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [asking, setAsking] = useState(false);
  const words = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);

  const now = { title: title.trim(), body: body.trim() };
  const changed = now.body !== (post.body ?? "").trim() || (!share && now.title !== (post.title ?? "").trim());
  const canSave = !busy && changed && (share || now.body.length >= 2);

  async function save(confirmFiltered = false) {
    if (busy) return;
    setBusy(true);
    setError(null);
    const res = await editCommunityPost(post.id, { ...(share ? {} : { title: now.title || null }), body: now.body || null, confirmFiltered });
    setBusy(false);
    setAsking(false);
    if (res.ok) {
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
      title={t("common.edit")}
      send={t("common.save")}
      canSend={canSave}
      onSend={() => void save()}
      onClose={onClose}
      asking={asking}
      first={words}
      error={error}
    >
      {share ? (
        <figure className="ui-card mb-3">
          <blockquote className="post-words !font-serif" dir="auto">
            {post.quote_text}
          </blockquote>
          <figcaption className="ui-line mt-2">{post.quote_source}</figcaption>
        </figure>
      ) : (
        <input
          dir="auto"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={160}
          aria-label={t("community.titlePlaceholder")}
          placeholder={t("community.titlePlaceholder")}
          className="write-title"
        />
      )}
      <MentionField
        as="textarea"
        fieldRef={words}
        value={body}
        onChange={setBody}
        rows={4}
        maxLength={4000}
        placeholder={t(share ? "community.reflectionPlaceholder" : "community.bodyPlaceholder")}
        className="write-words"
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
