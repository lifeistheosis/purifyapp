"use client";

import { memo, useContext, useState } from "react";

import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { ReactionButtons } from "@/components/community/ReactionButtons";
import { READERS_WORDS } from "@/components/community/readersWords";
import { ReplyMenu } from "@/components/community/ReplyMenu";
import { ResponseButtons } from "@/components/community/ResponseButtons";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import type { OwnMarks } from "@/lib/community/feedMemory";
import { replyAnchorId } from "@/lib/community/postAddress";
import type { ReactionState } from "@/lib/community/reactions";
import { shortTime } from "@/lib/community/relativeTime";
import { countsOf, type ResponseKind } from "@/lib/community/responses";
import type { Unsent } from "@/lib/community/leftWords";
import type { CommunityReply } from "@/lib/community/types";

import { ProfileOpenerContext, SayContext, type Me } from "./contexts";
import { Facts } from "./Facts";
import type { Thread } from "./useThread";
import { AuthorButton, WriterName, writerSeed } from "./Writer";
import { MentionText } from "./words";

/** A stable empty list, so a reply nobody answered keeps one identity across renders. */
const NO_KINDS: ResponseKind[] = [];

/**
 * A post's replies, on the page's own ground: no boxes, no lines, each one a
 * face, a name and its words, with room between. In a question what verified
 * clergy said stands first, in a card of its own. The reader's own that are on
 * their way, or did not go, stand at its end whatever became of the rest: one
 * that did not go was nowhere while the thread was still being read (the
 * check of Android 130, find 3).
 */
export function Replies({
  thread,
  waiting,
  question,
  me,
  own,
  closed,
  lit,
}: {
  thread: Thread;
  /** How many to hold a place for while they are read. */
  waiting: number;
  question: boolean;
  me: Me;
  own: OwnMarks;
  /** The post was taken down by its writer: nobody answers it any more. */
  closed: boolean;
  /** The reply a notice brought the reader to, while it is lit. */
  lit: string | null;
}) {
  const { t } = useTranslate();
  const say = useContext(SayContext);
  const [deleting, setDeleting] = useState<{ id: string; open: boolean } | null>(null);
  const closeAsk = () => setDeleting((d) => (d ? { ...d, open: false } : d));

  const { state, replies, pending } = thread;
  // As many rows as the post says it has, three at most, so what stands in for the thread is near its size.
  const places = state === "waiting" ? Math.min(Math.max(waiting, 0), 3) : 0;
  if (state === "waiting" && places + pending.length === 0) return null;
  return (
    <div className="grid gap-6" data-replies={state === "ok" ? "" : undefined} {...(places ? { "aria-busy": true, "aria-label": t("community.loadingReplies") } : null)}>
      {state === "waiting" ? (
        Array.from({ length: places }, (_, i) => <ReplyWaiting key={i} />)
      ) : state === "failed" ? (
        <div className="ui-card text-center">
          <p className="ui-line">{t("community.repliesFailed")}</p>
          <button type="button" onClick={thread.retry} className="ui-quiet mt-3">
            {t("community.tryAgain")}
          </button>
        </div>
      ) : replies.length + pending.length === 0 ? (
        <p className="ui-line">{t("communityNew.noReplies")}</p>
      ) : (
        replies.map((r) => (
          <ReplyRow
            key={r.id}
            reply={r}
            question={question}
            signedIn={me !== null}
            mine={own.replies.has(r.id) || thread.sent.has(r.id)}
            myReaction={own.replyReactions[r.id] ?? null}
            myResponses={own.replyResponses[r.id] ?? NO_KINDS}
            busy={thread.busy}
            lit={lit === r.id}
            onAnswer={me && !closed ? thread.answer : null}
            onEdit={thread.startEdit}
            onDelete={(id) => setDeleting({ id, open: true })}
          />
        ))
      )}
      {pending.map((p) => (
        <PendingRow key={p.id} p={p} me={me} busy={thread.busy} onResend={thread.resend} onDiscard={thread.discard} />
      ))}
      <ConfirmDialog
        open={deleting?.open ?? false}
        title={t("community.deleteReplyConfirmTitle")}
        description={t("community.deleteConfirmBody")}
        confirmLabel={t("community.delete")}
        cancelLabel={t("common.cancel")}
        destructive
        onConfirm={() => {
          closeAsk();
          if (deleting) void thread.remove(deleting.id).then((why) => (why ? say(why) : undefined));
        }}
        onCancel={closeAsk}
      />
    </div>
  );
}

