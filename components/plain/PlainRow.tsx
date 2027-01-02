import type { ReactNode } from "react";

import { ChevronDown } from "@/components/ui/icons/ChevronDown";

import "./plain.css";

/**
 * A question answered at a glance, and open for more (2.1): the ten short answers of Your first Liturgy (N27), and a council in
 * plain words (N39). What it is about stands small and quiet over its answer, and a tap lets the rest down under it. Every word
 * is the page's own. Rows lie in a `ui-group`.
 *
 * It is a <details>, so it opens before any script has come, a search engine reads what it holds, and it is let down in the
 * house's own motion, which every question of the app opens with (data-fold-glide, lib/ui/inPageMove.ts).
 */
export function PlainRow({ name, answer, children }: { name: ReactNode; answer: ReactNode; children: ReactNode }) {
  return (
    <details data-plain-row="" data-fold-glide="" className="plain-row">
      <summary className="ui-row">
        <span className="ui-words">
          <small>{name}</small>
          <span>{answer}</span>
        </span>
        <ChevronDown size={16} />
      </summary>
      <div className="plain-more">{children}</div>
    </details>
  );
}

/** A note under a passage, behind one small button: why it is so, and the words it rests on. */
export function PlainNote({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <details data-plain-note="" data-fold-glide="" className="plain-note">
      <summary className="ui-quiet ui-small hit-44">
        {label}
        <ChevronDown size={14} />
      </summary>
      <div className="ui-card plain-note-words">{children}</div>
    </details>
  );
}
