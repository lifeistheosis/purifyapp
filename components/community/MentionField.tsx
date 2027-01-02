"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";

import { useTranslate } from "@/components/i18n/MessagesProvider";
import { cn } from "@/lib/cn";
import { mentionAt } from "@/lib/community/mentions";
import { searchHandles } from "@/lib/profile/client";

/**
 * A text box that suggests @handles while one is being typed.
 *
 * Type "@ma" and up to six handles that start with it appear under the box,
 * readers you follow first (app/api/community/handles). Arrow keys move,
 * Enter or Tab puts the handle in, Escape closes the list. Handles only, no
 * names: a stored name can still be the first half of an email address.
 *
 * One component for the composer's textareas and the reply's box, so a
 * mention works the same wherever a reader writes.
 */

/** Whether this engine sizes a field to its words itself (field-sizing: content). */
function sizesItself(): boolean {
  return typeof CSS !== "undefined" && typeof CSS.supports === "function" && CSS.supports("field-sizing", "content");
}

type Shared = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  maxLength?: number;
  className?: string;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  fieldRef?: RefObject<HTMLTextAreaElement | HTMLInputElement | null>;
  /** The list of names stands over the field: for one that is held at the foot of the screen (a post's reply, 2.1). */
  above?: boolean;
  /** What the field is for, to a screen reader, where its placeholder goes as soon as a letter is written. */
  label?: string;
  /** What a phone's keyboard says on its Enter key, where Enter does not begin a new line. */
  enter?: "next";
};

export function MentionField(
  props: Shared & ({ as: "textarea"; rows?: number; /** Grows with its words, to its max-height. */ grow?: boolean } | { as: "input" }),
) {
  const { t } = useTranslate();
  const { value, onChange, onKeyDown, fieldRef, className, placeholder, maxLength, above = false, label, enter } = props;
  const [at, setAt] = useState<{ start: number; query: string } | null>(null);
  const [hits, setHits] = useState<string[]>([]);
  const [active, setActive] = useState(0);
  const ownRef = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);
  const ref = fieldRef ?? ownRef;
  const listId = useId();
  const query = at?.query ?? "";
  const grow = props.as === "textarea" && Boolean(props.grow);

  // A field that grows sizes itself to its words in the class
  // (field-sizing-content). An engine without field-sizing (Safari before 26,
  // Firefox) is given its height by hand, the words' height and its edges,
  // which the class's max-height still caps; it then scrolls within itself.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!grow || !(el instanceof HTMLTextAreaElement)) return;
    if (!sizesItself()) {
      // While it has no height of its own the page it stands in is shorter, and a page that was scrolled comes up: it is put
      // back where the reader had it.
      let page = el.parentElement;
      while (page && page.scrollTop === 0) page = page.parentElement;
      const was = page?.scrollTop ?? 0;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
      if (page) page.scrollTop = was;
    }
    // Writing on at the end of a box at its six lines: the engine brings the
    // caret's line just into view, against the edge; the last line keeps the
    // room below it that the first has above.
    if (document.activeElement === el && el.selectionEnd === el.value.length && el.scrollHeight > el.clientHeight) el.scrollTop = el.scrollHeight;
  }, [grow, ref, value]);

  // Ask once the typing pauses; a stale answer for an older query is dropped.
  useEffect(() => {
    if (query.length < 1) return;
    let alive = true;
    const timer = window.setTimeout(() => {
      void searchHandles(query).then((h) => {
        if (!alive) return;
        setHits(h);
        setActive(0);
      });
    }, 180);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [query]);

  const open = Boolean(at && at.query.length > 0 && hits.length > 0);

  function track(next: string, caret: number) {
    onChange(next);
    const m = mentionAt(next, caret);
    setAt(m);
    if (!m || m.query.length === 0) setHits([]);
  }

  function pick(handle: string) {
    const el = ref.current;
    if (!at) return;
    const caret = el?.selectionStart ?? value.length;
    const insert = `@${handle} `;
    const next = value.slice(0, at.start) + insert + value.slice(caret);
    onChange(next);
    setAt(null);
    setHits([]);
    const pos = at.start + insert.length;
    window.setTimeout(() => {
      el?.focus();
      el?.setSelectionRange(pos, pos);
    });
  }

  function keyDown(e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) {
    if (open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setActive((i) => (i + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % hits.length);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        pick(hits[active]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setAt(null);
        setHits([]);
        return;
      }
    }
    onKeyDown?.(e);
  }

  const common = {
    value,
    placeholder,
    maxLength,
    className,
    onKeyDown: keyDown,
    onBlur: () => window.setTimeout(() => setHits([]), 150),
    enterKeyHint: enter,
    role: "combobox" as const,
    "aria-label": label,
    "aria-autocomplete": "list" as const,
    "aria-expanded": open,
    "aria-controls": open ? listId : undefined,
    "aria-activedescendant": open ? `${listId}-${active}` : undefined,
  };

  return (
    <div className="relative min-w-0 flex-1">
      {props.as === "textarea" ? (
        <textarea dir="auto"
          {...common}
          className={cn(className, grow && "block resize-none overflow-y-auto field-sizing-content")}
          ref={ref as RefObject<HTMLTextAreaElement>}
          rows={props.rows}
          onChange={(e) => track(e.target.value, e.target.selectionStart ?? e.target.value.length)}
        />
      ) : (
        <input dir="auto"
          {...common}
          ref={ref as RefObject<HTMLInputElement>}
          onChange={(e) => track(e.target.value, e.target.selectionStart ?? e.target.value.length)}
        />
      )}
      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label={t("community.mentionSuggestions")}
          className={cn("ui-menu absolute start-0 z-30 w-full max-w-[280px]", above ? "bottom-full mb-2" : "top-full mt-1")}
        >
          {hits.map((h, i) => (
            <li
              key={h}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              // mousedown, not click: the box would lose focus first and close.
              onMouseDown={(e) => {
                e.preventDefault();
                pick(h);
              }}
              className={cn(
                "cursor-pointer px-4 py-2.5 font-sans text-detail",
                i === active ? "bg-paper/[0.09] text-paper" : "text-paper/80",
              )}
            >
              @{h}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
