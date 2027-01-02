"use client";

import { type RefObject } from "react";

import { MentionField } from "@/components/community/MentionField";

/**
 * A post's title, on the page a reader writes on. As the card will have it: a
 * long one goes on in the next line, where a field of one line ran out at the
 * edge of the screen. It is one line of words all the same: Enter goes on to
 * the words under it, and a break that is pasted in is a space.
 */
export function TitleField({ value, onChange, placeholder, words }: { value: string; onChange: (title: string) => void; placeholder: string; words: RefObject<HTMLElement | null> }) {
  return (
    <MentionField
      as="textarea"
      grow
      rows={1}
      value={value}
      onChange={(v) => onChange(v.replace(/\s*[\r\n]+\s*/g, " "))}
      onKeyDown={(e) => {
        if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
        e.preventDefault();
        words.current?.focus();
      }}
      enter="next"
      maxLength={160}
      label={placeholder}
      placeholder={placeholder}
      className="write-title"
    />
  );
}
