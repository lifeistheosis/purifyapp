"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { ActionMenu, type ActionMenuItem } from "@/components/community/ActionMenu";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  blockCommunityAuthor,
  deleteCommunityPost,
  muteCommunityAuthor,
  notDoneKey,
  pinCommunityPost,
  reportCommunityItem,
  tagCommunityPost,
} from "@/lib/community/client";
import type { PostPatch } from "@/lib/community/patches";
import { postHref } from "@/lib/community/postAddress";
import type { CommunityPost } from "@/lib/community/types";

import { ProfileOpenerContext, SayContext, SignInAskContext, StandingContext } from "./contexts";
import { writerSeed } from "./Writer";

/**
 * What a reader can do with a post, held once for the whole of Community
 * (2.1, note 44). Each of the fifty cards carried its own five dialogs, its
 * own state for each and its own error line; a card is now its words, and its
 * menu asks here. What fails is said in the app's own line at the foot of the
 * screen, so no card grows for it.
 */
type Doings = {
  signedIn: boolean;
  reported: ReadonlySet<string>;
  muted: ReadonlySet<string>;
  blocked: ReadonlySet<string>;
  /** `pin:<id>` and the rest, while one is on its way. */
  busy: ReadonlySet<string>;
  report: (post: CommunityPost) => void;
  mute: (post: CommunityPost) => void;
  askBlock: (post: CommunityPost) => void;
  askDelete: (post: CommunityPost) => void;
  edit: (post: CommunityPost) => void;
  pin: (post: CommunityPost, on: boolean) => void;
  tag: (post: CommunityPost, on: boolean) => void;
};

const DoingsContext = createContext<Doings | null>(null);

const NONE: ReadonlySet<string> = new Set();
const withIt = (set: ReadonlySet<string>, id: string, on: boolean): ReadonlySet<string> => {
  if (set.has(id) === on) return set;
  const next = new Set(set);
  if (on) next.add(id);
  else next.delete(id);
  return next;
};

export function DoingsProvider({
  signedIn,
  signedOut,
  onPatch,
  onDeleted,
  onTagged,
  onEdit,
  onChanged,
  children,
}: {
  signedIn: boolean;
  /** It is known that nobody is signed in. */
  signedOut: boolean;
  /** What was just changed in a post, until the feed says so itself. */
  onPatch: (postId: string, patch: PostPatch) => void;
  /** The reader deleted it and nobody had replied: it leaves the screen at once. */
  onDeleted: (postId: string) => void;
  onTagged: (postId: string, on: boolean) => void;
  onEdit: (post: CommunityPost) => void;
  /** Read the feed again: something in it changed on the server. */
  onChanged: () => void;
  children: ReactNode;
}) {
  const { t } = useTranslate();
  const say = useContext(SayContext);
  const [reported, setReported] = useState(NONE);
  const [muted, setMuted] = useState(NONE);
  const [blocked, setBlocked] = useState(NONE);
  const [busy, setBusy] = useState(NONE);
  // What is being asked about. Kept while its dialog goes, so its words do not change on the way out.
  const [asking, setAsking] = useState<{ what: "block" | "delete"; post: CommunityPost; open: boolean } | null>(null);
  const closeAsk = useCallback(() => setAsking((a) => (a ? { ...a, open: false } : a)), []);

  // The newest of what was handed in, for the doings below to keep one identity.
  const now = useRef({ onPatch, onDeleted, onTagged, onEdit, onChanged, say, t });
  useEffect(() => {
    now.current = { onPatch, onDeleted, onTagged, onEdit, onChanged, say, t };
  });

  const acts = useMemo(() => {
    const turn = (key: string, on: boolean) => setBusy((s) => withIt(s, key, on));
    return {
      // Shown as done at once, and undone with its reason if it did not send: left on "Reported", a reader believed a
      // report was filed that was not.
      report: async (post: CommunityPost) => {
        setReported((s) => withIt(s, post.id, true));
        const res = await reportCommunityItem({ postId: post.id });
        if (res.ok) return;
        setReported((s) => withIt(s, post.id, false));
        now.current.say(now.current.t(notDoneKey(res, "community.reportFailed")));
      },
      // Quieter than a block: their posts leave this reader's feed, their replies fold, and nothing asks first,
      // because it is undone as easily.
      mute: async (post: CommunityPost) => {
        setMuted((s) => withIt(s, post.id, true));
        const res = await muteCommunityAuthor({ postId: post.id });
        if (res.ok) return now.current.onChanged();
        setMuted((s) => withIt(s, post.id, false));
        now.current.say(now.current.t(notDoneKey(res, "community.muteFailed")));
      },
      block: async (post: CommunityPost) => {
        setBlocked((s) => withIt(s, post.id, true));
        const res = await blockCommunityAuthor({ postId: post.id });
        // The block is applied as the feed is read, so every post of theirs goes in the same beat.
        if (res.ok) return now.current.onChanged();
        setBlocked((s) => withIt(s, post.id, false));
        now.current.say(now.current.t(notDoneKey(res, "community.blockFailed")));
      },
      remove: async (post: CommunityPost) => {
        turn(`delete:${post.id}`, true);
        const res = await deleteCommunityPost(post.id);
        turn(`delete:${post.id}`, false);
        if (!res.ok) {
          now.current.say(now.current.t(notDoneKey(res, "community.deleteFailed")));
          return;
        }
        // Others had replied: it stays, as "Removed by its author", with their replies under it. Nobody had: it goes.
        if (res.outcome === "withdrawn") now.current.onPatch(post.id, { withdrawn: true });
        else now.current.onDeleted(post.id);
        now.current.onChanged();
      },
      pin: async (post: CommunityPost, on: boolean) => {
        turn(`pin:${post.id}`, true);
        const res = await pinCommunityPost({ postId: post.id, pin: on });
        turn(`pin:${post.id}`, false);
        if (res.ok) {
          now.current.onPatch(post.id, { pin: on ? new Date().toISOString() : null });
          now.current.onChanged();
        } else now.current.say(now.current.t(res.code === "pins_full" ? "community.pinsFull" : notDoneKey(res, "community.pinFailed")));
      },
      tag: async (post: CommunityPost, on: boolean) => {
        turn(`tag:${post.id}`, true);
        const res = await tagCommunityPost({ postId: post.id, tag: on });
        turn(`tag:${post.id}`, false);
        if (res.ok) now.current.onTagged(post.id, on);
        else now.current.say(now.current.t(notDoneKey(res, "community.tagFailed")));
      },
    };
  }, []);

  const value = useMemo<Doings>(
    () => ({
      signedIn,
      reported,
      muted,
      blocked,
      busy,
      report: (post) => void acts.report(post),
      mute: (post) => void acts.mute(post),
      askBlock: (post) => setAsking({ what: "block", post, open: true }),
      askDelete: (post) => setAsking({ what: "delete", post, open: true }),
      edit: (post) => now.current.onEdit(post),
      pin: (post, on) => void acts.pin(post, on),
      tag: (post, on) => void acts.tag(post, on),
    }),
    [signedIn, reported, muted, blocked, busy, acts],
  );

  // Back from signing in, they are at the post they pressed it on.
  const askSignIn = useMemo(
    () =>
      signedOut
        ? (postId?: string) =>
            say(t("community.signInToReact"), {
              label: t("community.signIn"),
              href: `/signin?next=${encodeURIComponent(postId ? postHref(postId) : window.location.pathname + window.location.search)}`,
            })
        : null,
    [signedOut, say, t],
  );

  return (
    <DoingsContext.Provider value={value}>
      <SignInAskContext.Provider value={askSignIn}>{children}</SignInAskContext.Provider>
      {/* Blocking asks first: it used to fire on one tap, from a pill beside Report, and a reader wrote "i accidentally
          blocked patryk" (2026-08-31). Deleting asks too. */}
      <ConfirmDialog
        open={asking?.what === "block" && asking.open}
        title={t("community.blockConfirmTitle", { name: asking?.post.author_name ?? "" })}
        description={t("community.blockConfirmBody")}
        confirmLabel={t("community.block")}
        cancelLabel={t("common.cancel")}
        destructive
        onConfirm={() => {
          closeAsk();
          if (asking) void acts.block(asking.post);
        }}
        onCancel={closeAsk}
      />
      <ConfirmDialog
        open={asking?.what === "delete" && asking.open}
        title={t("community.deleteConfirmTitle")}
        description={t("community.deleteConfirmBody")}
        confirmLabel={t("community.delete")}
        cancelLabel={t("common.cancel")}
        destructive
        onConfirm={() => {
          closeAsk();
          if (asking) void acts.remove(asking.post);
        }}
        onCancel={closeAsk}
      />
    </DoingsContext.Provider>
  );
}

