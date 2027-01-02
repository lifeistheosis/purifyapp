"use client";

import type { ReactNode } from "react";

/**
 * What a reader does with the page, as four tiles in a row: a drawing over one
 * word. They stand in two pairs, so a language of long words or a phone's large
 * letters turn four in a row into two and two, never three and one.
 */
export function Tiles({ children }: { children: readonly [ReactNode, ReactNode, ReactNode, ReactNode] }) {
  return (
    <div className="rs-tiles">
      <div className="rs-pair">
        {children[0]}
        {children[1]}
      </div>
      <div className="rs-pair">
        {children[2]}
        {children[3]}
      </div>
    </div>
  );
}

export function Tile({
  name,
  icon,
  word,
  label,
  on,
  opens = false,
  onClick,
}: {
  /** What a walk asks for it by, whatever the language. */
  name: string;
  icon: ReactNode;
  word: string;
  /** What a screen reader hears, where the word alone does not say it. */
  label?: string;
  /** A tile that is on or off. */
  on?: boolean;
  /** A tile that opens a sheet of its own. */
  opens?: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" data-reader-tile={name} aria-label={label} aria-pressed={on} aria-haspopup={opens ? "dialog" : undefined} onClick={onClick} className="rs-tile tap-press">
      {icon}
      <span>{word}</span>
    </button>
  );
}