const ReplyRow = memo(function ReplyRow({
  reply: r,
  question,
  signedIn,
  mine,
  myReaction,
  myResponses,
  busy,
  lit,
  onAnswer,
  onEdit,
  onDelete,
}: {
  reply: CommunityReply;
  question: boolean;
  signedIn: boolean;
  mine: boolean;
  myReaction: ReactionState;
  myResponses: readonly ResponseKind[];
  busy: boolean;
  lit: boolean;
  /** Null where nobody can answer: signed out, or under a post its writer took down. */
  onAnswer: ((reply: CommunityReply) => void) | null;
  onEdit: (reply: CommunityReply) => void;
  onDelete: (id: string) => void;
}) {
  const { t, locale } = useTranslate();
  const opener = useContext(ProfileOpenerContext);
  const say = useContext(SayContext);
  const [opened, setOpened] = useState(false);

  if (r.removed_by_author) {
    // Deleted after someone answered: its place kept, so the answer after it still reads, with nothing of it or of its
    // writer (lib/community/withdrawn.ts). It starts where a reply's words start.
    return (
      <p id={replyAnchorId(r.id)} className="ui-line scroll-mt-28 ps-11">
        <Facts of={[t("community.removedByAuthor"), shortTime(r.created_at, locale)]} />
      </p>
    );
  }
  if (r.author_muted && !opened) {
    return (
      <button type="button" onClick={() => setOpened(true)} className="ui-quiet justify-self-start">
        {t("community.mutedReply")}
      </button>
    );
  }
  const seed = writerSeed(r);
  const clergyAnswer = question && Boolean(r.author_clergy);
  return (
    <div id={replyAnchorId(r.id)} data-reply="" data-lit={lit ? "" : undefined} className={cn("reply-row scroll-mt-28", clergyAnswer && "ui-card")}>
      {clergyAnswer ? (
        // Said in words; the seal is the name's own, under it.
        <p className="ui-line mb-3 font-semibold">{t("community.clergyAnswer")}</p>
      ) : null}
      <div className="flex items-start gap-3">
        <AuthorButton seed={seed} decorative className="hit-44 shrink-0 rounded-full">
          <CommunityAvatar name={r.author_name} url={r.author_avatar} size={32} decoration={r.author_decoration} now />
        </AuthorButton>
        <div className="min-w-0 flex-1">
          <p className="ui-line flex flex-wrap items-center gap-x-1.5 !leading-[1.35]">
            <WriterName of={r} seed={seed} seal={14} className="!text-ink" />
            <span>
              <Facts of={[shortTime(r.created_at, locale), r.edited_at ? t("community.edited") : null]} />
            </span>
          </p>
          <p dir="auto" {...READERS_WORDS} className="post-words mt-1">
            <MentionText text={r.body} links={Boolean(r.author_staff)} />
          </p>
          <div className="post-actions mt-1 flex items-center">
            <ReactionButtons replyId={r.id} likeCount={r.like_count ?? 0} dislikeCount={r.dislike_count ?? 0} mine={myReaction} canReact={signedIn} size="reply" />
            <ResponseButtons replyId={r.id} counts={countsOf(r)} mine={myResponses} canRespond={signedIn} size="reply" />
            {onAnswer ? (
              <button type="button" onClick={() => onAnswer(r)} className="post-act tap-press">
                {t("community.reply")}
              </button>
            ) : null}
          </div>
        </div>
        <ReplyMenu
          replyId={r.id}
          signedIn={signedIn}
          mine={mine}
          busy={busy}
          onViewProfile={seed ? () => opener?.open(seed.handle, seed) : null}
          onFailed={say}
          onEdit={() => onEdit(r)}
          onDelete={() => onDelete(r.id)}
        />
      </div>
    </div>
  );
});

/** In the sent reply's own place and type, so nothing moves when it lands. */
function PendingRow({ p, me, busy, onResend, onDiscard }: { p: Unsent; me: Me; busy: boolean; onResend: (p: Unsent) => void; onDiscard: (id: string) => void }) {
  const { t } = useTranslate();
  const failed = !p.going;
  return (
    <div data-pending={failed ? "failed" : "sending"} className="flex items-start gap-3">
      <CommunityAvatar name={me?.name ?? "R"} url={me?.avatar ?? null} size={32} now />
      <div className="min-w-0 flex-1">
        <p className="ui-line flex flex-wrap items-center gap-x-1.5 !leading-[1.35]">
          <span {...READERS_WORDS} className="truncate font-semibold text-ink">{me?.name ?? ""}</span>
          <span role="status" className={failed ? "text-red" : undefined}>
            {t(failed ? "community.replyNotSent" : "community.replySending")}
          </span>
        </p>
        <p dir="auto" {...READERS_WORDS} className="post-words mt-1 !text-quiet">
          {p.words}
        </p>
        {/* As tall as the actions that take its place, so the page is no longer when the reply lands, or when it did not. */}
        <div className="mt-1 flex min-h-[44px] items-center gap-2">
          {failed ? (
            <>
              <button type="button" onClick={() => onResend(p)} disabled={busy} className="ui-quiet ui-small hit-44">
                {t("community.tryAgain")}
              </button>
              <button type="button" onClick={() => onDiscard(p.id)} className="ui-quiet ui-small hit-44">
                {t("community.discard")}
              </button>
            </>
          ) : null}
        </div>
      </div>
      {/* The room a reply's ··· takes, so the words break where they will. */}
      <span aria-hidden className="-me-1.5 size-8 shrink-0" />
    </div>
  );
}

function ReplyWaiting() {
  return (
    <div aria-hidden className="flex items-start gap-3">
      <Skeleton weight="strong" rounded="rounded-full" className="size-8 shrink-0" />
      <div className="grid flex-1 gap-2.5 pt-1.5">
        <Skeleton weight="strong" rounded="rounded-full" className="h-3.5 w-32" />
        <Skeleton weight="faint" rounded="rounded-full" className="h-3.5 w-full" />
        <Skeleton weight="faint" rounded="rounded-full" className="h-3.5 w-3/5" />
      </div>
    </div>
  );
}
