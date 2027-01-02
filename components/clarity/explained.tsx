import type { ReactNode } from "react";

import type { Run } from "@/lib/clarity/notes";

import { HardWord, HardWords, type OpenNote } from "./HardWords";

/**
 * A text with its hard words marked (2.1, N39), after its source numbers and its saints' links are in place
 * (components/citations/Marked.tsx, components/saints/SaintNames.tsx): only the plain pieces are read, so a number and a link
 * stay as they are. `mark` is the page's own (lib/clarity/notes.ts, markerFor), and is given the texts in the page's order.
 */
export function explained(node: ReactNode, mark: (text: string) => Run[]): ReactNode {
  const notes: OpenNote[] = [];
  const cut = (text: string, key: string): ReactNode[] =>
    mark(text).map((run, i) => {
      if (!run.note) return run.text;
      const { id, name, note, door } = run.note;
      notes.push({ id, name, note, ...(door ? { door } : {}) });
      return (
        <HardWord key={`${key}${i}`} id={id}>
          {run.text}
        </HardWord>
      );
    });
  const words =
    typeof node === "string" ? cut(node, "w") : Array.isArray(node) ? node.flatMap((part: ReactNode, i) => (typeof part === "string" ? cut(part, `w${i}-`) : [part])) : node;
  return notes.length ? <HardWords notes={notes}>{words}</HardWords> : node;
}
