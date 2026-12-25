/**
 * Google Play's text for a release in every language Purify speaks, composed from the note (from 2.1, docs/HERALD.md).
 *
 * A new row of the note says its name and its line in catalog keys, so the store's text is already translated: 2.0's
 * was written out by hand twenty-one times. Each language says all of it: with each row's line where that fits the
 * box, and by the names alone where it does not. The library is told by its counts, which are the same in every
 * language; a story known by its own English title is left to the note.
 *
 * It reads every catalog, so only the draft asks for it (lib/drop/__tests__/currentDrop.test.ts), never a page.
 */

import { getMessages, t, tn } from "@/lib/i18n";
import type { LocaleCode } from "@/lib/i18n/locales";
import type { Entry } from "@/lib/whatsNew/entries";
import { boardOf } from "@/lib/whatsNew/updateHierarchy";

import { CHANNELS, PLAY_LANGUAGES, length } from "./kit";

export function playText(entry: Pick<Entry, "version" | "items">): string | null {
  const board = boardOf(entry.items);
  if (!board) return null;
  const limit = CHANNELS.play.limit ?? 500;
  return Object.entries(PLAY_LANGUAGES)
    .map(([locale, tag]) => {
      const m = getMessages(locale);
      const head = `${t(m, "whatsnew.isHere", { name: `Purify ${entry.version}` })} ${t(m, "whatsnew.highlights.title")}`;
      const rows = board.fresh.flatMap((r) => (r.say?.length === 2 ? [[t(m, r.say[0]), t(m, r.say[1])]] : []));
      const counts = board.library.flatMap((r) => {
        const n = /^(\d+) new$/.exec(r.text)?.[1];
        return n && r.say ? [`${t(m, r.say[0])}: ${tn(m, locale as LocaleCode, "library.newCount", Number(n))}`] : [];
      });
      const text = (lines: string[]) => `${head}\n\n${[...lines, ...counts].map((l) => `• ${l}`).join("\n")}`;
      const whole = text(rows.map(([name, line]) => `${name}: ${line}`));
      return `<${tag}>\n${length(whole) <= limit ? whole : text(rows.map(([name]) => name))}\n</${tag}>`;
    })
    .join("\n");
}