/**
 * A post's ··· menu. It reads the doings and the reader's standing for itself,
 * so Pin, Tag and "Reported" come to it without its card being drawn again.
 */
export function PostMenu({ post, mine, tagged, className }: { post: CommunityPost; mine: boolean; tagged: boolean; className?: string }) {
  const { t } = useTranslate();
  const opener = useContext(ProfileOpenerContext);
  const { staff, owner } = useContext(StandingContext);
  const doings = useContext(DoingsContext);
  // "Removed by its author": nothing of anyone's is left to act on, so no menu at all.
  if (!doings || post.removed_by_author) return null;
  const items: ActionMenuItem[] = [];
  const seed = writerSeed(post);
  if (seed) items.push({ label: t("community.viewProfile"), onSelect: () => opener?.open(seed.handle, seed) });
  // Moderators and admins pin a post to the top as an announcement, and unpin it (his word, 2026-12-08). Nobody else is
  // shown it, and the server refuses anyone else. The day's feast thread pins itself.
  if (staff && post.category !== "feast") {
    const pinned = Boolean(post.pinned_at);
    items.push({ label: t(pinned ? "community.unpin" : "community.pin"), onSelect: () => doings.pin(post, !pinned), disabled: doings.busy.has(`pin:${post.id}`) });
  }
  // The owner tags a post for Claude to read and act on (his word, 2026-12-09).
  if (owner) items.push({ label: t(tagged ? "community.untag" : "community.tag"), onSelect: () => doings.tag(post, !tagged), disabled: doings.busy.has(`tag:${post.id}`) });
  if (mine) {
    const going = doings.busy.has(`delete:${post.id}`);
    items.push({ label: t("common.edit"), onSelect: () => doings.edit(post), disabled: going });
    items.push({ label: t("community.delete"), onSelect: () => doings.askDelete(post), danger: true, disabled: going });
  } else if (doings.signedIn) {
    // Both want an account: an anonymous report cannot be weighed or rate-limited, and a block has to belong to
    // somebody to be applied. App Review guideline 1.2 asks for both.
    const reported = doings.reported.has(post.id);
    const muted = doings.muted.has(post.id);
    const blocked = doings.blocked.has(post.id);
    items.push({ label: t(reported ? "community.reported" : "community.report"), onSelect: () => doings.report(post), disabled: reported });
    items.push({ label: t(muted ? "community.muted" : "community.mute"), onSelect: () => doings.mute(post), disabled: muted });
    items.push({ label: t(blocked ? "community.blocked" : "community.block"), onSelect: () => doings.askBlock(post), danger: true, disabled: blocked });
  }
  return <ActionMenu className={className} label={t("community.postActions")} items={items} />;
}
