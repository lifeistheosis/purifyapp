"use client";

import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";

import { MentionField } from "@/components/community/MentionField";
import { useTranslate } from "@/components/i18n/MessagesProvider";
import { SendGlyph } from "@/components/shop/shopGlyphs";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Close } from "@/components/ui/icons/Close";
import { cn } from "@/lib/cn";
import { replyAnchorId } from "@/lib/community/postAddress";
import { enterSends, typingByTouch } from "@/lib/community/replyWords";
import { useKeyboardUp, useVisibleFrame } from "@/lib/ui/viewport";

import { overTheField } from "./place";
import type { Thread } from "./useThread";

/**
 * The bar at the foot of a post's page, on the page's own ground: over the tab
 * bar and the player, and on the keyboard while it is up. How far the keyboard
 * covers the page is measured, since it lies over the page on an iPhone and in
 * a phone's browser, and under it in the Android app (lib/ui/viewport.ts). Its
 * own height, and the keyboard's over the page, are told to what stands over
 * it: the thread's end is kept clear of both, and the app's own line
 * (components/ui/UndoBar.tsx) is said above it.
 */
export function FootBar({ children }: { children: ReactNode }) {
  const bar = useRef<HTMLDivElement>(null);
  const frame = useVisibleFrame();
  const up = useKeyboardUp();
  const lift = up && frame && typeof window !== "undefined" ? Math.max(0, Math.round(window.innerHeight - (frame.top + frame.height))) : 0;
  useLayoutEffect(() => {
    const el = bar.current;
    const around = el?.closest("[data-post-page]")?.parentElement;
    if (!el || !around || typeof ResizeObserver === "undefined") return;
    const seen = new ResizeObserver(() => around.style.setProperty("--reply-bar-h", `${el.offsetHeight}px`));
    seen.observe(el);
    return () => {
      seen.disconnect();
      around.style.removeProperty("--reply-bar-h");
    };
  }, []);
  useLayoutEffect(() => {
    const around = bar.current?.closest("[data-post-page]")?.parentElement;
    if (!around || !up) return;
    around.style.setProperty("--reply-lift", `${lift}px`);
    return () => void around.style.removeProperty("--reply-lift");
  }, [up, lift]);
  return (
    // On the keyboard it is not on the tab bar: what goes down with that one as the reader reads on (app/globals.css,
    // .on-tab-bar) would go behind the keys.
    <div ref={bar} className={cn("reply-bar", !up && "on-tab-bar")} data-foot-bar="" data-up={up ? "" : undefined} style={{ "--lift": `${lift}px` } as CSSProperties}>
      {children}
    </div>
  );
}

/**
 * Where a reader writes under a post: one field held at the foot of the
 * screen, over the tab bar and the player, and over the keyboard while it is
 * up. It is there from the first frame and never moves with the thread, so
 * answering is always one tap away however long the thread is. A reply of the
 * reader's own opens here too, to be changed.
 */
export function ReplyBar({ box }: { box: Thread["box"] }) {
  const { t } = useTranslate();
  // The keyboard has come for an answer to somebody, or for a change to one's own: what it is about stays in sight.
  const up = useKeyboardUp();
  const { about } = box;
  useEffect(() => {
    if (up && about) overTheField(document.getElementById(replyAnchorId(about)));
  }, [up, about]);
  return (
    <FootBar>
      {box.said ? (
        <p role={box.said.wrong ? "alert" : "status"} className={box.said.wrong ? "ui-line mb-2 !text-red" : "ui-line mb-2"}>
          {box.said.line}
        </p>
      ) : null}
      {box.editing ? (
        <div className="mb-1 flex items-center gap-2">
          <p className="ui-line min-w-0 flex-1 font-semibold !text-ink">{t("communityNew.editingReply")}</p>
          <button type="button" onClick={box.stopEdit} aria-label={t("common.cancel")} className="ui-icon tap-press -me-2">
            <Close size={18} />
          </button>
        </div>
      ) : null}
      <form
        data-reply-box=""
        className="reply-box"
        onSubmit={(e) => {
          e.preventDefault();
          box.submit();
        }}
      >
        <MentionField
          as="textarea"
          rows={1}
          grow
          above
          fieldRef={box.field}
          value={box.words}
          onChange={box.setWords}
          maxLength={2000}
          label={t("community.reply")}
          placeholder={t("community.replyPlaceholder")}
          className="reply-field"
          onKeyDown={(e) => {
            if (e.key === "Escape" && box.editing) {
              e.preventDefault();
              box.stopEdit();
              return;
            }
            // Enter is a new line on a phone, whose keyboard has no Shift; with a computer's keyboard it sends, and
            // Shift+Enter is the new line.
            if (!enterSends(e, typingByTouch())) return;
            e.preventDefault();
            box.submit();
          }}
        />
        <button
          type="submit"
          disabled={!box.canSend}
          aria-label={t(box.editing ? "common.save" : "community.reply")}
          // A tap on it keeps the field, so the keyboard stays up for the next words and nothing jumps as they are sent.
          onPointerDown={(e) => e.preventDefault()}
          className="reply-send tap-press"
        >
          <SendGlyph size={20} />
        </button>
      </form>
      {/* The word filter's question, for a new reply and for a change to one. */}
      <ConfirmDialog
        open={box.asking}
        title={t("community.filteredTitle")}
        description={t(box.editing ? "community.filteredBodyEdit" : "community.filteredBody")}
        confirmLabel={t(box.editing ? "community.filteredSave" : "community.filteredPost")}
        cancelLabel={t("community.filteredEdit")}
        onConfirm={box.confirmAsk}
        onCancel={box.cancelAsk}
      />
    </FootBar>
  );
}
