"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

import { ClergySeal } from "@/components/community/ClergySeal";
import { CommunityAvatar } from "@/components/community/CommunityAvatar";
import { MentionField } from "@/components/community/MentionField";
import { PostCampaignPick } from "@/components/community/PostCampaignPick";
import { WriterName } from "@/components/community/feed/Writer";
import { useClergyActive } from "@/components/community/useClergyActive";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Check } from "@/components/ui/icons/Check";
import { Church } from "@/components/ui/icons/Church";
import { Close } from "@/components/ui/icons/Close";
import { Globe } from "@/components/ui/icons/Globe";
import { useCampaignsOpen } from "@/lib/campaigns/useCampaignsOpen";
import { createCommunityPost, type CommunityResult } from "@/lib/community/client";
import { kindsWithClergy } from "@/lib/community/clergyActive";
import {
  COMPOSE_KIND_KEYS,
  composeAbout,
  composeAudience,
  composeKinds,
  composeSendKey,
  lineBegins,
  lineToShare,
  shareSource,
  type ComposeKind,
  type ComposeOpening,
} from "@/lib/community/compose";
import { beginPost, dropPost, keepPost, type PostDraft } from "@/lib/community/leftWords";
import { postInput, postRefusalKey, sentPost, type PostWriter } from "@/lib/community/newPost";
import type { CommunityPost } from "@/lib/community/types";
import { useFlorilegia, type FlorilegiumItem } from "@/lib/florilegium/florilegium";
import { choiceColumns } from "@/lib/ui/choiceColumns";
import { onRadioKeys } from "@/lib/ui/radioKeys";

import { LineCard } from "./LineCard";
import { TitleField } from "./TitleField";
import { WriteLayer } from "./WriteLayer";

/** How the page was last asked to open: a new `seq` is a new opening. */
export type WriteRequest = ComposeOpening & { seq: number };

/** The lines of a Florilegium drawn at once; the rest are counted. */
const GATHERED_SHOWN = 40;

/** A chapter as the reader's language names it: "John 3". */
function chapterName(ref: string, t: (key: string) => string): string {
  const [book, n] = ref.split("/");
  return `${t(`bible.books.${book}`)} ${n}`;
}

/**
 * Making a post (2.1, note 45: "a better community system. (i.e making post,
 * ...)"). The page is the writer's own and nothing else is on it: what kind of
 * post it is, their face and name as its card will have them with who will
 * read it under them, and the words, on the page's own ground (./WriteLayer.tsx).
 *
 * Until 2.1 it had a picture at its head that folded under the bar at the
 * first letter, and a foot that rode the keyboard: three things moved while a
 * reader wrote, and the words had half the room they have now.
 *
 * Nothing written here is lost (lib/community/leftWords.ts): closing the page,
 * leaving Community and closing the app keep it for a week. And the words never
 * leave the page before the server has them: then the page goes down and the
 * post stands in the feed (../feed/useFresh.ts).
 *
 * What the server did, it still does: a shared line is a locator the server
 * rebuilds from Purify's own library, the word filter asks first, and a post
 * that is held says so.
 */
export function NewPost({
  open,
  request,
  uid,
  writer,
  groupId,
  onClose,
  onPosted,
  onFailed,
}: {
  open: boolean;
  request: WriteRequest;
  /** Whose words these are. */
  uid: string;
  /** The reader, as the post will show them. */
  writer: PostWriter;
  /** When set, the post goes to this parish group rather than the public feed. The route proves the membership again. */
  groupId: string | null;
  onClose: () => void;
  /** Posted; null when it waits for a moderator, and nobody sees it yet. */
  onPosted: (post: CommunityPost | null) => void;
  /** It was not sent, and its page had been closed by then. */
  onFailed: (why: string) => void;
}) {
  const { t } = useTranslate();
  const inGroup = groupId !== null;

  // Each opening begins with what waits for it, or anew. Adjusted while rendering, so its first frame is right.
  const [asked, setAsked] = useState(request.seq);
  const [draft, setDraft] = useState<PostDraft>(() => beginPost(uid, groupId, request));
  const [error, setError] = useState<string | null>(null);
  // What is under the kinds turns as another way of writing takes its place, and the line's card as another is chosen; as
  // the page opens, everything is simply there.
  const [turn, setTurn] = useState<0 | 1 | 2>(0);
  const [picked, setPicked] = useState(false);
  if (request.seq !== asked) {
    setAsked(request.seq);
    setDraft(beginPost(uid, groupId, request));
    setError(null);
    setTurn(0);
    setPicked(false);
  }
  const change = (next: Partial<PostDraft>) => {
    const now = { ...draft, ...next };
    setDraft(now);
    keepPost(uid, now);
  };

  // No priest to ask, no way to ask one (2.1, the fifty, 32); while that is not known, it stands.
  const clergy = useClergyActive();
  const kinds = kindsWithClergy(composeKinds(inGroup), clergy?.stands ?? true);
  const kind = kinds.includes(draft.kind) ? draft.kind : "discussion";
  const share = kind === "share";
  const question = kind === "question";
  const about = composeAbout(kind, draft.chapter);
  const audience = composeAudience(inGroup);
  const campaignsOpen = useCampaignsOpen();

  const { florilegia } = useFlorilegia();
  const gathered = florilegia.flatMap((f) => f.items);
  const line = share ? lineToShare(gathered, draft.line) : null;

  const words = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);

  /** Another kind. Tapped from the words, the words keep the keyboard; a line is chosen first, so for that it goes. */
  function choose(next: ComposeKind) {
    if (next === kind) return;
    const turns = share || next === "share";
    flushSync(() => {
      change({ kind: next });
      setError(null);
      if (!turns) return;
      setTurn((n) => (n === 1 ? 2 : 1));
      setPicked(false);
    });
    if (!turns) return;
    // Inside the tap, where a phone raises its keyboard for it.
    if (share) words.current?.focus({ preventScroll: true });
    else if (document.activeElement?.matches("input, textarea")) (document.activeElement as HTMLElement).blur();
  }

  function pick(id: string) {
    change({ line: id });
    setPicked(true);
  }

  // ── Sending ──────────────────────────────────────────────────────────────
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  // The word filter's question, and what it would leave of the words.
  const [asks, setAsks] = useState(false);
  const shown = useRef<CommunityResult["preview"] | null>(null);
  const isOpen = useRef(open);
  useEffect(() => {
    isOpen.current = open;
  });

  async function send(confirmFiltered = false) {
    if (sending.current) return;
    const now = { ...draft, kind };
    const input = postInput(now, line);
    if (!input) {
      setError(t(line ? "community.untraceableLine" : "community.pickALine"));
      return;
    }
    sending.current = true;
    setBusy(true);
    setError(null);
    const res = await createCommunityPost({ ...input, confirmFiltered });
    sending.current = false;
    setBusy(false);
    setAsks(false);
    if (res.ok) {
      dropPost(uid, now.id);
      onPosted(res.held || !res.id ? null : sentPost(res.id, now, line, writer, confirmFiltered ? shown.current : null));
      return;
    }
    // Some of it would be hidden until a moderator has looked: asked before it goes up.
    if (res.code === "filtered" && isOpen.current) {
      shown.current = res.preview ?? null;
      setAsks(true);
      return;
    }
    const why = t(postRefusalKey(res, share), { count: res.limit ?? 0 });
    setError(why);
    if (!isOpen.current) onFailed(why);
  }

  const canSend = !busy && (share ? line !== null : draft.body.trim().length >= 2);
  return (
    <WriteLayer
      open={open}
      label={t(kind !== "discussion" ? COMPOSE_KIND_KEYS[kind] : inGroup ? "community.composeTitleGroup" : "community.composeTitle")}
      send={t(busy ? "community.posting" : composeSendKey(kind))}
      canSend={canSend}
      onSend={() => void send()}
      onClose={onClose}
      asking={asks}
      first={share ? null : words}
      error={error}
    >
      <div
        role="radiogroup"
        aria-label={t("community.composeKinds")}
        data-compose-kinds=""
        className="ui-choice grid"
        style={{ gridTemplateColumns: choiceColumns(kinds.length, kinds.map((k) => t(COMPOSE_KIND_KEYS[k]))) }}
      >
        {kinds.map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={k === kind}
            tabIndex={k === kind ? 0 : -1}
            data-compose-door={k}
            // The cursor stays where it is, and the keyboard with it.
            onPointerDown={(e) => e.preventDefault()}
            onClick={() => choose(k)}
            onKeyDown={(e) => onRadioKeys(e, kinds.length, kinds.indexOf(kind), (i) => choose(kinds[i]))}
            className="hit-44"
          >
            {t(COMPOSE_KIND_KEYS[k])}
          </button>
        ))}
      </div>

      {/* The head of the post, as its card has it, and who will read it where the card says when. */}
      <div className="mt-5 flex items-start gap-3">
        <CommunityAvatar name={writer.author_name} url={writer.author_avatar} size={40} decoration={writer.author_decoration} now />
        <div className="min-w-0 flex-1">
          <WriterName of={writer} seed={null} still className="text-body !leading-[1.25]" />
          <p data-compose-audience="" className="ui-line flex items-start gap-1.5 !leading-[1.3]">
            {/* As tall as the line beside it, however large the letters are. */}
            <span aria-hidden className="grid h-[1.3em] shrink-0 place-items-center">
              {audience.mark === "church" ? <Church size={15} /> : <Globe size={15} />}
            </span>
            {t(audience.key)}
          </p>
        </div>
      </div>

      {about ? (
        <button
          type="button"
          data-compose-about=""
          onPointerDown={(e) => e.preventDefault()}
          onClick={() => change({ chapter: null })}
          aria-label={`${t("community.aboutChapter", { chapter: chapterName(about, t) })}. ${t("community.aboutRemove")}`}
          className="ui-quiet ui-small hit-44 tap-press mt-4"
        >
          {t("community.aboutChapter", { chapter: chapterName(about, t) })}
          <Close size={14} className="-me-1 text-quiet" />
        </button>
      ) : null}

      {/* A question goes to clergy: what their answer is, and is not. */}
      <div inert={!question} data-open={question || undefined} className="book-fold">
        <div>
          <p data-compose-note="" className="ui-line flex items-start gap-2 pt-4">
            <span aria-hidden className="grid h-[1.35em] shrink-0 place-items-center">
              <ClergySeal mark="clergy" size={17} />
            </span>
            {t("community.askNote")}
          </p>
        </div>
      </div>

      <div data-turn={turn || undefined} className="write-turn mt-3">
        {share ? (
          line ? (
            <div key={line.id} data-picked={picked ? "" : undefined} className="write-line">
              <LineCard text={line.text} source={shareSource(line)} />
            </div>
          ) : null
        ) : (
          <TitleField value={draft.title} onChange={(title) => change({ title })} placeholder={t(question ? "community.questionTitlePlaceholder" : "community.titlePlaceholder")} words={words} />
        )}
        {share && !line ? null : (
          <MentionField
            as="textarea"
            grow
            fieldRef={words}
            value={draft.body}
            onChange={(body) => change({ body })}
            rows={share ? 1 : 4}
            maxLength={4000}
            label={t(share ? "community.reflectionPlaceholder" : question ? "community.questionPlaceholder" : "community.bodyPlaceholder")}
            placeholder={t(share ? "community.reflectionPlaceholder" : question ? "community.questionPlaceholder" : "community.bodyPlaceholder")}
            className={share ? "write-words write-words-short mt-2" : "write-words"}
          />
        )}
        {share ? <Gathered items={gathered} chosen={line} onPick={pick} onLeave={onClose} /> : null}
      </div>

      {/* Somebody the writer asked prayers for, to go with it (2.0). In the feed alone, and only where Pray together is open to them. */}
      {campaignsOpen && !inGroup ? <PostCampaignPick key={draft.id} picked={draft.attached ?? null} onPick={(attached) => change({ attached })} /> : null}

      <p className="ui-caption mt-6">{t("community.houseRules")}</p>

      <ConfirmDialog
        open={asks}
        title={t("community.filteredTitle")}
        description={t("community.filteredBody")}
        confirmLabel={t("community.filteredPost")}
        cancelLabel={t("community.filteredEdit")}
        pending={busy}
        onConfirm={() => void send(true)}
        onCancel={() => setAsks(false)}
      />
    </WriteLayer>
  );
}

/** The lines gathered in the reader's Florilegium, the newest first, and a tick on the one that is shared. */
function Gathered({ items, chosen, onPick, onLeave }: { items: readonly FlorilegiumItem[]; chosen: FlorilegiumItem | null; onPick: (id: string) => void; onLeave: () => void }) {
  const { t } = useTranslate();
  const name = useId();
  const list = useRef<HTMLDivElement>(null);
  if (items.length === 0) {
    return (
      <div className="ui-card">
        <p className="ui-text">{t("community.emptyFlorilegium")}</p>
        <Link href="/florilegium" onClick={onLeave} className="ui-quiet mt-4">
          {t("community.openFlorilegium")}
        </Link>
      </div>
    );
  }
  const shown = items.slice(0, GATHERED_SHOWN);
  const at = Math.max(0, shown.findIndex((i) => i.id === chosen?.id));
  /** The card over the list grows or shrinks with the line in it: the row stays under the finger that chose it. */
  function pick(i: number) {
    const was = list.current?.getBoundingClientRect().top ?? 0;
    flushSync(() => onPick(shown[i].id));
    const page = list.current?.closest(".write-scroll");
    if (page && list.current) page.scrollTop += list.current.getBoundingClientRect().top - was;
  }
  return (
    <>
      <h2 id={name} className="ui-heading mt-8">
        {t("community.yourFlorilegium")}
      </h2>
      <div ref={list} role="radiogroup" aria-labelledby={name} className="ui-group mt-3">
        {shown.map((item, i) => (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={i === at}
            tabIndex={i === at ? 0 : -1}
            data-compose-line={item.id}
            onClick={() => pick(i)}
            onKeyDown={(e) => onRadioKeys(e, shown.length, at, pick)}
            className="ui-row"
          >
            <span className="ui-words">
              {shareSource(item)}
              <small dir="auto" className="write-begins">
                {lineBegins(item.text)}
              </small>
            </span>
            <span aria-hidden data-on={i === at ? "" : undefined} className="ui-check">
              <Check size={13} />
            </span>
          </button>
        ))}
      </div>
      {/* Said, or a reader looks for a line that is there and takes it that the app has lost it. */}
      {items.length > GATHERED_SHOWN ? <p className="ui-line mt-3">{t("community.moreInFlorilegium", { count: items.length - GATHERED_SHOWN })}</p> : null}
    </>
  );
}
